import { BadRequestException, Logger } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import { ValidationError } from 'class-validator';

export class CustomValidationPipe extends ValidationPipe {
  private readonly logger = new Logger(CustomValidationPipe.name, {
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
