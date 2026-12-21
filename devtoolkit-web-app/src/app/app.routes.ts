import { Routes } from '@angular/router';

import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component').then((module) => module.DashboardComponent),
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/admin/admin.component').then((module) => module.AdminComponent),
  },
  {
    path: 'json-formatter',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/json-formatter/json-formatter.component').then(
        (module) => module.JsonFormatterComponent,
      ),
  },
  {
    path: 'log-analyzer',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/log-analyzer/log-analyzer.component').then(
        (module) => module.LogAnalyzerComponent,
      ),
  },
  {
    path: 'jwt-decoder',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/jwt-decoder/jwt-decoder.component').then(
        (module) => module.JwtDecoderComponent,
      ),
  },
  {
    path: 'sql-assistant',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/sql-assistant/sql-assistant.component').then(
        (module) => module.SqlAssistantComponent,
      ),
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'dashboard',
  },
];
