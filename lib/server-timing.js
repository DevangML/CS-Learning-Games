// Simple Server-Timing helper without external deps

function msFrom(startNs, endNs) {
  const diff = Number(endNs - startNs);
  return Math.max(0, diff / 1e6); // ns -> ms
}

export function startServerTiming() {
  const t0 = process.hrtime.bigint();
  /** @type {{name:string, dur:number, desc?:string}[]} */
  const metrics = [];
  return {
    mark(name, startNs, endNs, desc) {
      try {
        metrics.push({ name, dur: msFrom(startNs, endNs), desc });
      } catch {}
    },
    total() {
      const t1 = process.hrtime.bigint();
      return msFrom(t0, t1);
    },
    header() {
      const parts = [];
      for (const m of metrics) {
        const seg = `${m.name};dur=${m.dur.toFixed(1)}` + (m.desc ? `;desc="${m.desc.replace(/"/g,'\"')}"` : '');
        parts.push(seg);
      }
      parts.push(`total;dur=${this.total().toFixed(1)}`);
      return parts.join(', ');
    },
  };
}

export function applyServerTiming(res, st) {
  try {
    res.headers.set('Server-Timing', st.header());
    res.headers.set('Timing-Allow-Origin', '*');
  } catch {}
  return res;
}

