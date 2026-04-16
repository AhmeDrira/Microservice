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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("./schemas/user.schema");
let UsersService = class UsersService {
    userModel;
    constructor(userModel) {
        this.userModel = userModel;
    }
    async createProfile(authUser, dto) {
        const keycloakId = authUser.keycloakId?.trim();
        const email = authUser.email?.toLowerCase().trim();
        const providedFirstName = (dto.firstName ?? authUser.firstName)?.trim();
        const providedLastName = (dto.lastName ?? authUser.lastName)?.trim();
        if (!keycloakId || !email) {
            throw new common_1.BadRequestException('Token must include sub and email.');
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
            const isLegacyEmailMatch = !existingKeycloakId && existingProfile.email?.toLowerCase().trim() === email;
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
            throw new common_1.ConflictException('User profile already exists');
        }
        const createdProfile = await this.userModel.create({
            keycloakId,
            firstName,
            lastName,
            email,
            role: dto.role ?? user_schema_1.UserRole.STUDENT,
        });
        return this.mapProfile(createdProfile);
    }
    async getMyProfile(authUser) {
        const keycloakId = authUser.keycloakId?.trim();
        if (!keycloakId) {
            throw new common_1.BadRequestException('Token must include sub');
        }
        const profile = await this.userModel.findOne({ keycloakId }).exec();
        if (!profile) {
            throw new common_1.NotFoundException('User profile not found');
        }
        return this.mapProfile(profile);
    }
    async findUsers(role) {
        const normalizedRole = role?.trim().toUpperCase();
        const filter = {};
        if (normalizedRole) {
            const isValidRole = Object.values(user_schema_1.UserRole).includes(normalizedRole);
            if (!isValidRole) {
                throw new common_1.BadRequestException(`Invalid role '${role}'. Allowed: ${Object.values(user_schema_1.UserRole).join(', ')}`);
            }
            filter.role = normalizedRole;
        }
        const profiles = await this.userModel.find(filter).exec();
        return profiles.map((profile) => this.mapProfile(profile));
    }
    async findByKeycloakId(keycloakId) {
        const trimmedId = keycloakId?.trim();
        if (!trimmedId) {
            throw new common_1.BadRequestException('Keycloak ID is required');
        }
        const profile = await this.userModel.findOne({ keycloakId: trimmedId }).exec();
        if (!profile) {
            throw new common_1.NotFoundException(`User with Keycloak ID ${trimmedId} not found`);
        }
        return this.mapProfile(profile);
    }
    mapProfile(profile) {
        return {
            id: profile._id.toString(),
            keycloakId: profile.keycloakId,
            firstName: profile.firstName,
            lastName: profile.lastName,
            email: profile.email,
            role: profile.role,
        };
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], UsersService);
//# sourceMappingURL=users.service.js.map