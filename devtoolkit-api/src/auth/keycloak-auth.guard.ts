import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { Request } from 'express';

import { AuthenticatedUser } from './auth.types';

@Injectable()
export class KeycloakAuthGuard implements CanActivate {
  private readonly logger = new Logger(KeycloakAuthGuard.name);

  private readonly issuer =
    process.env.KEYCLOAK_ISSUER ?? 'http://localhost:8082/realms/devtoolkit';

  private readonly audience = process.env.KEYCLOAK_AUDIENCE ?? 'devtoolkit-api';

  private readonly jwksUrl =
    process.env.KEYCLOAK_JWKS_URL ??
    `${this.issuer}/protocol/openid-connect/certs`;

  private readonly jwks = createRemoteJWKSet(new URL(this.jwksUrl));

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedUser }>();
    const authorization = request.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
      this.logger.warn(
        `Rejected request without Bearer token: ${request.method} ${request.originalUrl}`,
      );
      throw new UnauthorizedException('Bearer token is required');
    }

    const token = authorization.substring('Bearer '.length);

    try {
      const { payload } = await jwtVerify(token, this.jwks, {
        issuer: this.issuer,
        audience: this.audience,
      });

      const realmAccess = payload['realm_access'] as
        { roles?: string[] } | undefined;

      const user: AuthenticatedUser = {
        id: payload.sub ?? '',
        username: payload['preferred_username'] as string | undefined,
        email: payload.email as string | undefined,
        roles: realmAccess?.roles ?? [],
        claims: payload,
      };

      request.user = user;

      return true;
    } catch (error) {
      const details =
        error instanceof Error
          ? `${error.name}${'code' in error ? ` code=${String(error.code)}` : ''}: ${error.message}`
          : String(error);

      this.logger.warn(
        `Rejected invalid access token: ${request.method} ${request.originalUrl}; expectedIssuer=${this.issuer}; expectedAudience=${this.audience}; jwksUrl=${this.jwksUrl}; reason=${details}`,
      );
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
