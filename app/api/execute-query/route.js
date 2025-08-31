import { NextResponse } from 'next/server';
import { getAuthUser } from '../../../lib/api-helpers';
import { getDbPool } from '../../../lib/sql-exec';
import { rateLimit } from '../../../lib/rate-limit';
import { requireCsrf } from '../../../lib/csrf';
import { startServerTiming, applyServerTiming } from '../../../lib/server-timing';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Cache known tables for light normalization per cold start
let KNOWN_TABLES = null;
async function loadKnownTables(pool) {
  if (KNOWN_TABLES) return KNOWN_TABLES;
  try {
    const [tables] = await pool.execute("SELECT name FROM sqlite_master WHERE type IN ('table','view')");
    const map = new Map();
    (tables || []).forEach((t) => {
      if (!t?.name) return;
      map.set(String(t.name).toLowerCase(), String(t.name));
    });
    KNOWN_TABLES = map;
  } catch {
    KNOWN_TABLES = new Map();
  }
  return KNOWN_TABLES;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Replace unquoted table identifiers case-insensitively, skip strings/quoted identifiers
function normalizeTablesInSql(sql, tableMap) {
  if (!sql || !tableMap || tableMap.size === 0) return sql;
  // Split into segments: preserve quoted strings and quoted identifiers
  const parts = [];
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    if (ch === "'") {
      // single-quoted string
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === "'" && sql[j - 1] !== '\\') { j++; break; }
        j++;
      }
      parts.push({ type: 'str', text: sql.slice(i, j) });
      i = j;
      continue;
    }
    if (ch === '"') {
      // double-quoted identifier
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === '"' && sql[j - 1] !== '\\') { j++; break; }
        j++;
      }
      parts.push({ type: 'quoted', text: sql.slice(i, j) });
      i = j;
      continue;
    }
    // plain segment until next quote
    let j = i;
    while (j < sql.length && sql[j] !== '"' && sql[j] !== "'") j++;
    parts.push({ type: 'plain', text: sql.slice(i, j) });
    i = j;
  }

  // Build a combined regex to replace known table names only in plain segments
  const keys = Array.from(tableMap.keys());
  if (keys.length === 0) return sql;
  const combined = new RegExp('\\b(' + keys.map(escapeRegExp).join('|') + ')\\b', 'gi');

  const normalized = parts.map((p) => {
    if (p.type !== 'plain') return p.text;
    return p.text.replace(combined, (m) => {
      const canonical = tableMap.get(m.toLowerCase()) || m;
      // Auto-quote if canonical contains uppercase letters
      const needsQuote = /[A-Z]/.test(canonical);
      return needsQuote ? '"' + canonical + '"' : canonical;
    });
  }).join('');
  return normalized;
}

function compareResultSets(actualRows, expectedRows) {
  const summary = { matches: true, differences: [] };
  const toKeys = (rows) => (rows && rows[0] ? Object.keys(rows[0]) : []);
  const actualCols = toKeys(actualRows);
  const expectedCols = toKeys(expectedRows);
  const setEq = (a, b) => a.length === b.length && a.every((k) => b.includes(k));
  if (!setEq(actualCols, expectedCols)) {
    summary.matches = false;
    summary.differences.push(
      `Column mismatch: got [${actualCols.join(', ')}], expected [${expectedCols.join(', ')}]`
    );
  }
  if ((actualRows?.length || 0) !== (expectedRows?.length || 0)) {
    summary.matches = false;
    summary.differences.push(
      `Row count differs: got ${(actualRows || []).length}, expected ${(expectedRows || []).length}`
    );
  }
  const normalize = (rows, cols) =>
    (rows || [])
      .map((r) => JSON.stringify(cols.reduce((o, c) => ((o[c] = r[c]), o), {})))
      .sort();
  const aNorm = normalize(actualRows, expectedCols.length ? expectedCols : actualCols);
  const eNorm = normalize(expectedRows, expectedCols.length ? expectedCols : actualCols);
  if (aNorm.length !== eNorm.length || aNorm.some((v, i) => v !== eNorm[i])) {
    summary.matches = false;
    summary.differences.push('Row set differs from expected.');
  }
  return summary;
}

export async function POST(request) {
  const st = startServerTiming();
  if (!requireCsrf(request)) {
    const res = NextResponse.json({ error: 'Invalid CSRF token' }, { status: 403 });
    return applyServerTiming(res, st);
  }
  // rate limit: 30 requests per minute per IP
  const allowed = await rateLimit(request, 'execute-query', 30, 60);
  if (!allowed) {
    const res = NextResponse.json({ error: 'Too many requests' }, { status: 429 });
    return applyServerTiming(res, st);
  }
  const user = await getAuthUser(request);
  if (!user) {
    const res = NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    return applyServerTiming(res, st);
  }
  try {
    const { query, expectedQuery } = await request.json();
    const pool = getDbPool();
    if (!pool) {
      const res = NextResponse.json({ error: 'SQLite database not initialized.' }, { status: 500 });
      return applyServerTiming(res, st);
    }
    if (!query || typeof query !== 'string') return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    const sanitizedQuery = query.trim();
    const ql = sanitizedQuery.toLowerCase();
    const allowedPatterns = [
      /^select\b/,
      /^with\b/,
      /^explain\b/,
      /^show\b/,
      /^(desc|describe)\b/,
      /^insert\b/,
      /^update\b/,
      /^delete\b/,
      /^create\s+(view|index|table|temporary\s+table)\b/,
      /^alter\s+table\b/,
      /^drop\s+(view|index)\b/,
    ];
    const isAllowed = allowedPatterns.some((re) => re.test(ql));
    if (!isAllowed) {
      return NextResponse.json(
        {
          error: 'Query type not allowed',
          message:
            'Allowed: SELECT, WITH (CTE), EXPLAIN, SHOW, DESCRIBE/DESC, INSERT, UPDATE, DELETE, CREATE (VIEW/INDEX/TABLE), ALTER TABLE, DROP (VIEW/INDEX)',
        },
        { status: 400 }
      );
    }
    // Load known tables and normalize identifiers for a forgiving learner experience
    const tableMap = await loadKnownTables(pool);
    const normalizedUserQuery = normalizeTablesInSql(sanitizedQuery, tableMap);

    let t0 = process.hrtime.bigint();
    const [rows] = await pool.execute(normalizedUserQuery);
    let t1 = process.hrtime.bigint();
    st.mark('db', t0, t1, 'user');
    let comparison = null;
    if (expectedQuery && typeof expectedQuery === 'string') {
      try {
        const expTrim = expectedQuery.trim();
        const expAllowed = allowedPatterns.some((re) => re.test(expTrim.toLowerCase()));
        if (expAllowed) {
          const normalizedExpected = normalizeTablesInSql(expTrim, tableMap);
          t0 = process.hrtime.bigint();
          const [expectedRows] = await pool.execute(normalizedExpected);
          t1 = process.hrtime.bigint();
          st.mark('db', t0, t1, 'expected');
          comparison = compareResultSets(rows, expectedRows);
        }
      } catch (_) {
        comparison = null;
      }
    }
    const res = NextResponse.json({ success: true, results: rows, rowCount: rows.length, comparison });
    return applyServerTiming(res, st);
  } catch (e) {
    const res = NextResponse.json({ error: 'Query execution failed', message: e.message }, { status: 500 });
    return applyServerTiming(res, st);
  }
}
