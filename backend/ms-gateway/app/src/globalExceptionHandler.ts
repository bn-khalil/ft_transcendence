import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { isAxiosError } from "axios";

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
    catch(exception: any, host: ArgumentsHost) {
        const res = host.switchToHttp().getResponse();
        const req = host.switchToHttp().getRequest();

        if (isAxiosError(exception) && exception.response) {
            return res.status(exception.response.status).json(exception.response.data);
        }

        if (exception instanceof HttpException) {
            const status = exception.getStatus();
            return res.status(status).json({
                statusCode: status,
                message: exception.message,
                errorCode: HttpStatus[status] ?? "ERROR",
                path: req.url,
                timestamp: new Date().toISOString(),
            });
        }

        return res.status(500).json({
            statusCode: 500,
            message: "an unexpected error occurred",
            errorCode: "ERROR",
            path: req.url,
            timestamp: new Date().toISOString(),
        });
    }
}