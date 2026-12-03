import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable, from, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { AttachmentsService } from './attachments.service';

@Injectable()
export class AttachmentCleanupInterceptor implements NestInterceptor {
    constructor(private readonly attachmentsService: AttachmentsService) {}

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const req = context.switchToHttp().getRequest();
        const postId = req.params?.postId;
        const header = req.headers?.['x-user-id'];
        const authorId = Array.isArray(header) ? header[0] : header;

        return next.handle().pipe(
            catchError((err) =>
                from(
                    postId && authorId
                        ? this.attachmentsService.cleanupOrphanedPost(postId, authorId)
                        : Promise.resolve(),
                ).pipe(switchMap(() => throwError(() => err))),
            ),
        );
    }
}
