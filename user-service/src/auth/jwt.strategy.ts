import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy, type StrategyOptions } from 'passport-jwt';
import { passportJwtSecret } from 'jwks-rsa';
import { AuthenticatedUser } from './types/authenticated-user.type';

type KeycloakJwtPayload = {
  sub: string;
  email?: string;
  given_name?: string;
  family_name?: string;
  realm_access?: {
    roles?: string[];
  };
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    const keycloakBaseUrl =
      process.env.KEYCLOAK_BASE_URL ?? 'http://localhost:8080';
    const keycloakRealm = process.env.KEYCLOAK_REALM ?? 'master';
    const issuer =
      process.env.KEYCLOAK_ISSUER ??
      `${keycloakBaseUrl}/realms/${keycloakRealm}`;
    const jwksUri =
      process.env.KEYCLOAK_JWKS_URI ??
      `${issuer}/protocol/openid-connect/certs`;
    const audience = process.env.KEYCLOAK_AUDIENCE;

    const options: StrategyOptions = {
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      algorithms: ['RS256'],
      issuer,
      secretOrKeyProvider: passportJwtSecret({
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

  validate(payload: KeycloakJwtPayload): AuthenticatedUser {
    if (!payload.sub || !payload.email) {
      throw new UnauthorizedException('Invalid token payload');
    }

    return {
      keycloakId: payload.sub,
      email: payload.email.toLowerCase(),
      firstName: payload.given_name,
      lastName: payload.family_name,
      roles: payload.realm_access?.roles ?? [],
    };
  }
}
