// src/device/device.gateway.ts
import { Injectable, OnModuleInit } from '@nestjs/common';
import { Server, Socket } from 'socket.io';

@Injectable()
export class DeviceGateway implements OnModuleInit {
  server: Server;

  // Qurilmalar ro'yxati (socket.id -> deviceId)
  private clients = new Map<string, string>();

  onModuleInit() {
    if (this.server) {
      this.server.on('connection', (client: Socket) => {
        console.log(`🔌 Client connected: ${client.id}`);

        client.on('register', (data: { deviceId: string }) => {
          this.clients.set(client.id, data.deviceId);
          client.emit('registered', { success: true });
          console.log(`📱 Qurilma ro'yxatdan o'tdi: ${data.deviceId}`);
        });

        client.on('disconnect', () => {
          this.clients.delete(client.id);
          console.log(`🔌 Client disconnected: ${client.id}`);
        });
      });
    }
  }

  notifyLock(deviceId: string, lock: boolean) {
    for (const [id, idOnDevice] of this.clients.entries()) {
      if (idOnDevice === deviceId) {
        this.server.to(id).emit('lock', { lock });
        console.log(`🔒 Lock jo'natildi: ${deviceId} → ${lock}`);
        return;
      }
    }
  }

  notifyRequestLocation(deviceId: string, request: boolean) {
    for (const [id, idOnDevice] of this.clients.entries()) {
      if (idOnDevice === deviceId) {
        this.server.to(id).emit('request_location', { request });
        console.log(`📍 Location so'rovi: ${deviceId} → ${request}`);
        return;
      }
    }
  }
}