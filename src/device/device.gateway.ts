import { WebSocketGateway, WebSocketServer, SubscribeMessage, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({ cors: true })
export class DeviceGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;

  // Qurilmalar ro'yxati (socket.id -> deviceId)
  private clients = new Map<string, string>();

  handleConnection(client: Socket) {
    console.log(`🔌 Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.clients.delete(client.id);
    console.log(`🔌 Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('register')
  handleRegister(client: Socket, data: { deviceId: string }) {
    this.clients.set(client.id, data.deviceId);
    console.log(`📱 Qurilma ro'yxatdan o'tdi: ${data.deviceId}`);
    client.emit('registered', { success: true });
  }

  // Serverdan "blokla" degan buyruq jo'natish
  notifyLock(deviceId: string, lock: boolean) {
    for (const [id, idOnDevice] of this.clients.entries()) {
      if (idOnDevice === deviceId) {
        this.server.to(id).emit('lock', { lock });
        return;
      }
    }
  }

  // Serverdan "joylashuv so'rash" degan buyruq jo'natish
  notifyRequestLocation(deviceId: string, request: boolean) {
    for (const [id, idOnDevice] of this.clients.entries()) {
      if (idOnDevice === deviceId) {
        this.server.to(id).emit('request_location', { request_location: request });
        return;
      }
    }
  }
}