import { ExecutionContext, UnauthorizedException } from '@nestjs/common';

import { AdminDebugGuard } from './admin-debug.guard';

describe('AdminDebugGuard', () => {
  const guard = new AdminDebugGuard();

  beforeEach(() => {
    process.env.ADMIN_DEBUG_TOKEN = 'expected-token';
  });

  afterEach(() => {
    delete process.env.ADMIN_DEBUG_TOKEN;
  });

  function createContext(headers: Record<string, string>): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({ headers }),
      }),
    } as ExecutionContext;
  }

  it('allows requests with a valid admin debug token', () => {
    expect(
      guard.canActivate(createContext({ 'x-admin-token': 'expected-token' })),
    ).toBe(true);
  });

  it('rejects requests with a missing token', () => {
    expect(() => guard.canActivate(createContext({}))).toThrow(UnauthorizedException);
  });

  it('rejects requests with an invalid token', () => {
    expect(() =>
      guard.canActivate(createContext({ 'x-admin-token': 'wrong-token' })),
    ).toThrow(UnauthorizedException);
  });
});
