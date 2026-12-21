import { Component, inject } from '@angular/core';

import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  template: `
    <main class="page">
      <h1>Admin</h1>

      @if (auth.hasRole('ADMIN')) {
        <section class="card success">
          <h2>Admin area</h2>
          <p>You have the <code>ADMIN</code> role and can view this page.</p>
          <p>Server-side authorization must still protect every admin API endpoint.</p>
        </section>
      } @else {
        <section class="card error">
          <h2>Access denied</h2>
          <p>
            Your account is authenticated but does not have the
            <code>ADMIN</code> role.
          </p>
        </section>
      }
    </main>
  `,
  styles: `
    .page {
      max-width: 960px;
      margin: 2rem auto;
      padding: 0 1rem;
    }

    .card {
      padding: 1.5rem;
      border: 1px solid;
      border-radius: 0.75rem;
    }

    .success {
      border-color: #86efac;
      background: #f0fdf4;
    }

    .error {
      border-color: #fca5a5;
      background: #fef2f2;
    }
  `,
})
export class AdminComponent {
  protected readonly auth = inject(AuthService);
}
