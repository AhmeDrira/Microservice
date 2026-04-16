import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthenticatedUser } from '../auth/types/authenticated-user.type';
import { CreateProfileDto } from './dto/create-profile.dto';
import { User, UserDocument, UserRole } from './schemas/user.schema';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async createProfile(authUser: AuthenticatedUser, dto: CreateProfileDto) {
    const keycloakId = authUser.keycloakId?.trim();
    const email = authUser.email?.toLowerCase().trim();
    const providedFirstName = (dto.firstName ?? authUser.firstName)?.trim();
    const providedLastName = (dto.lastName ?? authUser.lastName)?.trim();

    if (!keycloakId || !email) {
      throw new BadRequestException('Token must include sub and email.');
    }

    const fallbackFirstName = email.split('@')[0]?.trim() || 'User';
    const firstName = providedFirstName || fallbackFirstName;
    const lastName = providedLastName || 'User';

    const existingProfile = await this.userModel
      .findOne({
        $or: [{ keycloakId }, { email }],
      })
      .exec();

    if (existingProfile) {
      const existingKeycloakId = existingProfile.keycloakId?.trim();
      const isSameIdentity = existingKeycloakId === keycloakId;
      const isLegacyEmailMatch =
        !existingKeycloakId && existingProfile.email?.toLowerCase().trim() === email;

      if (isSameIdentity || isLegacyEmailMatch) {
        existingProfile.keycloakId = keycloakId;
        existingProfile.firstName = firstName;
        existingProfile.lastName = lastName;
        existingProfile.email = email;

        if (dto.role) {
          existingProfile.role = dto.role;
        }

        const updatedProfile = await existingProfile.save();
        return this.mapProfile(updatedProfile);
      }

      throw new ConflictException('User profile already exists');
    }

    const createdProfile = await this.userModel.create({
      keycloakId,
      firstName,
      lastName,
      email,
      role: dto.role ?? UserRole.STUDENT,
    });

    return this.mapProfile(createdProfile);
  }

  async getMyProfile(authUser: AuthenticatedUser) {
    const keycloakId = authUser.keycloakId?.trim();
    if (!keycloakId) {
      throw new BadRequestException('Token must include sub');
    }

    const profile = await this.userModel.findOne({ keycloakId }).exec();
    if (!profile) {
      throw new NotFoundException('User profile not found');
    }

    return this.mapProfile(profile);
  }

  async findUsers(role?: string) {
    const normalizedRole = role?.trim().toUpperCase();
    const filter: Partial<{ role: UserRole }> = {};

    if (normalizedRole) {
      const isValidRole = Object.values(UserRole).includes(normalizedRole as UserRole);
      if (!isValidRole) {
        throw new BadRequestException(`Invalid role '${role}'. Allowed: ${Object.values(UserRole).join(', ')}`);
      }
      filter.role = normalizedRole as UserRole;
    }

    const profiles = await this.userModel.find(filter).exec();
    return profiles.map((profile) => this.mapProfile(profile));
  }

  // ✅ NOUVELLE MÉTHODE : Trouver un utilisateur par Keycloak ID
  async findByKeycloakId(keycloakId: string) {
    const trimmedId = keycloakId?.trim();

    if (!trimmedId) {
      throw new BadRequestException('Keycloak ID is required');
    }

    const profile = await this.userModel.findOne({ keycloakId: trimmedId }).exec();

    if (profile) {
      return this.mapProfile(profile);
    }

    // Auto-bootstrap profile from Keycloak when user exists there but has not synced yet.
    const keycloakUser = await this.fetchUserFromKeycloak(trimmedId);
    if (!keycloakUser) {
      throw new NotFoundException(`User with Keycloak ID ${trimmedId} not found`);
    }

    const fallbackFirstName = keycloakUser.email?.split('@')[0]?.trim() || 'User';
    const createdProfile = await this.userModel
      .findOneAndUpdate(
        { keycloakId: trimmedId },
        {
          keycloakId: trimmedId,
          firstName: keycloakUser.firstName || fallbackFirstName,
          lastName: keycloakUser.lastName || 'User',
          email: keycloakUser.email,
          role: UserRole.STUDENT,
        },
        { new: true, upsert: true, setDefaultsOnInsert: true },
      )
      .exec();

    return this.mapProfile(createdProfile);
  }

  private async fetchUserFromKeycloak(
    keycloakId: string,
  ): Promise<{ firstName: string; lastName: string; email: string } | null> {
    const keycloakBaseUrl = (process.env.KEYCLOAK_BASE_URL ?? 'http://localhost:8080').replace(/\/$/, '');
    const keycloakRealm = process.env.KEYCLOAK_REALM ?? 'master';
    const adminRealm = process.env.KEYCLOAK_ADMIN_REALM ?? 'master';
    const adminClientId = process.env.KEYCLOAK_ADMIN_CLIENT_ID ?? 'admin-cli';
    const adminUsername = process.env.KEYCLOAK_ADMIN_USERNAME ?? process.env.KEYCLOAK_ADMIN;
    const adminPassword = process.env.KEYCLOAK_ADMIN_PASSWORD;

    if (!adminUsername || !adminPassword) {
      return null;
    }

    try {
      const tokenForm = new URLSearchParams();
      tokenForm.set('grant_type', 'password');
      tokenForm.set('client_id', adminClientId);
      tokenForm.set('username', adminUsername);
      tokenForm.set('password', adminPassword);

      const tokenResponse = await fetch(
        `${keycloakBaseUrl}/realms/${encodeURIComponent(adminRealm)}/protocol/openid-connect/token`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: tokenForm.toString(),
        },
      );

      if (!tokenResponse.ok) {
        this.logger.warn(`Keycloak token fetch failed with status ${tokenResponse.status}.`);
        return null;
      }

      const tokenPayload = (await tokenResponse.json()) as { access_token?: string };
      const accessToken = tokenPayload.access_token;
      if (!accessToken) {
        this.logger.warn('Keycloak token response does not contain access_token.');
        return null;
      }

      const userResponse = await fetch(
        `${keycloakBaseUrl}/admin/realms/${encodeURIComponent(keycloakRealm)}/users/${encodeURIComponent(keycloakId)}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      if (!userResponse.ok) {
        if (userResponse.status !== 404) {
          this.logger.warn(`Keycloak user lookup failed with status ${userResponse.status} for ${keycloakId}.`);
        }
        return null;
      }

      const keycloakUser = (await userResponse.json()) as {
        email?: string;
        firstName?: string;
        lastName?: string;
        username?: string;
      };

      const normalizedEmail =
        keycloakUser.email?.toLowerCase().trim() ||
        (keycloakUser.username?.includes('@') ? keycloakUser.username.toLowerCase().trim() : '');

      if (!normalizedEmail) {
        this.logger.warn(`Keycloak user ${keycloakId} has no email. Cannot create local profile.`);
        return null;
      }

      return {
        firstName: keycloakUser.firstName?.trim() ?? '',
        lastName: keycloakUser.lastName?.trim() ?? '',
        email: normalizedEmail,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Keycloak fallback failed for ${keycloakId}: ${message}`);
      return null;
    }
  }

  private mapProfile(profile: UserDocument) {
    return {
      id: profile._id.toString(),
      keycloakId: profile.keycloakId,
      firstName: profile.firstName,
      lastName: profile.lastName,
      email: profile.email,
      role: profile.role,
    };
  }
}