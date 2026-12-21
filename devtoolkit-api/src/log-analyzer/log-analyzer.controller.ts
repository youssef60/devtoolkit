import { Body, Controller, Post, UseGuards } from '@nestjs/common';

import { KeycloakAuthGuard } from '../auth/keycloak-auth.guard';
import { AnalyzeLogsDto } from './dto/analyze-logs.dto';
import { LogAnalyzerService } from './log-analyzer.service';

@Controller('log-analyzer')
@UseGuards(KeycloakAuthGuard)
export class LogAnalyzerController {
  constructor(private readonly service: LogAnalyzerService) {}

  @Post('analyze')
  analyze(@Body() dto: AnalyzeLogsDto) {
    return this.service.analyze(dto);
  }
}
