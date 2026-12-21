import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';

type JsonObject = Record<string, unknown>;

interface SuggestedCorrection {
  text: string;
  insertionIndex: number;
  insertedText: string;
}

interface JsonDifference {
  path: string;
  type: 'added' | 'removed' | 'changed';
  before?: string;
  after?: string;
}

@Component({
  selector: 'app-json-formatter',
  standalone: true,
  imports: [FormsModule, ButtonModule, CardModule, TagModule, TooltipModule],
  template: `
    <main class="formatter-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">Developer utility</p>
          <h1>JSON Formatter</h1>
          <p class="subtitle">Clean, validate and understand JSON locally in your browser.</p>
        </div>
        <p-tag value="Runs locally" severity="success" icon="pi pi-lock" />
      </header>

      <p-card>
        <div class="toolbar">
          <p-button label="Format" icon="pi pi-align-left" (onClick)="formatJson()" />
          <p-button
            label="Minify"
            icon="pi pi-compress"
            severity="secondary"
            (onClick)="minifyJson()"
          />
          <p-button
            label="Validate"
            icon="pi pi-check"
            severity="secondary"
            (onClick)="validateJson()"
          />
          <p-button
            label="JSON → TypeScript"
            icon="pi pi-code"
            severity="secondary"
            (onClick)="generateTypeScript()"
          />
          <p-button
            label="Compare JSON"
            icon="pi pi-arrows-h"
            severity="secondary"
            (onClick)="openCompare()"
          />
          <p-button
            label="JS object → JSON"
            icon="pi pi-sync"
            severity="secondary"
            (onClick)="convertJavaScriptObject()"
          />
          <p-button
            label="Escape"
            icon="pi pi-lock"
            severity="secondary"
            (onClick)="escapeString()"
          />
          <p-button
            label="Unescape"
            icon="pi pi-lock-open"
            severity="secondary"
            (onClick)="unescapeString()"
          />
          <span class="toolbar-spacer"></span>
          <p-button label="Clear" severity="secondary" [text]="true" (onClick)="clearEditor()" />
        </div>

        @if (!compareMode) {
          <div class="editor-grid">
            <div class="editor-panel">
              <label for="json-input" class="panel-heading">Input JSON</label>
              <textarea
                id="json-input"
                [(ngModel)]="jsonInput"
                spellcheck="false"
                placeholder="Paste JSON here..."
              ></textarea>
            </div>
            <div class="editor-panel">
              <div class="panel-heading-row">
                <span class="panel-heading">Output</span>
                @if (statusMessage) {
                  <p-tag
                    [value]="statusMessage"
                    [severity]="statusType === 'error' ? 'danger' : 'success'"
                  />
                }
              </div>
              <pre class="output" [class.has-suggestion]="suggestionHtml">{{ output }}</pre>
              @if (suggestionHtml) {
                <div class="suggestion-heading">
                  <span>Suggested correction <small>Inserted text is highlighted</small></span>
                  <p-button
                    icon="pi pi-copy"
                    [text]="true"
                    severity="secondary"
                    ariaLabel="Copy suggested correction"
                    pTooltip="Copy suggested correction"
                    tooltipPosition="top"
                    (onClick)="copySuggestedCorrection()"
                  />
                </div>
                <pre class="suggestion-output" [innerHTML]="suggestionHtml"></pre>
              }
            </div>
          </div>
        }
      </p-card>

      @if (compareMode) {
        <p-card class="compare-card">
          <div class="compare-header">
            <div>
              <p class="eyebrow">Diff utility</p>
              <h2>Compare JSON objects</h2>
              <p class="compare-subtitle">Find added, removed and changed values.</p>
            </div>
            <p-button
              label="Back to formatter"
              icon="pi pi-arrow-left"
              severity="secondary"
              (onClick)="closeCompare()"
            />
          </div>
          <div class="editor-grid compare-grid">
            <div class="editor-panel">
              <label for="compare-a" class="panel-heading">Object A</label>
              <textarea id="compare-a" [(ngModel)]="compareInputA" spellcheck="false"></textarea>
            </div>
            <div class="editor-panel">
              <label for="compare-b" class="panel-heading">Object B</label>
              <textarea id="compare-b" [(ngModel)]="compareInputB" spellcheck="false"></textarea>
            </div>
          </div>
          <p-button label="Compare values" icon="pi pi-arrows-h" (onClick)="compareJson()" />
          @if (comparisonError) {
            <pre class="comparison-result comparison-error">{{ comparisonError }}</pre>
          } @else if (comparisonComplete && !comparisonDifferences.length) {
            <div class="no-differences">
              <i class="pi pi-check-circle"></i> No differences found.
            </div>
          } @else if (comparisonDifferences.length) {
            <div class="difference-list">
              @for (difference of comparisonDifferences; track difference.path) {
                <article class="difference-row">
                  <div class="difference-heading">
                    <code>{{ difference.path }}</code>
                    <p-tag
                      [value]="difference.type"
                      [severity]="
                        difference.type === 'changed'
                          ? 'warn'
                          : difference.type === 'added'
                            ? 'success'
                            : 'danger'
                      "
                    />
                  </div>
                  <div class="difference-values">
                    @if (difference.before !== undefined) {
                      <div class="difference-value removed-value">
                        <span>Before</span><code>{{ difference.before }}</code>
                      </div>
                    }
                    @if (difference.after !== undefined) {
                      <div class="difference-value added-value">
                        <span>After</span><code>{{ difference.after }}</code>
                      </div>
                    }
                  </div>
                </article>
              }
            </div>
          }
        </p-card>
      }
    </main>
  `,
  styles: `
    .formatter-page {
      max-width: 1280px;
      margin: 0 auto;
      padding: 2.5rem clamp(1rem, 3vw, 3rem);
    }
    .page-header,
    .toolbar,
    .panel-heading-row {
      display: flex;
      align-items: center;
    }
    .page-header {
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .eyebrow {
      margin: 0 0 0.4rem;
      color: var(--p-primary-color);
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    h1 {
      margin: 0;
      color: var(--p-text-color);
      font-size: clamp(2rem, 4vw, 3rem);
      letter-spacing: -0.04em;
    }
    .subtitle {
      margin: 0.65rem 0 0;
      color: var(--p-text-muted-color);
    }
    .toolbar {
      gap: 0.5rem;
      margin-bottom: 1.25rem;
      flex-wrap: wrap;
    }
    .toolbar-spacer {
      flex: 1;
    }
    .editor-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
    }
    .editor-panel {
      display: flex;
      min-width: 0;
      flex-direction: column;
      gap: 0.55rem;
    }
    .panel-heading-row {
      justify-content: space-between;
    }
    .panel-heading {
      color: var(--p-text-color);
      font-size: 0.8rem;
      font-weight: 700;
    }
    textarea,
    .output,
    .comparison-result {
      box-sizing: border-box;
      width: 100%;
      min-height: 25rem;
      margin: 0;
      border: 1px solid var(--p-form-field-border-color);
      border-radius: var(--p-form-field-border-radius);
      padding: 1rem;
      background: #0f172a;
      color: #dbeafe;
      font-family: 'Cascadia Code', Consolas, monospace;
      font-size: 0.82rem;
      line-height: 1.6;
      resize: vertical;
    }
    textarea:focus {
      border-color: var(--p-primary-color);
      outline: 2px solid color-mix(in srgb, var(--p-primary-color) 25%, transparent);
    }
    .output {
      overflow: auto;
      white-space: pre-wrap;
    }
    .difference-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      margin-top: 1rem;
    }
    .difference-row {
      border: 1px solid var(--p-content-border-color);
      border-radius: 0.6rem;
      padding: 0.85rem;
      background: var(--p-surface-900);
    }
    .difference-heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 0.7rem;
    }
    .difference-heading code {
      color: #bfdbfe;
      font-family: 'Cascadia Code', Consolas, monospace;
      font-size: 0.82rem;
    }
    .difference-values {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.65rem;
    }
    .difference-value {
      min-width: 0;
      border-radius: 0.45rem;
      padding: 0.65rem;
    }
    .difference-value span {
      display: block;
      margin-bottom: 0.35rem;
      color: #94a3b8;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
    }
    .difference-value code {
      color: #e2e8f0;
      font-family: 'Cascadia Code', Consolas, monospace;
      font-size: 0.8rem;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .removed-value {
      background: rgb(127 29 29 / 35%);
      border-left: 3px solid #f87171;
    }
    .added-value {
      background: rgb(20 83 45 / 35%);
      border-left: 3px solid #4ade80;
    }
    .no-differences {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 1rem;
      border-radius: 0.6rem;
      padding: 1rem;
      background: rgb(20 83 45 / 35%);
      color: #86efac;
      font-weight: 600;
    }
    .comparison-error {
      border-color: #7f1d1d;
      color: #fecaca;
    }
    .output.has-suggestion {
      min-height: auto;
    }
    .suggestion-heading {
      display: flex;
      justify-content: space-between;
      margin-top: 1rem;
      color: var(--p-text-color);
      font-size: 0.8rem;
      font-weight: 700;
    }
    .suggestion-heading span {
      color: #b45309;
      font-size: 0.72rem;
      font-weight: 500;
    }
    .suggestion-output {
      min-height: auto;
      margin-top: 0.5rem;
      background: #0f172a;
      color: #dbeafe;
      font-family: 'Cascadia Code', Consolas, monospace;
      font-size: 0.82rem;
      line-height: 1.6;
      white-space: pre-wrap;
    }
    .suggestion-output mark {
      border-radius: 0.2rem;
      padding: 0.1rem 0.2rem;
      background: #fbbf24;
      color: #78350f;
      font-weight: 800;
    }
    .compare-card {
      margin-top: 1.5rem;
    }
    .compare-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .compare-header h2 {
      margin: 0;
      color: var(--p-text-color);
    }
    .compare-subtitle {
      margin: 0.5rem 0 0;
      color: var(--p-text-muted-color);
    }
    .compare-grid textarea {
      min-height: 12rem;
    }
    .comparison-result {
      min-height: auto;
      margin-top: 1rem;
      background: #0f172a;
      color: #dbeafe;
      font-family: 'Cascadia Code', Consolas, monospace;
      font-size: 0.82rem;
      line-height: 1.6;
      white-space: pre-wrap;
    }
    @media (max-width: 800px) {
      .page-header {
        align-items: flex-start;
        flex-direction: column;
      }
      .editor-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class JsonFormatterComponent {
  jsonInput = `{
  "name": "DevToolkit",
  "version": 1,
  "features": ["format", "validate"]
}`;
  output = '';
  suggestionHtml = '';
  suggestionText = '';
  compareInputA = '{\n  "name": "DevToolkit",\n  "version": 1\n}';
  compareInputB = '{\n  "name": "DevToolkit",\n  "version": 2\n}';
  comparisonResult = '';
  comparisonDifferences: JsonDifference[] = [];
  comparisonError = '';
  comparisonComplete = false;
  compareMode = false;
  statusMessage = '';
  statusType: 'success' | 'error' = 'success';

  formatJson(): void {
    this.closeCompare();
    this.runJsonOperation((value) => JSON.stringify(value, null, 2), 'Formatted');
  }
  minifyJson(): void {
    this.closeCompare();
    this.runJsonOperation((value) => JSON.stringify(value), 'Minified');
  }

  validateJson(): void {
    this.closeCompare();
    try {
      JSON.parse(this.jsonInput);
      this.output = 'Valid JSON';
      this.suggestionHtml = '';
      this.suggestionText = '';
      this.setStatus('Valid JSON', 'success');
    } catch (error) {
      const message = this.jsonError(error);
      const suggestion = this.suggestJsonCorrection(this.jsonInput);
      const formattedSuggestion = suggestion ? this.formatSuggestion(suggestion) : null;
      this.output = message;
      this.suggestionHtml = formattedSuggestion
        ? this.highlightSuggestion(formattedSuggestion)
        : '';
      this.suggestionText = formattedSuggestion?.text ?? '';
      this.setStatus('Invalid JSON', 'error');
    }
  }

  generateTypeScript(): void {
    this.closeCompare();
    try {
      this.output = this.toTypeScript(JSON.parse(this.jsonInput) as unknown, 'Root');
      this.clearSuggestion();
      this.setStatus('TypeScript generated', 'success');
    } catch (error) {
      this.showJsonError(error);
    }
  }

  convertJavaScriptObject(): void {
    this.closeCompare();
    try {
      const normalized = this.jsonInput
        .trim()
        .replace(/^(const|let|var)\s+[\w$]+\s*=\s*/, '')
        .replace(/([{,]\s*)([A-Za-z_$][\w$]*)\s*:/g, '$1"$2":')
        .replace(/'/g, '"')
        .replace(/,\s*([}\]])/g, '$1');
      this.output = JSON.stringify(JSON.parse(normalized), null, 2);
      this.clearSuggestion();
      this.setStatus('JavaScript object converted', 'success');
    } catch (error) {
      this.clearSuggestion();
      this.output = `Could not safely convert this JavaScript object.\n\n${this.errorMessage(error)}`;
      this.setStatus('Invalid JavaScript object', 'error');
    }
  }

  escapeString(): void {
    this.closeCompare();
    this.output = JSON.stringify(this.jsonInput).slice(1, -1);
    this.clearSuggestion();
    this.setStatus('String escaped', 'success');
  }

  unescapeString(): void {
    this.closeCompare();
    try {
      this.output = JSON.parse(`"${this.jsonInput}"`);
      this.clearSuggestion();
      this.setStatus('String unescaped', 'success');
    } catch (error) {
      this.clearSuggestion();
      this.output = `Invalid escaped string.\n\n${this.errorMessage(error)}`;
      this.setStatus('Invalid escaped string', 'error');
    }
  }

  compareJson(): void {
    try {
      const differences: JsonDifference[] = [];
      this.collectDifferences(
        JSON.parse(this.compareInputA),
        JSON.parse(this.compareInputB),
        '$',
        differences,
      );
      this.comparisonDifferences = differences;
      this.comparisonError = '';
      this.comparisonComplete = true;
    } catch (error) {
      this.comparisonDifferences = [];
      this.comparisonError = this.jsonError(error);
      this.comparisonComplete = false;
    }
  }

  openCompare(): void {
    this.compareMode = true;
  }

  closeCompare(): void {
    this.compareMode = false;
  }

  clearEditor(): void {
    this.closeCompare();
    this.jsonInput = '';
    this.output = '';
    this.suggestionHtml = '';
    this.suggestionText = '';
    this.statusMessage = '';
    this.comparisonResult = '';
    this.comparisonDifferences = [];
    this.comparisonError = '';
    this.comparisonComplete = false;
  }

  async copySuggestedCorrection(): Promise<void> {
    if (!this.suggestionText) return;

    await navigator.clipboard.writeText(this.suggestionText);
    this.setStatus('Suggested correction copied', 'success');
  }

  private runJsonOperation(operation: (value: unknown) => string, message: string): void {
    try {
      this.output = operation(JSON.parse(this.jsonInput));
      this.clearSuggestion();
      this.setStatus(message, 'success');
    } catch (error) {
      this.showJsonError(error);
    }
  }

  private showJsonError(error: unknown): void {
    const message = this.jsonError(error);
    const suggestion = this.suggestJsonCorrection(this.jsonInput);
    const formattedSuggestion = suggestion ? this.formatSuggestion(suggestion) : null;

    this.output = message;
    this.suggestionHtml = formattedSuggestion ? this.highlightSuggestion(formattedSuggestion) : '';
    this.suggestionText = formattedSuggestion?.text ?? '';
    this.setStatus('Invalid JSON', 'error');
  }

  private clearSuggestion(): void {
    this.suggestionHtml = '';
    this.suggestionText = '';
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Unknown parsing error';
  }

  private setStatus(message: string, type: 'success' | 'error'): void {
    this.statusMessage = message;
    this.statusType = type;
  }
  private jsonError(error: unknown): string {
    if (!(error instanceof SyntaxError)) {
      return 'Unable to process JSON';
    }

    const positionMatch = error.message.match(/position\s+(\d+)/i);
    if (!positionMatch) {
      return `Invalid JSON: ${error.message}`;
    }

    const position = Number(positionMatch[1]);
    const beforeError = this.jsonInput.slice(0, position);
    const line = beforeError.split('\n').length;
    const lastLineBreak = beforeError.lastIndexOf('\n');
    const column = position - lastLineBreak;

    return `Invalid JSON at line ${line}, column ${column}: ${error.message}`;
  }

  private suggestJsonCorrection(input: string): SuggestedCorrection | null {
    const stack: string[] = [];
    let insideString = false;
    let escaped = false;

    for (let index = 0; index < input.length; index++) {
      const character = input[index];

      if (insideString) {
        if (escaped) escaped = false;
        else if (character === '\\') escaped = true;
        else if (character === '"') insideString = false;
        continue;
      }

      if (character === '"') {
        insideString = true;
        continue;
      }

      if (character === '{' || character === '[') {
        stack.push(character);
        continue;
      }

      if (character !== '}' && character !== ']') continue;

      const expectedOpening = character === '}' ? '{' : '[';
      let missingClosers = '';

      while (stack.length && stack[stack.length - 1] !== expectedOpening) {
        missingClosers += stack.pop() === '{' ? '}' : ']';
      }

      if (stack[stack.length - 1] === expectedOpening) {
        stack.pop();
      }

      if (missingClosers) {
        return {
          text: `${input.slice(0, index)}${missingClosers}${input.slice(index)}`,
          insertionIndex: index,
          insertedText: missingClosers,
        };
      }
    }

    if (!stack.length) return null;

    const missingClosers = stack
      .reverse()
      .map((opening) => (opening === '{' ? '}' : ']'))
      .join('');

    return {
      text: `${input.trimEnd()}${missingClosers}`,
      insertionIndex: input.trimEnd().length,
      insertedText: missingClosers,
    };
  }

  private highlightSuggestion(suggestion: SuggestedCorrection): string {
    const before = this.escapeHtml(suggestion.text.slice(0, suggestion.insertionIndex));
    const inserted = this.escapeHtml(suggestion.insertedText);
    const after = this.escapeHtml(
      suggestion.text.slice(suggestion.insertionIndex + suggestion.insertedText.length),
    );

    return `${before}<mark>${inserted}</mark>${after}`;
  }

  private formatSuggestion(suggestion: SuggestedCorrection): SuggestedCorrection | null {
    try {
      const formattedText = JSON.stringify(JSON.parse(suggestion.text), null, 2);
      const insertionIndex = formattedText.indexOf(suggestion.insertedText);

      if (insertionIndex === -1) {
        return { ...suggestion, text: formattedText };
      }

      return {
        text: formattedText,
        insertionIndex,
        insertedText: suggestion.insertedText,
      };
    } catch {
      return suggestion;
    }
  }

  private escapeHtml(value: string): string {
    return value
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  private toTypeScript(value: unknown, name: string): string {
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      const fields = Object.entries(value as JsonObject)
        .map(([key, item]) => `  ${this.propertyName(key)}: ${this.typeOf(item)};`)
        .join('\n');
      return `interface ${name} {\n${fields}\n}`;
    }
    return `type ${name} = ${this.typeOf(value)};`;
  }

  private typeOf(value: unknown): string {
    if (value === null) return 'null';
    if (Array.isArray(value)) return `${value.length ? this.typeOf(value[0]) : 'unknown'}[]`;
    if (typeof value === 'object')
      return `{ ${Object.entries(value as JsonObject)
        .map(([key, item]) => `${this.propertyName(key)}: ${this.typeOf(item)}`)
        .join('; ')} }`;
    if (typeof value === 'number') return 'number';
    if (typeof value === 'boolean') return 'boolean';
    return 'string';
  }

  private propertyName(value: string): string {
    return /^[a-zA-Z_$][\w$]*$/.test(value) ? value : JSON.stringify(value);
  }

  private collectDifferences(
    left: unknown,
    right: unknown,
    path: string,
    differences: JsonDifference[],
  ): void {
    if (typeof left !== typeof right || Array.isArray(left) !== Array.isArray(right)) {
      differences.push({
        path,
        type: 'changed',
        before: this.displayValue(left),
        after: this.displayValue(right),
      });
      return;
    }
    if (left !== null && right !== null && typeof left === 'object' && typeof right === 'object') {
      const a = left as Record<string, unknown>;
      const b = right as Record<string, unknown>;
      for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
        const childPath = `${path}.${key}`;
        if (!(key in a))
          differences.push({ path: childPath, type: 'added', after: this.displayValue(b[key]) });
        else if (!(key in b))
          differences.push({ path: childPath, type: 'removed', before: this.displayValue(a[key]) });
        else this.collectDifferences(a[key], b[key], childPath, differences);
      }
      return;
    }
    if (left !== right) {
      differences.push({
        path,
        type: 'changed',
        before: this.displayValue(left),
        after: this.displayValue(right),
      });
    }
  }

  private displayValue(value: unknown): string {
    return JSON.stringify(value, null, 2);
  }
}
