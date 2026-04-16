import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  // ✅ NOUVEAU : Endpoint pour Eureka Health Check
  @Get('health')
  health() {
    return { 
      status: 'UP', 
      service: 'User Service',
      timestamp: new Date().toISOString()
    };
  }

  // ✅ NOUVEAU : Endpoint pour Eureka Info
  @Get('info')
  info() {
    return {
      name: 'User Service',
      version: '1.0.0',
      description: 'Gestion des profils utilisateurs LearnHub',
      baseUrl: 'http://localhost:3000'
    };
  }
}