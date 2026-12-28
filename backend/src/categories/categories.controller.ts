import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentMember, Member } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { UserRole } from '../users/user-role.enum';

@ApiTags('Categorías')
@ApiBearerAuth()
@Roles(UserRole.Manager)
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  /** El registrador también las necesita para elegir la categoría de su gasto. */
  @Get()
  @Roles(UserRole.Manager, UserRole.Employee)
  findAll(@CurrentMember() user: Member) {
    return this.categoriesService.findAll(user.companyId);
  }

  @Post()
  create(@CurrentMember() user: Member, @Body() dto: CreateCategoryDto) {
    return this.categoriesService.create(user.companyId, dto);
  }

  @Patch(':id')
  update(
    @CurrentMember() user: Member,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCategoryDto,
  ) {
    return this.categoriesService.update(user.companyId, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentMember() user: Member, @Param('id', ParseUUIDPipe) id: string) {
    return this.categoriesService.remove(user.companyId, id);
  }
}
