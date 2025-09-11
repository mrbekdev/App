import { Module } from '@nestjs/common';
import { DeviceService } from './device.service';
import { DeviceController } from './device.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { DeviceGateway } from './device.gateway';

@Module({
  controllers: [DeviceController],
  providers: [DeviceService,PrismaService,DeviceGateway],
})
export class DeviceModule {}
