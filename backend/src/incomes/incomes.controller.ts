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
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DateRangeQueryDto } from '../common/dto/date-range-query.dto';
import { CurrentMember, Member } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { CreateIncomeDto } from './dto/create-income.dto';
import { UpdateIncomeDto } from './dto/update-income.dto';
import { IncomesService } from './incomes.service';
import { UserRole } from '../users/user-role.enum';

@ApiTags('Ingresos')
@ApiBearerAuth()
@Roles(UserRole.Manager)
@Controller('incomes')
export class IncomesController {
  constructor(private readonly incomesService: IncomesService) {}

  @Get()
  findAll(@CurrentMember() user: Member, @Query() range: DateRangeQueryDto) {
    return this.incomesService.findAll(user, range);
  }

  @Get(':id')
  findOne(@CurrentMember() user: Member, @Param('id', ParseUUIDPipe) id: string) {
    return this.incomesService.findOne(user, id);
  }

  @Post()
  create(@CurrentMember() user: Member, @Body() dto: CreateIncomeDto) {
    return this.incomesService.create(user, dto);
  }

  @Patch(':id')
  update(
    @CurrentMember() user: Member,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateIncomeDto,
  ) {
    return this.incomesService.update(user, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentMember() user: Member, @Param('id', ParseUUIDPipe) id: string) {
    return this.incomesService.remove(user, id);
  }
}
