import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { SpatialModule } from './spatial/spatial.module';

@Module({
  imports: [SpatialModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
