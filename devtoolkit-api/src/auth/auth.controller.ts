import { Controller, Get, UseGuards } from '@nestjs/common';

import { CurrentUser } from './current-user.decorator';
import { KeycloakAuthGuard } from './keycloak-auth.guard';
import { Roles } from './roles.decorator';
import { RolesGuard } from './roles.guard';
import { AuthenticatedUser } from './auth.types';

@Controller('auth')
export class AuthController {
  @Get('me')
  @UseGuards(KeycloakAuthGuard)
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      roles: user.roles,
    };
  }

  @Get('admin')
  @UseGuards(KeycloakAuthGuard, RolesGuard)
  @Roles('ADMIN')
  getAdminData(@CurrentUser() user: AuthenticatedUser) {
    return {
      message: 'You can access the admin endpoint.',
      userId: user.id,
    };
  }
}
