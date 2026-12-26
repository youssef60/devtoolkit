import { inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import Keycloak from 'keycloak-js';

import { getAppConfig } from '../app-config';

export interface AuthUser {
  id: string;
  username?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  roles: string[];
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly config = getAppConfig();

  private readonly keycloak = new Keycloak({
    url: this.config.keycloakUrl,
    realm: this.config.keycloakRealm,
    clientId: this.config.keycloakClientId,
  });

  readonly isAuthenticated = signal(false);
  readonly user = signal<AuthUser | null>(null);

  async init(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const authenticated = await this.keycloak.init({
      onLoad: 'check-sso',
      pkceMethod: 'S256',
      checkLoginIframe: false,
      redirectUri: window.location.origin,
    });

    this.isAuthenticated.set(authenticated);

    if (authenticated) {
      await this.loadUser();
    }
  }

  async login(): Promise<void> {
    await this.keycloak.login({
      redirectUri: window.location.origin,
    });
  }

  async logout(): Promise<void> {
    await this.keycloak.logout({
      redirectUri: window.location.origin,
    });

    this.isAuthenticated.set(false);
    this.user.set(null);
  }

  async getToken(): Promise<string | undefined> {
    if (!this.keycloak.authenticated) {
      return undefined;
    }

    // Refresh the token if it expires within 30 seconds.
    await this.keycloak.updateToken(30);

    return this.keycloak.token;
  }

  hasRole(role: string): boolean {
    return this.user()?.roles.includes(role) ?? false;
  }

  private async loadUser(): Promise<void> {
    const profile = await this.keycloak.loadUserProfile();
    const token = this.keycloak.tokenParsed;

    this.user.set({
      id: token?.['sub'] ?? '',
      username: profile.username,
      email: profile.email,
      firstName: profile.firstName,
      lastName: profile.lastName,
      roles: token?.['realm_access']?.['roles'] ?? [],
    });
  }
}
