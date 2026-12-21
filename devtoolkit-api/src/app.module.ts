import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { join } from 'node:path';

import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthController } from './auth/auth.controller';
import { RolesGuard } from './auth/roles.guard';
import { HealthController } from './health/health.controller';
import { LogAnalyzerModule } from './log-analyzer/log-analyzer.module';
import { SqlAssistantModule } from './sql-assistant/sql-assistant.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        join(process.cwd(), '.env'),
        join(process.cwd(), 'src', '.env'),
        join(process.cwd(), 'devtoolkit-api', '.env'),
        join(process.cwd(), 'devtoolkit-api', 'src', '.env'),
        join(__dirname, '..', '.env'),
        join(__dirname, '..', 'src', '.env'),
      ],
    }),
    LogAnalyzerModule,
    SqlAssistantModule,
  ],
  controllers: [AppController, HealthController, AuthController],
  providers: [AppService, RolesGuard],
})
export class AppModule {}
