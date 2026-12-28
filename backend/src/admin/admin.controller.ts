import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../users/user-role.enum';
import { AdminService } from './admin.service';
import { CreateCompanyDto, UpdateCompanyDto } from './dto/company.dto';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';

@ApiTags('Administración')
@ApiBearerAuth()
@Roles(UserRole.SuperAdmin)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('companies')
  listCompanies() {
    return this.adminService.listCompanies();
  }

  @Post('companies')
  createCompany(@Body() dto: CreateCompanyDto) {
    return this.adminService.createCompany(dto);
  }

  @Patch('companies/:id')
  updateCompany(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateCompanyDto) {
    return this.adminService.updateCompany(id, dto);
  }

  @Get('companies/:id/users')
  listUsers(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.listUsers(id);
  }

  @Post('companies/:id/users')
  createUser(@Param('id', ParseUUIDPipe) id: string, @Body() dto: CreateUserDto) {
    return this.adminService.createUser(id, dto);
  }

  @Patch('users/:id')
  updateUser(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateUserDto) {
    return this.adminService.updateUser(id, dto);
  }
}
