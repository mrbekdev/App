import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DeviceModule } from './device/device.module';
import { DeviceController } from './device/device.controller';
import { DeviceGateway } from './device/device.gateway';
import { DeviceService } from './device/device.service';
import { PrismaService } from './prisma/prisma.service';

@Module({
  imports: [DeviceModule],
  controllers: [AppController,DeviceController],
  providers: [AppService,DeviceGateway,DeviceService,PrismaService],
})
export class AppModule {}
