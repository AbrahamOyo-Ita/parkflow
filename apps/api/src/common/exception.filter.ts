import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common";
import type { Request, Response } from "express";

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly log = new Logger("Api");

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request & { requestId?: string }>();
    const requestId = req.requestId ?? "unknown";
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = "INTERNAL_ERROR";
    let message = "An unexpected error occurred.";
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const payload = exception.getResponse();
      if (typeof payload === "object" && payload && "error" in payload) {
        res.status(status).json(payload);
        return;
      }
      message = typeof payload === "string" ? payload : (payload as { message?: string }).message ?? exception.message;
      code = status === 401 ? "UNAUTHENTICATED" : status === 403 ? "FORBIDDEN" : "REQUEST_FAILED";
    } else {
      this.log.error(exception);
    }
    res.status(status).json({ error: { code, message, requestId } });
  }
}
