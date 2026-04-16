import type { RequestWithUser } from '../auth/types/request-with-user.type';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UsersService } from './users.service';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getUsers(role?: string): Promise<{
        id: string;
        keycloakId: string;
        firstName: string;
        lastName: string;
        email: string;
        role: import("./schemas/user.schema").UserRole;
    }[]>;
    createProfile(req: RequestWithUser, dto: CreateProfileDto): Promise<{
        id: string;
        keycloakId: string;
        firstName: string;
        lastName: string;
        email: string;
        role: import("./schemas/user.schema").UserRole;
    }>;
    getMe(req: RequestWithUser): Promise<{
        id: string;
        keycloakId: string;
        firstName: string;
        lastName: string;
        email: string;
        role: import("./schemas/user.schema").UserRole;
    }>;
    getUserByKeycloakId(keycloakId: string): Promise<{
        id: string;
        keycloakId: string;
        firstName: string;
        lastName: string;
        email: string;
        role: import("./schemas/user.schema").UserRole;
    }>;
}
