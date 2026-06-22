import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';

import { CompareService } from './compare.service';
import { CompareRequestDto } from './dto/compare-request.dto';
import { CompareResponseDto } from './dto/compare-response.dto';

@Controller('compare')
@UseGuards(ThrottlerGuard)
@Throttle({ compare: { limit: 20, ttl: 60_000 } })
export class CompareController {
  constructor(private readonly compareService: CompareService) {}

  @Post()
  async compare(@Body() body: CompareRequestDto): Promise<CompareResponseDto> {
    return this.compareService.compare(body);
  }
}
