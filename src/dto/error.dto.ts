export class HttpError {
  response: {
    data: {
      error: string;
      error_description: string;
    };
  };
}
