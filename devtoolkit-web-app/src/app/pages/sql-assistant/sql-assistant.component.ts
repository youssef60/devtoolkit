import { Component, inject, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';

import {
  SqlAssistantResponse,
  SqlAssistantService,
  SqlAssistantTask,
} from '../../core/sql-assistant/sql-assistant.service';

const TASK_LABELS: Record<SqlAssistantTask, string> = {
  explain: 'Explain a SQL query',
  generate: 'Generate SQL from a description',
  optimize: 'Suggest query optimizations',
  'postgres-error': 'Explain a PostgreSQL error',
  typeorm: 'Generate a TypeORM example',
};

@Component({
  selector: 'app-sql-assistant',
  standalone: true,
  imports: [ButtonModule, CardModule, TagModule],
  template: `
    <main class="sql-page">
      <div class="page-heading">
        <div>
          <p class="eyebrow">AI-powered developer utility</p>
          <h1>SQL Assistant</h1>
          <p class="subtitle">
            Get SQL explanations and suggestions. Nothing is executed against your database.
          </p>
        </div>
        <p-tag value="Suggestion only" severity="warn" icon="pi pi-shield" />
      </div>

      <p-card class="input-card">
        <ng-template #title>What do you need help with?</ng-template>
        <div class="form-grid">
          <label>
            Task
            <select [value]="task()" (change)="task.set(getSelectValue($event))">
              @for (option of taskOptions; track option) {
                <option [value]="option">{{ taskLabel(option) }}</option>
              }
            </select>
          </label>
          <label>
            Database
            <input
              class="text-input"
              [value]="database()"
              (input)="database.set(getInputValue($event))"
              placeholder="PostgreSQL"
            />
          </label>
        </div>
        <label class="full-field">
          Query, description, or PostgreSQL error
          <textarea
            class="editor"
            rows="10"
            [value]="input()"
            (input)="input.set(getInputValue($event))"
            [placeholder]="inputPlaceholder()"
          ></textarea>
        </label>
        <label class="full-field">
          Schema context <span class="optional">(optional)</span>
          <textarea
            class="editor schema-editor"
            rows="5"
            [value]="schema()"
            (input)="schema.set(getInputValue($event))"
            placeholder="CREATE TABLE users (...);"
          ></textarea>
        </label>
        <div class="actions">
          <p-button
            label="Ask SQL Assistant"
            icon="pi pi-sparkles"
            [loading]="loading()"
            (onClick)="assist()"
          />
          <p-button
            label="Load example"
            icon="pi pi-file-edit"
            severity="secondary"
            [outlined]="true"
            (onClick)="loadExample()"
          />
          <p-button
            label="Clear"
            icon="pi pi-trash"
            severity="secondary"
            [text]="true"
            (onClick)="clear()"
          />
        </div>
        @if (error()) {
          <div class="error-message" role="alert">
            <i class="pi pi-exclamation-circle"></i>{{ error() }}
          </div>
        }
      </p-card>

      @if (result(); as output) {
        <section class="results" aria-label="SQL assistant response">
          <p-card>
            <div class="result-heading">
              <div>
                <p class="result-label">{{ taskLabel(output.task) }}</p>
                <h2>{{ output.summary }}</h2>
              </div>
              <p-tag [value]="output.confidence + ' confidence'" severity="info" />
            </div>
          </p-card>

          @if (output.generatedSql) {
            <p-card>
              <ng-template #title>SQL suggestion</ng-template>
              <pre>{{ output.generatedSql }}</pre>
              <p class="warning"><i class="pi pi-exclamation-triangle"></i>Review this SQL before running it.</p>
            </p-card>
          }

          @if (output.typeormExample) {
            <p-card>
              <ng-template #title>TypeORM example</ng-template>
              <pre>{{ output.typeormExample }}</pre>
            </p-card>
          }

          <div class="result-columns">
            <p-card>
              <ng-template #title>Explanation</ng-template>
              <ul>
                @for (item of output.explanation; track item) {
                  <li>{{ item }}</li>
                }
              </ul>
            </p-card>
            <p-card>
              <ng-template #title>Suggestions</ng-template>
              <ul>
                @for (item of output.suggestions; track item) {
                  <li>{{ item }}</li>
                }
              </ul>
            </p-card>
          </div>

          @if (output.warnings.length) {
            <p-card class="warnings-card">
              <ng-template #title>Warnings</ng-template>
              <ul>
                @for (item of output.warnings; track item) {
                  <li>{{ item }}</li>
                }
              </ul>
            </p-card>
          }
        </section>
      }
    </main>
  `,
  styles: `
    .sql-page {
      max-width: 1150px;
      margin: 0 auto;
      padding: 3rem clamp(1rem, 4vw, 4rem);
    }
    .page-heading,
    .result-heading {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
    }
    .page-heading {
      margin-bottom: 2rem;
    }
    .eyebrow,
    .result-label {
      margin: 0 0 0.45rem;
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
      letter-spacing: -0.05em;
    }
    h2 {
      margin: 0;
      color: var(--p-text-color);
      font-size: 1.2rem;
      line-height: 1.4;
    }
    .subtitle {
      max-width: 680px;
      margin: 0.65rem 0 0;
      color: var(--p-text-muted-color);
      font-size: 1.05rem;
    }
    .form-grid,
    .result-columns {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
    }
    label {
      display: grid;
      gap: 0.5rem;
      color: var(--p-text-color);
      font-size: 0.88rem;
      font-weight: 600;
    }
    .full-field {
      margin-top: 1rem;
    }
    select,
    .text-input,
    .editor {
      width: 100%;
      border: 1px solid var(--p-surface-600);
      border-radius: 0.5rem;
      outline: none;
      background: var(--p-surface-950);
      color: var(--p-text-color);
      font: inherit;
    }
    select,
    .text-input {
      height: 2.75rem;
      padding: 0 0.8rem;
    }
    .editor {
      min-height: 125px;
      padding: 0.85rem;
      resize: vertical;
      font-family: 'SFMono-Regular', Consolas, monospace;
      font-size: 0.88rem;
      line-height: 1.5;
    }
    .schema-editor {
      min-height: 85px;
    }
    select:focus,
    .text-input:focus,
    .editor:focus {
      border-color: var(--p-primary-color);
      box-shadow: 0 0 0 1px var(--p-primary-color);
    }
    .optional {
      color: var(--p-text-muted-color);
      font-weight: 400;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: 1rem;
    }
    .error-message,
    .warning {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin: 1rem 0 0;
      color: #fca5a5;
    }
    .results {
      display: grid;
      gap: 1rem;
      margin-top: 1rem;
    }
    pre {
      overflow: auto;
      margin: 0;
      padding: 1rem;
      border: 1px solid var(--p-surface-700);
      border-radius: 0.5rem;
      background: var(--p-surface-950);
      color: #c4b5fd;
      font-family: 'SFMono-Regular', Consolas, monospace;
      font-size: 0.88rem;
      line-height: 1.55;
      white-space: pre-wrap;
    }
    ul {
      display: grid;
      gap: 0.65rem;
      margin: 0;
      padding-left: 1.2rem;
      color: var(--p-text-muted-color);
      line-height: 1.5;
    }
    .warnings-card {
      border-color: rgb(245 158 11 / 35%);
    }
    @media (max-width: 760px) {
      .page-heading,
      .result-heading {
        flex-direction: column;
      }
      .form-grid,
      .result-columns {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class SqlAssistantComponent {
  private readonly assistant = inject(SqlAssistantService);

  readonly taskOptions: SqlAssistantTask[] = [
    'explain',
    'generate',
    'optimize',
    'postgres-error',
    'typeorm',
  ];
  readonly task = signal<SqlAssistantTask>('explain');
  readonly input = signal('');
  readonly schema = signal('');
  readonly database = signal('PostgreSQL');
  readonly result = signal<SqlAssistantResponse | null>(null);
  readonly loading = signal(false);
  readonly error = signal('');

  taskLabel(task: SqlAssistantTask): string {
    return TASK_LABELS[task];
  }

  inputPlaceholder(): string {
    if (this.task() === 'generate') return 'Example: Find the five customers with the highest total order value.';
    if (this.task() === 'postgres-error') return 'Paste the PostgreSQL error and the query that caused it.';
    if (this.task() === 'typeorm') return 'Describe the query you want to implement with TypeORM.';
    return 'Paste a SQL query here...';
  }

  getInputValue(event: Event): string {
    return (event.target as HTMLInputElement | HTMLTextAreaElement).value;
  }

  getSelectValue(event: Event): SqlAssistantTask {
    return (event.target as HTMLSelectElement).value as SqlAssistantTask;
  }

  assist(): void {
    if (!this.input().trim()) {
      this.error.set('Enter a query, description, or PostgreSQL error first.');
      return;
    }

    this.loading.set(true);
    this.error.set('');
    this.result.set(null);
    this.assistant
      .assist(this.task(), this.input(), this.schema(), this.database())
      .subscribe({
        next: (response) => {
          this.result.set(response);
          this.loading.set(false);
        },
        error: (error) => {
          this.error.set(error?.error?.message ?? 'SQL assistance failed.');
          this.loading.set(false);
        },
      });
  }

  loadExample(): void {
    this.task.set('explain');
    this.input.set(
      'SELECT u.id, u.email, COUNT(o.id) AS order_count\nFROM users u\nLEFT JOIN orders o ON o.user_id = u.id\nGROUP BY u.id, u.email\nORDER BY order_count DESC;',
    );
    this.schema.set(
      'users(id uuid primary key, email text); orders(id uuid primary key, user_id uuid, created_at timestamptz);',
    );
    this.error.set('');
  }

  clear(): void {
    this.input.set('');
    this.schema.set('');
    this.result.set(null);
    this.error.set('');
  }
}
