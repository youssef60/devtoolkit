import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { Request } from 'express';

import { AuthenticatedUser } from './auth.types';

@Injectable()
export class KeycloakAuthGuard implements CanActivate {
  private readonly issuer =
    process.env.KEYCLOAK_ISSUER ?? 'http://localhost:8082/realms/devtoolkit';

  private readonly audience = process.env.KEYCLOAK_AUDIENCE ?? 'devtoolkit-api';

  private readonly jwks = createRemoteJWKSet(
    new URL(`${this.issuer}/protocol/openid-connect/certs`),
  );

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: AuthenticatedUser }>();
    const authorization = request.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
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
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }
  }
}
