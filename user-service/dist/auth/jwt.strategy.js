"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtStrategy = void 0;
const common_1 = require("@nestjs/common");
const passport_1 = require("@nestjs/passport");
const passport_jwt_1 = require("passport-jwt");
const jwks_rsa_1 = require("jwks-rsa");
let JwtStrategy = class JwtStrategy extends (0, passport_1.PassportStrategy)(passport_jwt_1.Strategy) {
    constructor() {
        const keycloakBaseUrl = process.env.KEYCLOAK_BASE_URL ?? 'http://localhost:8080';
        const keycloakRealm = process.env.KEYCLOAK_REALM ?? 'master';
        const issuer = process.env.KEYCLOAK_ISSUER ??
            `${keycloakBaseUrl}/realms/${keycloakRealm}`;
        const jwksUri = process.env.KEYCLOAK_JWKS_URI ??
            `${issuer}/protocol/openid-connect/certs`;
        const audience = process.env.KEYCLOAK_AUDIENCE;
        const options = {
            jwtFromRequest: passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            algorithms: ['RS256'],
            issuer,
            secretOrKeyProvider: (0, jwks_rsa_1.passportJwtSecret)({
                cache: true,
                cacheMaxEntries: 5,
                rateLimit: true,
                jwksRequestsPerMinute: 10,
                jwksUri,
            }),
            ...(audience ? { audience } : {}),
        };
        super(options);
    }
    validate(payload) {
        if (!payload.sub || !payload.email) {
            throw new common_1.UnauthorizedException('Invalid token payload');
        }
        return {
            keycloakId: payload.sub,
            email: payload.email.toLowerCase(),
            firstName: payload.given_name,
            lastName: payload.family_name,
            roles: payload.realm_access?.roles ?? [],
        };
    }
};
exports.JwtStrategy = JwtStrategy;
exports.JwtStrategy = JwtStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], JwtStrategy);
//# sourceMappingURL=jwt.strategy.js.map