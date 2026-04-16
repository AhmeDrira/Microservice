export type AuthenticatedUser = {
    keycloakId: string;
    email: string;
    firstName?: string;
    lastName?: string;
    roles: string[];
};
