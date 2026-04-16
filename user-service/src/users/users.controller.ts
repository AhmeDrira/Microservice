import { Body, Controller, Get, Post, Req, UseGuards, Param, Query } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { RequestWithUser } from '../auth/types/request-with-user.type';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Endpoint PUBLIC pour OpenFeign (liste/filtre users)
  @Get()
  getUsers(@Query('role') role?: string) {
    return this.usersService.findUsers(role);
  }

  // Endpoints PROTEGES (JWT requis)
  @Post('profile')
  @UseGuards(JwtAuthGuard)
  createProfile(@Req() req: RequestWithUser, @Body() dto: CreateProfileDto) {
    return this.usersService.createProfile(req.user, dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@Req() req: RequestWithUser) {
    return this.usersService.getMyProfile(req.user);
  }

  // Endpoint PUBLIC pour OpenFeign (lookup by keycloakId)
  @Get(':keycloakId')
  getUserByKeycloakId(@Param('keycloakId') keycloakId: string) {
    return this.usersService.findByKeycloakId(keycloakId);
  }
}