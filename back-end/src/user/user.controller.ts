// src/user/user.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, Request, ForbiddenException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  async register(@Body() createUserDto: CreateUserDto) {
    console.log('📝 Register request:', createUserDto.email);
    return this.userService.create(createUserDto);
  }

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    console.log(`📡 GET /users/${id}`);
    return this.userService.findOne(id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number, 
    @Body() updateUserDto: UpdateUserDto,
    @Request() req
  ) {
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    console.log(`📡 PATCH /users/${id}`);
    console.log(`📦 Body reçu:`, updateUserDto);
    console.log(`👤 req.user complet:`, JSON.stringify(req.user, null, 2));
    
    // ✅ Récupérer l'ID du token de manière flexible
    const tokenUserId = req.user?.sub || req.user?.userId || req.user?.id;
    
    console.log(`👤 ID extrait du token: ${tokenUserId}`);
    console.log(`👤 ID de l'URL: ${id}`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
    
    // ✅ Vérification assouplie
    if (tokenUserId && tokenUserId !== id) {
      console.error(`❌ REFUSÉ: tokenUserId=${tokenUserId} ≠ urlId=${id}`);
      throw new ForbiddenException('Vous ne pouvez modifier que votre propre profil');
    }
    
    const result = await this.userService.update(id, updateUserDto);
    console.log(`✅ Mise à jour réussie pour l'utilisateur ${id}`);
    return result;
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number, @Request() req) {
    console.log(`📡 DELETE /users/${id}`);
    const tokenUserId = req.user?.sub || req.user?.userId || req.user?.id;
    
    if (tokenUserId && tokenUserId !== id) {
      throw new ForbiddenException('Vous ne pouvez supprimer que votre propre profil');
    }
    return this.userService.remove(id);
  }
}