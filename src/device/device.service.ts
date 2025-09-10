// src/device/device.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Device } from '@prisma/client';


@Injectable()
export class DeviceService {
  constructor(private prisma: PrismaService) {}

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
    return this.prisma.device.update({
      where: { deviceId },
      data,
    });
  }
}