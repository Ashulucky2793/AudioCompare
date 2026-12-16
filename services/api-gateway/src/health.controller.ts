import { Controller, Get } from '@nestjs/common';
@Controller('api/v1/health')
export class HealthController {
  @Get('live') live() { return { status: 'ok', service: 'audiocompare-api' }; }
  @Get('ready') ready() { return { status: 'ready' }; }
}
