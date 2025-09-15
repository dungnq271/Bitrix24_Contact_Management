import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ContactInfoDto } from './dto/contact-info.dto';
import { BankDetailDto } from './dto/bank-detail.dto';

@Injectable()
export class AppService {
  constructor(private readonly httpService: HttpService) {}

  getContacts = async (): Promise<ContactInfoDto[]> => {
    const { data } = await firstValueFrom(
      this.httpService.post(`${process.env.BITRIX24_WEBHOOK}crm.contact.list`, {
        select: ['ID', 'NAME', 'LAST_NAME', 'EMAIL', 'PHONE'],
      }),
    );
    return data.result;
  };

  addContact = async (infoData: ContactInfoDto) => {
    // Only add contact if email and phone does not exist
    if (await this.isDuplicateEmailContact(infoData)) {
      throw new HttpException(
        'Duplicate contact by email.',
        HttpStatus.BAD_REQUEST,
      );
    }

    if (await this.isDuplicatePhoneContact(infoData)) {
      throw new HttpException(
        'Duplicate contact by phone.',
        HttpStatus.BAD_REQUEST,
      );
    }

    const { data } = await firstValueFrom(
      this.httpService.post(
        `${process.env.BITRIX24_WEBHOOK}crm.contact.add`,
        infoData,
      ),
    );

    return data;
  };

  addBankDetail = async (bankDetailData: BankDetailDto) => {
    const { data } = await firstValueFrom(
      this.httpService.post(
        `${process.env.BITRIX24_WEBHOOK}crm.requisite.bankdetail.add`,
        bankDetailData,
      ),
    );

    return data;
  };

  deleteContact = async (id: number) => {
    const { data } = await firstValueFrom(
      this.httpService.post(
        `${process.env.BITRIX24_WEBHOOK}crm.contact.delete`,
        { id: id },
      ),
    );

    return data;
  };

  /**
   * Get contact with email similar to the current data request
   */
  async isDuplicateEmailContact(infoData: ContactInfoDto) {
    const { data } = await firstValueFrom(
      this.httpService.post(`${process.env.BITRIX24_WEBHOOK}crm.contact.list`, {
        filter: { EMAIL: infoData.fields.EMAIL[0].VALUE },
      }),
    );
    return data.total > 0;
  }

  /**
   * Get contact with phone similar to the current data request
   */
  async isDuplicatePhoneContact(infoData: ContactInfoDto) {
    const { data } = await firstValueFrom(
      this.httpService.post(`${process.env.BITRIX24_WEBHOOK}crm.contact.list`, {
        filter: { PHONE: infoData.fields.PHONE[0].VALUE },
      }),
    );
    return data.total > 0;
  }
}
