import { PipeTransform, Injectable, ArgumentMetadata } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class BankDataConverterPipe implements PipeTransform<any> {
  async transform(value: any, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }

    const resultObject = {
      fields: {
        ENTITY_ID: value['contact-id'],
        NAME: value['bank-name'],
        RQ_BANK_NAME: value['bank-name'],
        RQ_BANK_ADDR: value['bank-address'],
        RQ_ACC_NUM: value['account-number'],
      },
    };

    const result = plainToInstance(metatype, resultObject);

    return result;
  }

  private toValidate(metatype: Function): boolean {
    const types: Function[] = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }
}
