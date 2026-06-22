import { BadRequestException, Controller, Get, INestApplication, UseGuards, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Throttle, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';

import { CacheService } from '../cache/cache.service';
import { ProviderDiagnosticsService } from '../platforms/provider-diagnostics.service';
import { AdminDebugGuard } from '../security/admin-debug.guard';
import { DebugController } from './debug.controller';
import { QuickCommerceDebugService } from './quickcommerce-debug.service';

describe('DebugController', () => {
  let app: INestApplication;

  const providerDiagnosticsServiceMock = {
    getDiagnostics: jest.fn(),
  };

  const quickCommerceDebugServiceMock = {
    search: jest.fn(),
    match: jest.fn(),
  };

  const cacheServiceMock = {
    getStats: jest.fn(),
    clearCompareCache: jest.fn(),
  };

  beforeEach(async () => {
    process.env.ADMIN_DEBUG_TOKEN = 'test-admin-token';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ name: 'debug', ttl: 60_000, limit: 10 }])],
      controllers: [DebugController],
      providers: [
        AdminDebugGuard,
        {
          provide: ProviderDiagnosticsService,
          useValue: providerDiagnosticsServiceMock,
        },
        {
          provide: QuickCommerceDebugService,
          useValue: quickCommerceDebugServiceMock,
        },
        {
          provide: CacheService,
          useValue: cacheServiceMock,
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
    jest.clearAllMocks();
  });

  afterEach(async () => {
    delete process.env.ADMIN_DEBUG_TOKEN;
    await app.close();
  });

  it('requires the admin debug token', async () => {
    await request(app.getHttpServer()).get('/debug/provider').expect(401);
  });

  it('returns provider diagnostics when the admin debug token is valid', async () => {
    providerDiagnosticsServiceMock.getDiagnostics.mockReturnValue({
      useThirdPartyProvider: true,
      quickCommerceApiKeyPresent: true,
    });

    await request(app.getHttpServer())
      .get('/debug/provider')
      .set('x-admin-token', 'test-admin-token')
      .expect(200)
      .expect({
        useThirdPartyProvider: true,
        quickCommerceApiKeyPresent: true,
      });
  });

  it('returns quickcommerce search summary from GET /debug/quickcommerce/search', async () => {
    quickCommerceDebugServiceMock.search.mockResolvedValue({
      request: { query: 'milk', pincode: '500081' },
      status: 200,
    });

    await request(app.getHttpServer())
      .get('/debug/quickcommerce/search')
      .query({ q: 'milk', pincode: '500081' })
      .set('x-admin-token', 'test-admin-token')
      .expect(200)
      .expect({ request: { query: 'milk', pincode: '500081' }, status: 200 });

    expect(quickCommerceDebugServiceMock.search).toHaveBeenCalledWith('milk', '500081');
  });

  it('returns sanitized quickcommerce search errors instead of generic 500', async () => {
    quickCommerceDebugServiceMock.search.mockResolvedValue({
      ok: false,
      provider: 'QuickCommerce',
      status: 502,
      message: 'fetch failed',
      url: 'https://api.quickcommerceapi.com/v1/groupsearch?q=milk&pincode=500081',
      apiKeyPresent: false,
    });

    await request(app.getHttpServer())
      .get('/debug/quickcommerce/search')
      .query({ q: 'milk', pincode: '500081' })
      .set('x-admin-token', 'test-admin-token')
      .expect(502)
      .expect({
        ok: false,
        provider: 'QuickCommerce',
        status: 502,
        message: 'fetch failed',
        url: 'https://api.quickcommerceapi.com/v1/groupsearch?q=milk&pincode=500081',
        apiKeyPresent: false,
      });
  });

  it('returns quickcommerce match summary from GET /debug/quickcommerce/match', async () => {
    quickCommerceDebugServiceMock.match.mockResolvedValue({
      requestedItem: 'milk',
      slug: 'milk',
    });

    await request(app.getHttpServer())
      .get('/debug/quickcommerce/match')
      .query({ q: 'milk', pincode: '500081' })
      .set('x-admin-token', 'test-admin-token')
      .expect(200)
      .expect({ requestedItem: 'milk', slug: 'milk' });
  });

  it('returns cache stats from GET /debug/cache/stats', async () => {
    cacheServiceMock.getStats.mockReturnValue({
      cacheHits: 52,
      cacheMisses: 12,
      providerRequests: 64,
      hitRate: 81.25,
    });

    await request(app.getHttpServer())
      .get('/debug/cache/stats')
      .set('x-admin-token', 'test-admin-token')
      .expect(200)
      .expect({
        cacheHits: 52,
        cacheMisses: 12,
        providerRequests: 64,
        hitRate: 81.25,
      });
  });

  it('rate limits debug requests per IP', async () => {
    cacheServiceMock.getStats.mockReturnValue({
      cacheHits: 0,
      cacheMisses: 0,
      providerRequests: 0,
      hitRate: 0,
    });

    await app.close();

    @Controller('debug')
    @UseGuards(AdminDebugGuard, ThrottlerGuard)
    @Throttle({ debug: { limit: 2, ttl: 60_000 } })
    class LimitedDebugController {
      constructor(private readonly cacheService: CacheService) {}

      @Get('cache/stats')
      getCacheStats() {
        return this.cacheService.getStats();
      }
    }

    const limitedModule = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ name: 'debug', ttl: 60_000, limit: 2 }])],
      controllers: [LimitedDebugController],
      providers: [
        AdminDebugGuard,
        { provide: CacheService, useValue: cacheServiceMock },
      ],
    }).compile();

    app = limitedModule.createNestApplication();
    await app.init();

    await request(app.getHttpServer())
      .get('/debug/cache/stats')
      .set('x-admin-token', 'test-admin-token')
      .expect(200);
    await request(app.getHttpServer())
      .get('/debug/cache/stats')
      .set('x-admin-token', 'test-admin-token')
      .expect(200);
    await request(app.getHttpServer())
      .get('/debug/cache/stats')
      .set('x-admin-token', 'test-admin-token')
      .expect(429);
  });
});

describe('QuickCommerceDebugService', () => {
  it('requires q and pincode query params', async () => {
    const service = new QuickCommerceDebugService();

    await expect(service.search('', '500081')).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.search('milk', '')).rejects.toBeInstanceOf(BadRequestException);
  });
});
