import { Strategy } from 'passport-jwt';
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
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    constructor();
    validate(payload: KeycloakJwtPayload): AuthenticatedUser;
}
export {};
