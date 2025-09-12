// src/device/device.service.ts
import { forwardRef, Inject, Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Device } from '@prisma/client';

@Injectable()
export class DeviceService {
  private readonly logger = new Logger(DeviceService.name);

  constructor(private prisma: PrismaService) {}

  async register(data: any): Promise<Device> {
    try {
      this.logger.log(`📱 Qurilma ro'yxatdan o'tmoqda: ${data.deviceId}`);
      
      const device = await this.prisma.device.upsert({
        where: { deviceId: data.deviceId },
        update: {
          model: data.model || null,
          os: data.os || null,
          brand: data.brand || null,
          location: data.location || null,
          lock: data.lock || false,
          requestLocation: data.requestLocation || false, // Bu yerda to'g'rilandi
          updatedAt: new Date(),
        },
        create: {
          deviceId: data.deviceId,
          model: data.model || null,
          os: data.os || null,
          brand: data.brand || null,
          location: data.location || null,
          lock: data.lock || false,
          requestLocation: data.requestLocation || false, // Bu yerda to'g'rilandi
        },
      });

      this.logger.log(`✅ Qurilma muvaffaqiyatli ro'yxatdan o'tdi: ${device.deviceId}`);
      return device;
    } catch (error) {
      this.logger.error(`❌ Ro'yxatdan o'tishda xato: ${error.message}`);
      throw error;
    }
  }

  async findAll(): Promise<Device[]> {
    try {
      return await this.prisma.device.findMany({
        orderBy: { createdAt: 'desc' }
      });
    } catch (error) {
      this.logger.error(`❌ Qurilmalarni olishda xato: ${error.message}`);
      throw error;
    }
  }

  async findById(deviceId: string): Promise<Device | null> {
    try {
      this.logger.log(`🔍 Qurilma qidirilmoqda: ${deviceId}`);
      
      const device = await this.prisma.device.findUnique({ 
        where: { deviceId } 
      });

      if (!device) {
        this.logger.warn(`⚠️ Qurilma topilmadi: ${deviceId}`);
        return null;
      }

      this.logger.log(`✅ Qurilma topildi: ${deviceId}, lock: ${device.lock}, requestLocation: ${device.requestLocation}`);
      return device;
    } catch (error) {
      this.logger.error(`❌ Qurilmani qidirishda xato: ${error.message}`);
      throw error;
    }
  }

  async update(deviceId: string, data: any): Promise<Device> {
    try {
      this.logger.log(`📝 Qurilma yangilanmoqda: ${deviceId}`, data);

      // Avval qurilma mavjudligini tekshirish
      const existingDevice = await this.findById(deviceId);
      if (!existingDevice) {
        throw new Error(`Qurilma topilmadi: ${deviceId}`);
      }

      const updated = await this.prisma.device.update({
        where: { deviceId },
        data: {
          ...data,
          updatedAt: new Date(),
        },
      });

      this.logger.log(`✅ Qurilma yangilandi: ${deviceId}`);
      return updated;
    } catch (error) {
      this.logger.error(`❌ Qurilmani yangilashda xato: ${error.message}`);
      throw error;
    }
  }

  async setLockStatus(deviceId: string, lock: boolean): Promise<Device> {
    try {
      this.logger.log(`🔒 Lock holati o'zgartirilimoqda: ${deviceId} -> ${lock}`);
      
      return await this.update(deviceId, { lock });
    } catch (error) {
      this.logger.error(`❌ Lock holatini o'zgartirishda xato: ${error.message}`);
      throw error;
    }
  }

  async requestLocation(deviceId: string): Promise<Device> {
    try {
      this.logger.log(`📍 Location so'ralmoqda: ${deviceId}`);
      
      return await this.update(deviceId, { requestLocation: true });
    } catch (error) {
      this.logger.error(`❌ Location so'rashda xato: ${error.message}`);
      throw error;
    }
  }

  async resetLocationRequest(deviceId: string): Promise<Device> {
    try {
      return await this.update(deviceId, { requestLocation: false });
    } catch (error) {
      this.logger.error(`❌ Location requestni reset qilishda xato: ${error.message}`);
      throw error;
    }
  }
}