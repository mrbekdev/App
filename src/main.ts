// main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { IoAdapter } from '@nestjs/platform-socket.io';
import * as socketIo from 'socket.io';
import { DeviceGateway } from './device/device.gateway';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Socket.IO serverni alohida portda ishga tushirish
  const httpServer = app.getHttpServer();
  const wsServer = new socketIo.Server(httpServer, {
    cors: {
      origin: ['https://sudariza.uz', 'http://localhost:3000'],
      credentials: true,
    },
    path: '/socket/',
  });

  app.useWebSocketAdapter(new IoAdapter(app));

  // Gateway-larga WebSocket serverini uzatish
  const deviceGateway = app.get(DeviceGateway);
  deviceGateway.server = wsServer;

  await app.listen(3000, '0.0.0.0');
}
bootstrap();