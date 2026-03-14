import { Module } from '@nestjs/common';
import { SpatialGateway } from './spatial.gateway';

@Module({
  providers: [SpatialGateway],
})
export class SpatialModule {}
