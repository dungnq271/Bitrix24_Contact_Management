import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { catchError, firstValueFrom } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpError } from './dto/error.dto';
import { AxiosError } from 'axios';

@Injectable()
export class TransformInterceptor implements NestInterceptor {
  private readonly logger = new Logger(TransformInterceptor.name, {
    timestamp: true,
  });

  intercept(context: ExecutionContext, next: CallHandler) {
    return next.handle().pipe(
      catchError((error: AxiosError | HttpException) => {
        if (error instanceof AxiosError) {
          const errorDescription = (error as HttpError).response.data
            .error_description;
          this.logger.error(errorDescription);
          throw new HttpException(errorDescription, HttpStatus.BAD_REQUEST);
        } else {
          this.logger.error(error.cause);
          throw error;
        }
      }),
      map((data) => ({
        statusCode: context.switchToHttp().getResponse().statusCode,
        message: data.message,
        data: data,
      })),
    );
  }
}
