import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { ValidationPipe } from '@nestjs/common';
import { ValidationError } from 'class-validator';

@Injectable()
export class InfoDataConverterPipe implements PipeTransform<any> {
  async transform(value: any, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }

    const resultObject = {
      fields: {
        NAME: value.name['first-name'],
        LAST_NAME: value.name['last-name'],
        EMAIL: [
          {
            VALUE: value.email,
            VALUE_TYPE: 'MAILING',
          },
        ],
        PHONE: [
          {
            VALUE: value.phone,
            VALUE_TYPE: 'HOME',
          },
        ],
        ADDRESS: value.address,
        WEB: value.website,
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

export class InfoDataValidationPipe extends ValidationPipe {
  private readonly logger = new Logger(InfoDataValidationPipe.name, {
    timestamp: true,
  });

  constructor() {
    super({
      exceptionFactory: (errors: ValidationError[]) => {
        let errorMessage = '';

        if (errors[0].children == undefined) {
          throw 'An error happend!';
        }

        // traverse all errors
        // if error does not have constraints
        // get to children of error and repeat

        let error = errors[0].children[0];

        while (error.constraints == undefined && error.children != undefined) {
          error = error.children[0];
        }

        if (error.constraints == undefined) {
          throw 'An error happened!';
        }

        errorMessage = errorMessage.concat(...Object.values(error.constraints));

        this.logger.error(errorMessage);
        throw new BadRequestException(errorMessage);
      },
    });
  }
}
