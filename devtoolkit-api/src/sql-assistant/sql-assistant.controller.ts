import { Body, Controller, Post, UseGuards } from '@nestjs/common';

import { KeycloakAuthGuard } from '../auth/keycloak-auth.guard';
import { AssistSqlDto } from './dto/assist-sql.dto';
import { SqlAssistantService } from './sql-assistant.service';

@Controller('sql-assistant')
@UseGuards(KeycloakAuthGuard)
export class SqlAssistantController {
  constructor(private readonly service: SqlAssistantService) {}

  @Post('assist')
  assist(@Body() dto: AssistSqlDto) {
    return this.service.assist(dto);
  }
}
