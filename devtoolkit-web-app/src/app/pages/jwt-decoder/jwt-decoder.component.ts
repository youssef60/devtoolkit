import { Component, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';

interface JwtPart {
  [key: string]: unknown;
}

interface JwtDecodedToken {
  header: JwtPart;
  payload: JwtPart;
  expiresAt?: Date;
  isExpired?: boolean;
}

@Component({
  selector: 'app-jwt-decoder',
  standalone: true,
  imports: [ButtonModule, CardModule, DatePipe, TagModule],
  template: `
    <main class="jwt-page">
      <div class="page-heading">
        <div>
          <p class="eyebrow">Developer utility</p>
          <h1>JWT Decoder</h1>
          <p class="subtitle">
            Inspect a JWT locally. Your token is never sent to the backend or stored in the browser.
          </p>
        </div>
        <p-tag value="Local only" severity="success" icon="pi pi-lock" />
      </div>

      <p-card class="input-card">
        <ng-template #title>Paste your access token</ng-template>
        <ng-template #subtitle>Decoding does not verify the token signature.</ng-template>
        <textarea
          class="token-input"
          rows="7"
          [value]="token()"
          (input)="token.set(getInputValue($event))"
          placeholder="eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
          aria-label="JWT token"
        ></textarea>
        <div class="actions">
          <p-button label="Decode token" icon="pi pi-eye" (onClick)="decode()" />
          <p-button
            label="Clear"
            icon="pi pi-trash"
            severity="secondary"
            [outlined]="true"
            (onClick)="clear()"
          />
        </div>
        @if (error()) {
          <div class="error-message" role="alert">
            <i class="pi pi-exclamation-circle"></i>{{ error() }}
          </div>
        }
      </p-card>

      @if (decoded(); as result) {
        <section class="result-grid" aria-label="Decoded JWT">
          <p-card>
            <ng-template #title>Token status</ng-template>
            <div class="status-row">
              @if (result.expiresAt) {
                <p-tag
                  [value]="result.isExpired ? 'Expired' : 'Active by expiration time'"
                  [severity]="result.isExpired ? 'danger' : 'success'"
                />
                <span>{{ result.expiresAt | date: 'medium' }}</span>
              } @else {
                <p-tag value="No expiration claim" severity="warn" />
              }
            </div>
            <p class="notice">
              <i class="pi pi-info-circle"></i>
              This utility decodes claims only. A token can still be invalid or revoked even when it is
              not expired.
            </p>
          </p-card>

          <p-card class="claims-card">
            <ng-template #title>Header</ng-template>
            <div class="code-toolbar">
              <span>JWT metadata</span>
              <p-button
                icon="pi pi-copy"
                [text]="true"
                severity="secondary"
                ariaLabel="Copy JWT header"
                (onClick)="copyJson(result.header)"
              />
            </div>
            <pre>{{ formatJson(result.header) }}</pre>
          </p-card>

          <p-card class="claims-card payload-card">
            <ng-template #title>Payload</ng-template>
            <div class="code-toolbar">
              <span>JWT claims</span>
              <p-button
                icon="pi pi-copy"
                [text]="true"
                severity="secondary"
                ariaLabel="Copy JWT payload"
                (onClick)="copyJson(result.payload)"
              />
            </div>
            <pre>{{ formatJson(result.payload) }}</pre>
          </p-card>
        </section>
      }

      @if (copyMessage()) {
        <div class="copy-message" role="status"><i class="pi pi-check"></i>{{ copyMessage() }}</div>
      }
    </main>
  `,
  styles: `
    .jwt-page {
      max-width: 1150px;
      margin: 0 auto;
      padding: 3rem clamp(1rem, 4vw, 4rem);
    }
    .page-heading {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .eyebrow {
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
    .subtitle {
      max-width: 680px;
      margin: 0.65rem 0 0;
      color: var(--p-text-muted-color);
      font-size: 1.05rem;
    }
    .token-input {
      display: block;
      width: 100%;
      min-height: 150px;
      padding: 1rem;
      border: 1px solid var(--p-surface-600);
      border-radius: 0.55rem;
      outline: none;
      resize: vertical;
      background: var(--p-surface-950);
      color: var(--p-text-color);
      font-family: 'SFMono-Regular', Consolas, monospace;
      font-size: 0.9rem;
      line-height: 1.55;
    }
    .token-input:focus {
      border-color: var(--p-primary-color);
      box-shadow: 0 0 0 1px var(--p-primary-color);
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: 1rem;
    }
    .error-message,
    .copy-message {
      display: flex;
      align-items: center;
      gap: 0.55rem;
      margin-top: 1rem;
      padding: 0.8rem 1rem;
      border-radius: 0.5rem;
      font-size: 0.92rem;
    }
    .error-message {
      background: rgb(239 68 68 / 12%);
      color: #fca5a5;
    }
    .copy-message {
      width: fit-content;
      background: rgb(34 197 94 / 12%);
      color: #86efac;
    }
    .result-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 1rem;
      margin-top: 1rem;
    }
    .result-grid > :first-child {
      grid-column: 1 / -1;
    }
    .status-row,
    .code-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
    }
    .status-row {
      justify-content: flex-start;
      color: var(--p-text-muted-color);
    }
    .notice {
      display: flex;
      gap: 0.5rem;
      margin: 1rem 0 0;
      color: var(--p-text-muted-color);
      font-size: 0.88rem;
      line-height: 1.5;
    }
    .code-toolbar {
      margin-bottom: 0.5rem;
      color: var(--p-text-muted-color);
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    pre {
      overflow: auto;
      max-height: 430px;
      margin: 0;
      padding: 1rem;
      border: 1px solid var(--p-surface-700);
      border-radius: 0.5rem;
      background: var(--p-surface-950);
      color: #c4b5fd;
      font-family: 'SFMono-Regular', Consolas, monospace;
      font-size: 0.9rem;
      line-height: 1.55;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
    @media (max-width: 760px) {
      .page-heading,
      .status-row {
        align-items: flex-start;
        flex-direction: column;
      }
      .result-grid {
        grid-template-columns: 1fr;
      }
      .result-grid > :first-child {
        grid-column: auto;
      }
    }
  `,
})
export class JwtDecoderComponent {
  readonly token = signal('');
  readonly decoded = signal<JwtDecodedToken | null>(null);
  readonly error = signal('');
  readonly copyMessage = signal('');

  getInputValue(event: Event): string {
    return (event.target as HTMLTextAreaElement).value;
  }

  decode(): void {
    this.error.set('');
    this.copyMessage.set('');
    this.decoded.set(null);

    const token = this.token().trim();
    const parts = token.split('.');
    if (parts.length !== 3) {
      this.error.set('A JWT must contain exactly three parts separated by dots.');
      return;
    }

    try {
      const header = this.decodePart(parts[0]);
      const payload = this.decodePart(parts[1]);
      const expiration = payload['exp'];
      const expiresAt =
        typeof expiration === 'number' && Number.isFinite(expiration)
          ? new Date(expiration * 1000)
          : undefined;

      this.decoded.set({
        header,
        payload,
        expiresAt,
        isExpired: expiresAt ? expiresAt.getTime() <= Date.now() : undefined,
      });
    } catch {
      this.error.set('The token contains an invalid Base64URL or a part that is not valid JSON.');
    }
  }

  clear(): void {
    this.token.set('');
    this.decoded.set(null);
    this.error.set('');
    this.copyMessage.set('');
  }

  formatJson(value: JwtPart): string {
    return JSON.stringify(value, null, 2);
  }

  async copyJson(value: JwtPart): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.formatJson(value));
      this.copyMessage.set('Copied to clipboard.');
      window.setTimeout(() => this.copyMessage.set(''), 2200);
    } catch {
      this.copyMessage.set('Clipboard access is unavailable in this browser.');
    }
  }

  private decodePart(value: string): JwtPart {
    const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed: unknown = JSON.parse(json);

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('JWT part must be a JSON object');
    }

    return parsed as JwtPart;
  }
}
