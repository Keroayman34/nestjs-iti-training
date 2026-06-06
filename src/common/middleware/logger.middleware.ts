import { Injectable, NestMiddleware } from "@nestjs/common";
import { NextFunction, Request, Response } from "express";

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(request: Request, _response: Response, next: NextFunction) {
    console.log(`[${request.method}] ${request.originalUrl}`);
    console.log(`Time: ${formatDate(new Date())}`);
    next();
  }
}
