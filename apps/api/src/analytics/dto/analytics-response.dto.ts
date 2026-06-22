import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import type { AnalyticsOverview, RecentSearch } from '@savekart/shared';

export class TopProductStatDto {
  @ApiProperty({ example: 'milk' })
  name!: string;

  @ApiProperty({ example: 48 })
  count!: number;
}

export class WinnerPlatformStatDto {
  @ApiProperty({ example: 52 })
  wins!: number;

  @ApiProperty({ example: 42 })
  percentage!: number;
}

export class AnalyticsOverviewDto implements AnalyticsOverview {
  @ApiProperty({ example: 124 })
  totalSearches!: number;

  @ApiProperty({ type: [TopProductStatDto] })
  topProducts!: TopProductStatDto[];

  @ApiProperty({
    example: {
      Zepto: { wins: 52, percentage: 42 },
      Instamart: { wins: 38, percentage: 31 },
      Blinkit: { wins: 34, percentage: 27 },
    },
  })
  winnerStats!: Record<string, WinnerPlatformStatDto>;

  @ApiProperty({ example: 12 })
  averageSavings!: number;

  @ApiPropertyOptional({ example: '500081', nullable: true })
  mostPopularPincode!: string | null;

  @ApiPropertyOptional({ example: '2026-06-22T12:00:00.000Z', nullable: true })
  lastSearchAt!: string | null;
}

export class RecentSearchDto implements RecentSearch {
  @ApiProperty({ example: 'clxyz123' })
  id!: string;

  @ApiProperty({ example: ['milk', 'bread', 'eggs'] })
  items!: string[];

  @ApiProperty({ example: 'Zepto' })
  winner!: string;

  @ApiProperty({ example: 8 })
  savings!: number;

  @ApiProperty({ example: '2026-06-22T12:00:00.000Z' })
  createdAt!: string;
}
