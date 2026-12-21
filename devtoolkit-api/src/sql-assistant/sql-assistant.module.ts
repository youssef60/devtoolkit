import { Module } from '@nestjs/common';

import { SqlAssistantController } from './sql-assistant.controller';
import { SqlAssistantService } from './sql-assistant.service';

@Module({
  controllers: [SqlAssistantController],
  providers: [SqlAssistantService],
})
export class SqlAssistantModule {}
