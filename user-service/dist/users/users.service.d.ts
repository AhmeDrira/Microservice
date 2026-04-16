import { Model } from 'mongoose';
import { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UserDocument, UserRole } from './schemas/user.schema';
export declare class UsersService {
    private readonly userModel;
    constructor(userModel: Model<UserDocument>);
    createProfile(authUser: AuthenticatedUser, dto: CreateProfileDto): Promise<{
        id: string;
        keycloakId: string;
        firstName: string;
        lastName: string;
        email: string;
        role: UserRole;
    }>;
    getMyProfile(authUser: AuthenticatedUser): Promise<{
        id: string;
        keycloakId: string;
        firstName: string;
        lastName: string;
        email: string;
        role: UserRole;
    }>;
    findUsers(role?: string): Promise<{
        id: string;
        keycloakId: string;
        firstName: string;
        lastName: string;
        email: string;
        role: UserRole;
    }[]>;
    findByKeycloakId(keycloakId: string): Promise<{
        id: string;
        keycloakId: string;
        firstName: string;
        lastName: string;
        email: string;
        role: UserRole;
    }>;
    private mapProfile;
}
