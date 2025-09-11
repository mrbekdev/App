// src/device/device.service.ts
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Device } from '@prisma/client';
import { DeviceGateway } from './device.gateway';


@Injectable()
export class DeviceService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => DeviceGateway))
    private deviceGateway: DeviceGateway,
  ) {}

  async register(data: any): Promise<Device> {
    return this.prisma.device.upsert({
      where: { deviceId: data.deviceId },
      update: data,
      create: {
        deviceId: data.deviceId,
        model: data.model || null,
        os: data.os || null,
        brand: data.brand || null,
        location: data.location || null,
        lock: data.lock || false,
        requestLocation: data.request_location || false,
      },
    });
  }

  async findAll(): Promise<Device[]> {
    return this.prisma.device.findMany();
  }

  async findById(deviceId: string): Promise<Device | null> {
    return this.prisma.device.findUnique({
      where: { deviceId },
    });
  }

async update(deviceId: string, data: any): Promise<Device> {
    const updated = await this.prisma.device.update({
      where: { deviceId },
      data,
    });

    // Agar `lock` o'zgargan bo'lsa, qurilmaga xabar jo'natamiz
    if ('lock' in data) {
      this.deviceGateway.notifyLock(deviceId, data.lock);
    }

    if ('request_location' in data) {
      this.deviceGateway.notifyRequestLocation(deviceId, data.request_location);
    }

    return updated;
  }
}