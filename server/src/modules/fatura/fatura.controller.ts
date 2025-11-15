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
  Req,
} from '@nestjs/common';
import { FaturaService } from './fatura.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateFaturaDto } from './dto/create-fatura.dto';
import { UpdateFaturaDto } from './dto/update-fatura.dto';
import { QueryFaturaDto } from './dto/query-fatura.dto';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Controller('fatura')
export class FaturaController {
  constructor(private readonly faturaService: FaturaService) {}

  @Get()
  findAll(@Query() query: QueryFaturaDto) {
    return this.faturaService.findAll(
      query.page ? parseInt(query.page) : 1,
      query.limit ? parseInt(query.limit) : 50,
      query.faturaTipi,
      query.search,
      query.cariId,
    );
  }

  // Spesifik route'lar parametreli route'lardan ÖNCE tanımlanmalı
  @Get('deleted')
  findDeleted(@Query() query: QueryFaturaDto) {
    return this.faturaService.findDeleted(
      query.page ? parseInt(query.page) : 1,
      query.limit ? parseInt(query.limit) : 50,
      query.faturaTipi,
      query.search,
    );
  }

  @Get('vade-analiz')
  vadeAnaliz(@Query('cariId') cariId?: string) {
    return this.faturaService.getVadeAnaliz(cariId);
  }

  @Get(':id/malzeme-hazirlama')
  malzemeHazirlamaFisi(@Param('id') id: string) {
    return this.faturaService.getMalzemeHazirlamaFisi(id);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.faturaService.findOne(id);
  }

  @Post()
  create(@Body() createFaturaDto: CreateFaturaDto, @CurrentUser() user: any, @Req() req: any) {
    return this.faturaService.create(createFaturaDto, user?.userId, req.ip, req.headers['user-agent']);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateFaturaDto: UpdateFaturaDto, @CurrentUser() user: any, @Req() req: any) {
    return this.faturaService.update(id, updateFaturaDto, user?.userId, req.ip, req.headers['user-agent']);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: any, @Req() req: any) {
    return this.faturaService.remove(id, user?.userId, req.ip, req.headers['user-agent']);
  }

  @Put(':id/iptal')
  iptalEt(@Param('id') id: string, @CurrentUser() user: any, @Req() req: any) {
    return this.faturaService.iptalEt(id, user?.userId, req.ip, req.headers['user-agent']);
  }

  @Put(':id/durum')
  changeDurum(@Param('id') id: string, @Body('durum') durum: string, @CurrentUser() user: any, @Req() req: any) {
    return this.faturaService.changeDurum(id, durum as any, user?.userId, req.ip, req.headers['user-agent']);
  }

  @Put(':id/restore')
  restore(@Param('id') id: string, @CurrentUser() user: any, @Req() req: any) {
    return this.faturaService.restore(id, user?.userId, req.ip, req.headers['user-agent']);
  }
}

