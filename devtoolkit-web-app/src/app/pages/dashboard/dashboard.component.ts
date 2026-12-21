import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';

import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, CardModule, TagModule],
  template: `
    <main class="dashboard-page">
      <p class="eyebrow">Developer workspace</p>
      <h1>Good to see you, {{ auth.user()?.username ?? 'developer' }}.</h1>
      <p class="subtitle">Pick a tool and get back to building.</p>

      <section class="tool-grid" aria-label="Developer tools">
        <a class="tool-card-link" routerLink="/json-formatter">
          <p-card class="tool-card featured">
            <ng-template #header><div class="tool-icon">&#123; &#125;</div></ng-template>
            <ng-template #title>JSON Formatter</ng-template>
            <ng-template #subtitle>Format, validate and compare JSON.</ng-template>
            <p>Generate TypeScript interfaces and inspect differences locally.</p>
            <ng-template #footer
              ><span class="open-tool">Open formatter <i class="pi pi-arrow-right"></i></span
            ></ng-template>
          </p-card>
        </a>

        <a class="tool-card-link" routerLink="/log-analyzer">
          <p-card class="tool-card featured">
            <ng-template #header
              ><div class="tool-icon"><i class="pi pi-list"></i></div
            ></ng-template>
            <ng-template #title>Log Analyzer</ng-template>
            <ng-template #subtitle>Available now</ng-template>
            <p>Normalize Kibana logs and identify likely root causes.</p>
            <ng-template #footer
              ><span class="open-tool">Analyze logs <i class="pi pi-arrow-right"></i></span
            ></ng-template>
          </p-card>
        </a>

        <a class="tool-card-link" routerLink="/jwt-decoder">
          <p-card class="tool-card featured">
            <ng-template #header
              ><div class="tool-icon"><i class="pi pi-key"></i></div
            ></ng-template>
            <ng-template #title>JWT Decoder</ng-template>
            <ng-template #subtitle>Inspect tokens locally</ng-template>
            <p>Decode JWT headers, claims, and expiration details without sending the token anywhere.</p>
            <ng-template #footer
              ><span class="open-tool">Decode a token <i class="pi pi-arrow-right"></i></span
            ></ng-template>
          </p-card>
        </a>

        <a class="tool-card-link" routerLink="/sql-assistant">
          <p-card class="tool-card featured">
          <ng-template #header
            ><div class="tool-icon"><i class="pi pi-database"></i></div
          ></ng-template>
          <ng-template #title>SQL Assistant</ng-template>
          <ng-template #subtitle>Explain and improve SQL</ng-template>
          <p>Generate suggestions, diagnose PostgreSQL errors, and create TypeORM examples.</p>
          <ng-template #footer
            ><span class="open-tool">Open assistant <i class="pi pi-arrow-right"></i></span
          ></ng-template>
          </p-card>
        </a>
      </section>
    </main>
  `,
  styles: `
    .dashboard-page {
      max-width: 1150px;
      margin: 0 auto;
      padding: 3rem clamp(1rem, 4vw, 4rem);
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
      font-size: clamp(2rem, 4vw, 3.2rem);
      letter-spacing: -0.05em;
    }
    .subtitle {
      margin: 0.65rem 0 2.5rem;
      color: var(--p-text-muted-color);
      font-size: 1.05rem;
    }
    .tool-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
    }
    .tool-card {
      height: 100%;
    }
    .tool-card-link {
      display: block;
      color: inherit;
      text-decoration: none;
      cursor: pointer;
    }
    .tool-card-link:hover .tool-card {
      border-color: var(--p-primary-color);
      box-shadow: 0 0.75rem 1.5rem rgb(0 0 0 / 20%);
      transform: translateY(-2px);
    }
    .open-tool {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      color: var(--p-primary-color);
      font-weight: 600;
    }
    .tool-card p {
      min-height: 3.2rem;
      color: var(--p-text-muted-color);
      line-height: 1.5;
    }
    .featured {
      border: 1px solid var(--p-primary-200);
    }
    .muted-card {
      opacity: 0.72;
    }
    .tool-icon {
      display: grid;
      place-items: center;
      width: 3rem;
      height: 3rem;
      margin: 1.25rem 1.25rem 0;
      border-radius: 0.7rem;
      background: var(--p-primary-100);
      color: var(--p-primary-700);
      font-weight: 800;
    }
    .muted-icon {
      background: var(--p-surface-100);
      color: var(--p-text-muted-color);
    }
  `,
})
export class DashboardComponent {
  protected readonly auth = inject(AuthService);
}
