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

// device.gateway.ts
@SubscribeMessage('register')
handleRegister(client: Socket, data: { deviceId: string }) {
  this.clients.set(client.id, data.deviceId);
  client.emit('registered', { success: true });
}

notifyLock(deviceId: string, lock: boolean) {
  for (const [id, idOnDevice] of this.clients.entries()) {
    if (idOnDevice === deviceId) {
      this.server.to(id).emit('lock', { lock }); // socketga jo'nat
      return;
    }
  }
}

notifyRequestLocation(deviceId: string, request: boolean) {
  for (const [id, idOnDevice] of this.clients.entries()) {
    if (idOnDevice === deviceId) {
      this.server.to(id).emit('request_location', { request }); // socketga jo'nat
      return;
    }
  }
}
}