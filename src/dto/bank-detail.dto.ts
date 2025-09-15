import { ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class Field {
  ENTITY_ID: number;
  NAME: string;
  RQ_BANK_NAME: string;
  RQ_BANK_ADDR: string;
  RQ_ACC_NUM: string;
}

export class BankDetailDto {
  @ValidateNested()
  @Type(() => Field)
  fields: Field;
}
