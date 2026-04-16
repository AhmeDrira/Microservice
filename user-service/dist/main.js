"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const Eureka = __importStar(require("eureka-js-client"));
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const port = Number(process.env.PORT ?? 3000);
    const serviceHost = process.env.SERVICE_HOST ?? 'localhost';
    const serviceIp = process.env.SERVICE_IP ?? serviceHost;
    const eurekaHost = process.env.EUREKA_HOST ?? 'localhost';
    const eurekaPort = Number(process.env.EUREKA_PORT ?? 8761);
    const serviceBaseUrl = process.env.SERVICE_BASE_URL ?? `http://${serviceHost}:${port}`;
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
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
    const registerWithEureka = (attempt = 1) => {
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
//# sourceMappingURL=main.js.map