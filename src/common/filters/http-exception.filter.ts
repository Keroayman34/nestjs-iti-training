import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from "@nestjs/common";

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse();

    let errorCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorMessage = "Internal server error";
    let errorStack = "";

    if (exception instanceof HttpException) {
      errorCode = exception.getStatus();
      const responseBody = exception.getResponse();

      if (typeof responseBody === "string") {
        errorMessage = responseBody;
      } else if (responseBody && typeof responseBody === "object") {
        const body = responseBody as Record<string, any>;
        if (Array.isArray(body.message)) {
          errorMessage = body.message.join(", ");
        } else {
          errorMessage = body.message || exception.message;
        }
      } else {
        errorMessage = exception.message;
      }

      errorStack = exception.stack ?? "";
    } else if (exception instanceof Error) {
      errorMessage = exception.message;
      errorStack = exception.stack ?? "";
    }

    response.status(errorCode).json({
      error: errorMessage,
      errorCode,
      timeExecution: formatDate(new Date()),
      errorStack,
    });
  }
}
