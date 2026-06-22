import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';

import { ADMIN_DEBUG_TOKEN_HEADER } from './security.constants';

@Injectable()
export class AdminDebugGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const providedToken = request.headers[ADMIN_DEBUG_TOKEN_HEADER];
    const expectedToken = process.env.ADMIN_DEBUG_TOKEN?.trim();

    if (!expectedToken || typeof providedToken !== 'string' || providedToken !== expectedToken) {
      throw new UnauthorizedException('Invalid or missing admin debug token');
    }

    return true;
  }
}
