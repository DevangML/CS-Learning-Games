// SQL Editor with Real-time Formatting and Intellisense
class SQLEditor {
    constructor(textareaId, options = {}) {
        this.textarea = document.getElementById(textareaId);
        this.options = {
            autoFormat: false,
            showSuggestions: true,
            showErrors: true,
            autoComplete: true,
            ...options
        };
        
        this.formatter = new SQLFormatter();
        this.suggestions = [];
        this.currentSuggestionIndex = -1;
        this.suggestionBox = null;
        this.errorBox = null;
        this.inputTimer = null;
        this.formatTimer = null;
        
        this.init();
    }

    init() {
        if (!this.textarea) return;

        // Create suggestion box
        this.createSuggestionBox();
        
        // Create error box
        this.createErrorBox();
        
        // Add event listeners
        this.addEventListeners();
        
        // Don't validate on initialization - only when user starts typing
        // this.validateAndFormat();
    }

    createSuggestionBox() {
        this.suggestionBox = document.createElement('div');
        this.suggestionBox.className = 'sql-suggestions';

        this.textarea.parentNode.style.position = 'relative';
        this.textarea.parentNode.appendChild(this.suggestionBox);
    }

    createErrorBox() {
        this.errorBox = document.createElement('div');
        this.errorBox.className = 'sql-errors';
        this.errorBox.style.display = 'none';

        this.textarea.parentNode.appendChild(this.errorBox);
    }

    addEventListeners() {
        // Input events
        this.textarea.addEventListener('input', () => {
            this.handleInput();
        });

        this.textarea.addEventListener('keydown', (e) => {
            this.handleKeydown(e);
        });

        this.textarea.addEventListener('blur', () => {
            setTimeout(() => this.hideSuggestions(), 200);
        });

        // Focus events - only validate if there's content
        this.textarea.addEventListener('focus', () => {
            if (this.textarea.value.trim()) {
                this.validateAndFormat();
            }
        });

        // Paste events
        this.textarea.addEventListener('paste', () => {
            setTimeout(() => this.validateAndFormat(), 100);
        });
    }

    handleInput() {
        if (this.inputTimer) clearTimeout(this.inputTimer);
        if (this.formatTimer) clearTimeout(this.formatTimer);
        this.inputTimer = setTimeout(() => {
            if (this.options.showSuggestions) this.updateSuggestions();
            if (this.options.showErrors) this.validateQuery();
        }, 120);
        if (this.options.autoFormat) {
            this.formatTimer = setTimeout(() => this.formatQuery(), 250);
        }
    }

    handleKeydown(e) {
        if (this.suggestions.length > 0 && this.suggestionBox.style.display !== 'none') {
            switch (e.key) {
                case 'ArrowDown':
                    e.preventDefault();
                    this.selectNextSuggestion();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.selectPreviousSuggestion();
                    break;
                case 'Enter':
                    e.preventDefault();
                    this.applySuggestion();
                    break;
                case 'Tab':
                    e.preventDefault();
                    this.applySuggestion();
                    break;
                case 'Escape':
                    this.hideSuggestions();
                    break;
            }
        }
    }

    formatQuery() {
        const cursorPosition = this.textarea.selectionStart;
        const query = this.textarea.value;
        const formatted = this.formatter.formatQuery(query);
        
        if (formatted !== query) {
            this.textarea.value = formatted;
            // Try to maintain cursor position
            this.textarea.setSelectionRange(cursorPosition, cursorPosition);
        }
    }

    updateSuggestions() {
        const cursorPosition = this.textarea.selectionStart;
        const query = this.textarea.value;
        this.suggestions = this.formatter.getSuggestions(query, cursorPosition);
        
        if (this.suggestions.length > 0) {
            this.showSuggestions();
        } else {
            this.hideSuggestions();
        }
    }

    showSuggestions() {
        if (this.suggestions.length === 0) return;

        this.suggestionBox.innerHTML = '';
        this.currentSuggestionIndex = -1;

        this.suggestions.forEach((suggestion, index) => {
            const item = document.createElement('div');
            item.className = 'suggestion-item';
            
            const textSpan = document.createElement('span');
            textSpan.textContent = suggestion.text;
            textSpan.className = 'suggestion-text';
            
            const descSpan = document.createElement('span');
            descSpan.textContent = suggestion.description;
            descSpan.className = 'suggestion-desc';
            
            item.appendChild(textSpan);
            item.appendChild(descSpan);
            
            item.addEventListener('click', () => {
                this.currentSuggestionIndex = index;
                this.applySuggestion();
            });
            
            item.addEventListener('mouseenter', () => {
                this.currentSuggestionIndex = index;
                this.highlightSuggestion();
            });
            
            this.suggestionBox.appendChild(item);
        });

        this.positionSuggestionBox();
        this.suggestionBox.style.display = 'block';
    }

    hideSuggestions() {
        this.suggestionBox.style.display = 'none';
        this.currentSuggestionIndex = -1;
    }

    positionSuggestionBox() {
        // Anchor below the input, full width within the editor container
        this.suggestionBox.style.top = 'calc(100% + 6px)';
        this.suggestionBox.style.left = '0';
        this.suggestionBox.style.right = '0';
    }

    selectNextSuggestion() {
        this.currentSuggestionIndex = (this.currentSuggestionIndex + 1) % this.suggestions.length;
        this.highlightSuggestion();
    }

    selectPreviousSuggestion() {
        this.currentSuggestionIndex = this.currentSuggestionIndex <= 0 
            ? this.suggestions.length - 1 
            : this.currentSuggestionIndex - 1;
        this.highlightSuggestion();
    }

    highlightSuggestion() {
        const items = this.suggestionBox.querySelectorAll('.suggestion-item');
        items.forEach((item, index) => {
            if (index === this.currentSuggestionIndex) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });
    }

    applySuggestion() {
        if (this.currentSuggestionIndex < 0 || this.currentSuggestionIndex >= this.suggestions.length) {
            return;
        }

        const suggestion = this.suggestions[this.currentSuggestionIndex];
        const cursorPosition = this.textarea.selectionStart;
        const query = this.textarea.value;
        const currentWord = this.formatter.getCurrentWord(query, cursorPosition);
        
        if (currentWord) {
            const beforeWord = query.substring(0, cursorPosition - currentWord.length);
            const afterWord = query.substring(cursorPosition);
            const newQuery = beforeWord + suggestion.text + afterWord;
            
            this.textarea.value = newQuery;
            const newCursorPosition = beforeWord.length + suggestion.text.length;
            this.textarea.setSelectionRange(newCursorPosition, newCursorPosition);
        }

        this.hideSuggestions();
        this.validateAndFormat();
    }

    validateQuery() {
        const query = this.textarea.value;
        
        // Only validate if there's actual content or if user is actively typing
        if (!query || query.trim() === '') {
            this.hideErrors();
            return;
        }
        
        const validation = this.formatter.validateQuery(query);
        
        if (validation.errors.length > 0 || validation.warnings.length > 0) {
            this.showErrors(validation);
        } else {
            this.hideErrors();
        }
    }

    showErrors(validation) {
        let errorHtml = '';
        
        if (validation.errors.length > 0) {
            errorHtml += '<div class="sql-error-heading error"><strong>Errors:</strong></div>';
            validation.errors.forEach(error => {
                errorHtml += `<div class="sql-error-item">• ${error}</div>`;
            });
        }
        
        if (validation.warnings.length > 0) {
            errorHtml += '<div class="sql-error-heading warning"><strong>Warnings:</strong></div>';
            validation.warnings.forEach(warning => {
                errorHtml += `<div class="sql-warning-item">• ${warning}</div>`;
            });
        }
        
        this.errorBox.innerHTML = errorHtml;
        this.errorBox.style.display = 'block';
    }

    hideErrors() {
        this.errorBox.style.display = 'none';
    }

    validateAndFormat() {
        this.validateQuery();
        if (this.options.autoFormat) {
            this.formatQuery();
        }
    }

    // Public methods
    getValue() {
        return this.textarea.value;
    }

    setValue(value) {
        this.textarea.value = value;
        this.validateAndFormat();
    }

    getFormattedValue() {
        return this.formatter.formatQuery(this.textarea.value);
    }

    getAutoCorrectedValue() {
        return this.formatter.autoCorrect(this.textarea.value);
    }

    // Auto-correct the current query
    autoCorrect() {
        const corrected = this.formatter.autoCorrect(this.textarea.value);
        if (corrected !== this.textarea.value) {
            this.textarea.value = corrected;
            this.validateAndFormat();
            return true;
        }
        return false;
    }

    // Show available tables
    showTableInfo() {
        const tables = this.formatter.getAvailableTables();
        let info = 'Available Tables:\n\n';
        
        tables.forEach(table => {
            info += `📋 ${table.name}\n`;
            info += `   Description: ${table.description}\n`;
            info += `   Columns: ${table.columns.join(', ')}\n\n`;
        });
        
        alert(info);
    }

    // Insert a table template
    insertTableTemplate(tableName) {
        const columns = this.formatter.getTableColumns(tableName);
        if (columns.length > 0) {
            const template = `SELECT ${columns.join(', ')}\nFROM ${tableName}`;
            this.textarea.value = template;
            this.validateAndFormat();
        }
    }
}

// Global SQL Formatter instance
window.SQLFormatter = SQLFormatter;
window.SQLEditor = SQLEditor;
