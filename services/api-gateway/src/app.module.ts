import { Module } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ConfigModule } from '@nestjs/config';
import { LoggerModule } from 'nestjs-pino';
import { AudioController } from './audio.controller';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot({ pinoHttp: { level: process.env.LOG_LEVEL || 'info', genReqId: () => randomUUID() } }),
  ],
  controllers: [HealthController, AudioController],
})
export class AppModule {}
