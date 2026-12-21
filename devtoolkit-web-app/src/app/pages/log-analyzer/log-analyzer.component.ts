import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';

import {
  LogAnalysis,
  LogAnalyzerService,
  LogAnalysisResponse,
  NormalizedLog,
} from '../../core/log-analyzer/log-analyzer.service';

@Component({
  selector: 'app-log-analyzer',
  standalone: true,
  imports: [FormsModule, ButtonModule, CardModule, TagModule],
  template: `
    <main class="analyzer-page">
      <header class="page-header">
        <div>
          <p class="eyebrow">AI-powered developer utility</p>
          <h1>Log Analyzer</h1>
          <p class="subtitle">Paste Kibana logs to normalize events and identify likely issues.</p>
        </div>
        <p-tag value="Backend analysis" severity="info" icon="pi pi-shield" />
      </header>

      <p-card class="input-card">
        <div class="input-toolbar">
          <p-button
            label="Analyze logs"
            icon="pi pi-sparkles"
            (onClick)="analyze()"
            [loading]="loading"
          />
          <p-button
            label="Load sample"
            icon="pi pi-file"
            severity="secondary"
            [text]="true"
            (onClick)="loadSample()"
          />
          <p-button label="Clear" severity="secondary" [text]="true" (onClick)="clear()" />
          <span class="privacy-note"
            ><i class="pi pi-lock"></i> Mask secrets before sending logs</span
          >
        </div>
        <div class="metadata-grid">
          <input [(ngModel)]="service" placeholder="Service name (optional)" />
          <input [(ngModel)]="environment" placeholder="Environment (optional)" />
        </div>
        <textarea
          class="raw-input"
          [(ngModel)]="rawLogs"
          spellcheck="false"
          placeholder="Paste Kibana logs here..."
        ></textarea>
        @if (errorMessage) {
          <p class="error-message"><i class="pi pi-exclamation-triangle"></i>{{ errorMessage }}</p>
        }
      </p-card>

      @if (loading) {
        <div class="loading-state">
          <span class="loading-spinner"></span><span>Normalizing and analyzing logs...</span>
        </div>
      }

      @if (result; as response) {
        <section class="summary-grid">
          <p-card
            ><span class="metric-label">Total entries</span
            ><strong>{{ response.counts.total }}</strong></p-card
          >
          <p-card class="error-metric"
            ><span class="metric-label">Errors</span
            ><strong>{{ response.counts.errors }}</strong></p-card
          >
          <p-card class="warning-metric"
            ><span class="metric-label">Warnings</span
            ><strong>{{ response.counts.warnings }}</strong></p-card
          >
          <p-card class="info-metric"
            ><span class="metric-label">Info</span
            ><strong>{{ response.counts.info }}</strong></p-card
          >
        </section>

        <p-card class="analysis-card">
          <div class="section-title">
            <div>
              <p class="eyebrow">Analysis</p>
              <h2>What is happening?</h2>
            </div>
            <p-tag
              [value]="response.analysis.severity"
              [severity]="severity(response.analysis.severity)"
            />
          </div>
          <p class="summary">{{ response.analysis.summary }}</p>
          <div class="analysis-columns">
            <div>
              <h3>Possible root causes</h3>
              <ul>
                @for (cause of response.analysis.rootCauses; track cause) {
                  <li>{{ cause }}</li>
                }
              </ul>
            </div>
            <div>
              <h3>Debugging steps</h3>
              <ol>
                @for (step of response.analysis.debuggingSteps; track step) {
                  <li>{{ step }}</li>
                }
              </ol>
            </div>
          </div>
          @if (response.analysis.impact.length) {
            <div class="impact">
              <h3>Potential impact</h3>
              <ul>
                @for (item of response.analysis.impact; track item) {
                  <li>{{ item }}</li>
                }
              </ul>
            </div>
          }
        </p-card>

        <p-card class="logs-card">
          <div class="section-title">
            <div>
              <p class="eyebrow">Normalized timeline</p>
              <h2>Readable log entries</h2>
            </div>
            <p-tag [value]="response.analysis.confidence + ' confidence'" severity="secondary" />
          </div>
          <div class="log-table">
            <div class="log-row log-header">
              <span>Timestamp</span><span>Level</span><span>Logger</span><span>Message</span>
            </div>
            @for (log of response.logs; track $index) {
              <div class="log-row">
                <span>{{ log.timestamp ?? 'Unknown time' }}</span><p-tag
                  [value]="log.level"
                  [severity]="levelSeverity(log.level)"
                /><span>{{ log.logger ?? '—' }}</span
                ><span class="message">{{ log.message }}</span>
              </div>
            }
          </div>
        </p-card>
      }
    </main>
  `,
  styles: `
    .analyzer-page {
      max-width: 1280px;
      margin: 0 auto;
      padding: 2.5rem clamp(1rem, 3vw, 3rem);
    }
    .page-header,
    .input-toolbar,
    .section-title {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    .page-header {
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
    h1,
    h2,
    h3 {
      margin: 0;
      color: var(--p-text-color);
    }
    h1 {
      font-size: clamp(2rem, 4vw, 3rem);
      letter-spacing: -0.04em;
    }
    h2 {
      font-size: 1.25rem;
    }
    h3 {
      margin-bottom: 0.6rem;
      font-size: 0.95rem;
    }
    .subtitle {
      margin: 0.6rem 0 0;
      color: var(--p-text-muted-color);
    }
    .input-toolbar {
      justify-content: flex-start;
      margin-bottom: 1rem;
      flex-wrap: wrap;
    }
    .privacy-note {
      margin-left: auto;
      color: #86efac;
      font-size: 0.78rem;
    }
    .privacy-note i {
      margin-right: 0.35rem;
    }
    .metadata-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
      margin-bottom: 0.75rem;
    }
    .metadata-grid input {
      width: 100%;
    }
    .raw-input {
      box-sizing: border-box;
      width: 100%;
      min-height: 16rem;
      border: 1px solid var(--p-form-field-border-color);
      border-radius: var(--p-form-field-border-radius);
      padding: 1rem;
      background: #0f172a;
      color: #dbeafe;
      font-family: 'Cascadia Code', Consolas, monospace;
      font-size: 0.8rem;
      line-height: 1.55;
      resize: vertical;
    }
    .error-message {
      color: #fca5a5;
    }
    .error-message i {
      margin-right: 0.4rem;
    }
    .loading-state {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      padding: 2rem;
      color: var(--p-text-muted-color);
    }
    .loading-spinner {
      width: 1.4rem;
      height: 1.4rem;
      border: 3px solid var(--p-surface-500);
      border-top-color: var(--p-primary-color);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 0.75rem;
      margin-top: 1.5rem;
    }
    .summary-grid p-card {
      border-left: 3px solid var(--p-primary-color);
    }
    .summary-grid .error-metric {
      border-color: #ef4444;
    }
    .summary-grid .warning-metric {
      border-color: #f59e0b;
    }
    .summary-grid .info-metric {
      border-color: #38bdf8;
    }
    .metric-label {
      display: block;
      color: var(--p-text-muted-color);
      font-size: 0.78rem;
    }
    .metric-label + strong {
      display: block;
      margin-top: 0.4rem;
      color: var(--p-text-color);
      font-size: 1.8rem;
    }
    .analysis-card,
    .logs-card {
      margin-top: 1rem;
    }
    .summary {
      color: var(--p-text-color);
      font-size: 1.05rem;
      line-height: 1.6;
    }
    .analysis-columns {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
    }
    li {
      margin-bottom: 0.45rem;
      color: var(--p-text-muted-color);
      line-height: 1.45;
    }
    .impact {
      margin-top: 1rem;
      border-top: 1px solid var(--p-content-border-color);
      padding-top: 1rem;
    }
    .log-table {
      overflow-x: auto;
      margin-top: 1rem;
      border: 1px solid var(--p-content-border-color);
      border-radius: 0.5rem;
    }
    .log-row {
      display: grid;
      grid-template-columns: 13rem 6rem 13rem minmax(20rem, 1fr);
      gap: 0.75rem;
      align-items: center;
      border-top: 1px solid var(--p-content-border-color);
      padding: 0.7rem;
      color: var(--p-text-muted-color);
      font-size: 0.78rem;
    }
    .log-row:first-child {
      border-top: 0;
    }
    .log-header {
      border-top: 0;
      background: var(--p-surface-800);
      color: var(--p-text-color);
      font-weight: 700;
    }
    .message {
      color: var(--p-text-color);
    }
    @media (max-width: 850px) {
      .summary-grid {
        grid-template-columns: repeat(2, 1fr);
      }
      .analysis-columns,
      .metadata-grid {
        grid-template-columns: 1fr;
      }
      .page-header {
        align-items: flex-start;
        flex-direction: column;
      }
      .privacy-note {
        margin-left: 0;
      }
    }
  `,
})
export class LogAnalyzerComponent {
  private readonly analyzer = inject(LogAnalyzerService);
  private readonly changeDetector = inject(ChangeDetectorRef);
  rawLogs = '';
  service = '';
  environment = '';
  result: LogAnalysisResponse | null = null;
  loading = false;
  errorMessage = '';

  analyze(): void {
    if (!this.rawLogs.trim()) {
      this.errorMessage = 'Paste at least one log entry before analyzing.';
      return;
    }
    this.loading = true;
    this.errorMessage = '';
    this.result = null;
    this.analyzer
      .analyze(this.rawLogs, this.service, this.environment)
      .pipe(
        finalize(() => {
          this.loading = false;
          this.changeDetector.detectChanges();
        }),
      )
      .subscribe({
        next: (result) => {
          this.result = result;
          this.loading = false;
          this.changeDetector.detectChanges();
        },
        error: (error) => {
          this.errorMessage = error?.error?.message ?? 'Log analysis failed.';
          this.changeDetector.detectChanges();
        },
      });
  }

  loadSample(): void {
    this.rawLogs = `Dec 13, 2026 @ 18:11:54.995\t{"log.level":"error","@timestamp":"2026-12-13T17:11:54.995Z","log.logger":"elastic-apm-node","message":"APM Server transport error (ECONNREFUSED): connect ECONNREFUSED 127.0.0.1:8200"}\nDec 13, 2026 @ 18:11:55.039\t2026-12-13T17:11:55.039Z: [KafkaService.refreshToken] Kafka token refreshed. Expires at 2026-12-13T17:16:55.000Z. Next refresh in 180s`;
  }

  clear(): void {
    this.rawLogs = '';
    this.result = null;
    this.errorMessage = '';
  }
  severity(value: string): 'danger' | 'warn' | 'success' | 'info' {
    return value === 'HIGH' || value === 'CRITICAL'
      ? 'danger'
      : value === 'MEDIUM'
        ? 'warn'
        : value === 'LOW'
          ? 'success'
          : 'info';
  }
  levelSeverity(value: string): 'danger' | 'warn' | 'success' | 'info' | 'secondary' {
    return value === 'ERROR'
      ? 'danger'
      : value === 'WARN'
        ? 'warn'
        : value === 'INFO'
          ? 'info'
          : value === 'DEBUG'
            ? 'secondary'
            : 'secondary';
  }
}
