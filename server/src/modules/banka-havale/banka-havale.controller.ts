import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Param, 
  Query, 
  Body,
  UseGuards,
} from '@nestjs/common';
import { BankaHavaleService } from './banka-havale.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateBankaHavaleDto } from './dto/create-banka-havale.dto';
import { UpdateBankaHavaleDto } from './dto/update-banka-havale.dto';
import { FilterBankaHavaleDto } from './dto/filter-banka-havale.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('banka-havale')
export class BankaHavaleController {
  constructor(private readonly bankaHavaleService: BankaHavaleService) {}

  // Özel route'lar önce tanımlanmalı (stats, deleted vb.)
  @Get('stats')
  getStats(
    @Query('bankaHesabiId') bankaHesabiId?: string,
    @Query('baslangicTarihi') baslangicTarihi?: string,
    @Query('bitisTarihi') bitisTarihi?: string,
  ) {
    return this.bankaHavaleService.getStats(bankaHesabiId, baslangicTarihi, bitisTarihi);
  }

  @Get('deleted')
  findDeleted() {
    return this.bankaHavaleService.findDeleted();
  }

  // Genel listele endpoint'i
  @Get()
  findAll(@Query() filterDto: FilterBankaHavaleDto) {
    return this.bankaHavaleService.findAll(filterDto);
  }

  // Parametrik route'lar en sona konmalı
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.bankaHavaleService.findOne(id);
  }

  @Post()
  create(@Body() createDto: CreateBankaHavaleDto, @CurrentUser() user: any) {
    return this.bankaHavaleService.create(createDto, user?.userId);
  }

  @Put(':id')
  update(
    @Param('id') id: string, 
    @Body() updateDto: UpdateBankaHavaleDto, 
    @CurrentUser() user: any
  ) {
    return this.bankaHavaleService.update(id, updateDto, user?.userId);
  }

  @Delete(':id')
  remove(
    @Param('id') id: string, 
    @CurrentUser() user: any,
    @Query('reason') reason?: string,
  ) {
    return this.bankaHavaleService.remove(id, user?.userId, reason);
  }
}

