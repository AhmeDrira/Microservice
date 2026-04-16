import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as Eureka from 'eureka-js-client';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = Number(process.env.PORT ?? 3000);
  const serviceHost = process.env.SERVICE_HOST ?? 'localhost';
  const serviceIp = process.env.SERVICE_IP ?? serviceHost;
  const eurekaHost = process.env.EUREKA_HOST ?? 'localhost';
  const eurekaPort = Number(process.env.EUREKA_PORT ?? 8761);
  const serviceBaseUrl = process.env.SERVICE_BASE_URL ?? `http://${serviceHost}:${port}`;
  
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const corsOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173,http://localhost:8085')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: corsOrigins,
    credentials: true,
  });

  const client = new Eureka.Eureka({
    instance: {
      app: 'USER-SERVICE',
      hostName: serviceHost,
      ipAddr: serviceIp,
      port: {
        '$': port,
        '@enabled': true,
      },
      vipAddress: 'user-service',
      dataCenterInfo: {
        '@class': 'com.netflix.appinfo.InstanceInfo$DefaultDataCenterInfo',
        name: 'MyOwn',
      },
      healthCheckUrl: `${serviceBaseUrl}/health`,
      statusPageUrl: `${serviceBaseUrl}/info`,
    },
    eureka: {
      host: eurekaHost,
      port: eurekaPort,
      servicePath: '/eureka/apps/',
    },
  });

  // Retry registration because Eureka might not be ready when this service starts.
  const registerWithEureka = (attempt = 1): void => {
    client.start((error) => {
      if (error) {
        const retryDelayMs = Math.min(30000, attempt * 3000);
        console.error(`❌ Erreur enregistrement Eureka (tentative ${attempt}). Nouvelle tentative dans ${retryDelayMs}ms:`, error);
        setTimeout(() => registerWithEureka(attempt + 1), retryDelayMs);
        return;
      }

      console.log(`✅ User Service enregistre dans Eureka (http://${eurekaHost}:${eurekaPort})`);
    });
  };

  registerWithEureka();

  await app.listen(port);
  console.log(`🚀 User Service demarre sur http://0.0.0.0:${port}`);
}
void bootstrap();