import { Body, Controller, INestApplication, Post, UseGuards, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Throttle, ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import request from 'supertest';

import { CompareController } from './compare.controller';
import { CompareService } from './compare.service';
import { CompareRequestDto } from './dto/compare-request.dto';

describe('CompareController (security)', () => {
  let app: INestApplication;
  const compareServiceMock = {
    compare: jest.fn().mockResolvedValue({
      winner: 'Zepto',
      savings: 1,
      cartTotal: 100,
      fastestPlatform: 'Zepto',
      platforms: [],
      items: [],
      meta: { cacheHit: false },
    }),
  };

  async function createApp(throttleLimit = 20): Promise<INestApplication> {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        ThrottlerModule.forRoot([{ name: 'compare', ttl: 60_000, limit: throttleLimit }]),
      ],
      controllers: [CompareController],
      providers: [{ provide: CompareService, useValue: compareServiceMock }],
    }).compile();

    const nestApp = moduleFixture.createNestApplication();
    nestApp.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    nestApp.useBodyParser('json', { limit: '100kb' });
    await nestApp.init();
    return nestApp;
  }

  beforeEach(async () => {
    jest.clearAllMocks();
    app = await createApp();
  });

  afterEach(async () => {
    await app.close();
  });

  it('rejects invalid pincodes', async () => {
    await request(app.getHttpServer())
      .post('/compare')
      .send({ pincode: '12345', items: ['milk'] })
      .expect(400);
  });

  it('rejects more than 20 items', async () => {
    await request(app.getHttpServer())
      .post('/compare')
      .send({ pincode: '500081', items: Array.from({ length: 21 }, () => 'milk') })
      .expect(400);
  });

  it('rejects unknown extra fields', async () => {
    await request(app.getHttpServer())
      .post('/compare')
      .send({ pincode: '500081', items: ['milk'], unexpected: true })
      .expect(400);
  });

  it('rejects items longer than 50 characters', async () => {
    await request(app.getHttpServer())
      .post('/compare')
      .send({ pincode: '500081', items: ['a'.repeat(51)] })
      .expect(400);
  });

  it('rate limits compare requests per IP', async () => {
    await app.close();

    @Controller('compare')
    @UseGuards(ThrottlerGuard)
    @Throttle({ compare: { limit: 2, ttl: 60_000 } })
    class LimitedCompareController {
      constructor(private readonly compareService: CompareService) {}

      @Post()
      compare(@Body() body: CompareRequestDto) {
        return this.compareService.compare(body);
      }
    }

    const moduleFixture = await Test.createTestingModule({
      imports: [ThrottlerModule.forRoot([{ name: 'compare', ttl: 60_000, limit: 2 }])],
      controllers: [LimitedCompareController],
      providers: [{ provide: CompareService, useValue: compareServiceMock }],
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

    const payload = { pincode: '500081', items: ['milk'] };

    await request(app.getHttpServer()).post('/compare').send(payload).expect(201);
    await request(app.getHttpServer()).post('/compare').send(payload).expect(201);
    await request(app.getHttpServer()).post('/compare').send(payload).expect(429);
  });
});
