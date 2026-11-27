import { Controller, Get } from '@nestjs/common';
import { Public } from './decorators';
@Controller('health')
export class HealthController {
  @Get() @Public() health() { return { status:'ok', service:'UST by BAH API' }; }
}
