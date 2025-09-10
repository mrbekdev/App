import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as os from 'os';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const port = process.env.PORT ?? 3000;

  // 0.0.0.0 orqali barcha interfeyslarni tinglash
  await app.listen(port, '0.0.0.0');

  // IP manzillarni olish
  const networkInterfaces = os.networkInterfaces();
  const addresses: string[] = [];

  for (const iface of Object.values(networkInterfaces)) {
    if (!iface) continue;
    for (const details of iface) {
      if (details.family === 'IPv4' && !details.internal) {
        addresses.push(details.address);
      }
    }
  }

  console.log(`🚀 Server ishga tushdi:`);
  console.log(`   ➡ Local:    http://localhost:${port}`);
  if (addresses.length > 0) {
    addresses.forEach((ip) => {
      console.log(`   ➡ Network:  http://${ip}:${port}`);
    });
  } else {
    console.log('⚠️ Tashqi IP topilmadi.');
  }
}

bootstrap();
