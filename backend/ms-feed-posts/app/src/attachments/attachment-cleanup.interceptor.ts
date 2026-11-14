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

        return next.handle().pipe(
            catchError((err) =>
                from(
                    postId
                        ? this.attachmentsService.cleanupOrphanedPost(postId)
                        : Promise.resolve(),
                ).pipe(switchMap(() => throwError(() => err))),
            ),
        );
    }
}
