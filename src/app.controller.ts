import { Controller, Get } from '@nestjs/common';
import { envs } from './config/envs';

@Controller()
export class AppController {
  @Get('health')
  health() {
    return { ok: true, port: envs.PORT };
  }
}
