// src/device/device.controller.ts
import { Controller, Post, Body, Get, Param, Put } from '@nestjs/common';
import { DeviceService } from './device.service';

@Controller('api/devices')
export class DeviceController {
  constructor(private deviceService: DeviceService) {}

  @Post('register')
  async register(@Body() body: any) {
    return this.deviceService.register(body);
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    return this.deviceService.findById(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() body: any) {
    return this.deviceService.update(id, body);
  }
}