import {
  Controller,
  UseInterceptors,
  Get,
  Body,
  Post,
  Put,
  Delete,
  Param,
} from '@nestjs/common';
import { AppService } from './app.service';
import { InfoDataConverterPipe } from './pipe/info-converter.pipe';
import { BankDataConverterPipe } from './pipe/bank-converter.pipe';
import { CustomValidationPipe } from './pipe/validation.pipe';
import { ContactInfoDto } from './dto/contact-info.dto';
import { TransformInterceptor } from './transform.interceptor';
import { BankDetailDto } from './dto/bank-detail.dto';

@UseInterceptors(TransformInterceptor)
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('contacts')
  async getContacts() {
    const data = await this.appService.getContacts();
    return data;
  }

  @Post('contacts')
  async addContact(
    @Body(new InfoDataConverterPipe(), new CustomValidationPipe())
    requestData: ContactInfoDto,
  ) {
    let response = this.appService.addContact(requestData);
    return response;
  }

  @Post('contacts/bank')
  async addBankToContact(
    @Body(new BankDataConverterPipe(), new CustomValidationPipe())
    requestData: BankDetailDto,
  ) {
    const response = await this.appService.addBankDetail(requestData);
    return response;
  }

  @Delete('contacts/:id')
  async deleteContact(@Param() params: any) {
    let response = await this.appService.deleteContact(params.id);
    return response;
  }
}
