import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS
  // In development, allow common Expo and emulator origins
  const isDevelopment = process.env.NODE_ENV !== 'production';
  const allowedOrigins = isDevelopment
    ? [
        'http://localhost:8081',
        'http://localhost:19000',
        'http://localhost:19006',
        'http://10.0.2.2:3000', // Android emulator
        'http://10.0.2.2:8081',
        /\.exp\.direct$/, // Expo tunnel URLs
        /\.exp\.go\.dev$/, // Expo dev URLs
      ]
    : [process.env.FRONTEND_URL].filter(Boolean);

  app.enableCors({
    origin: isDevelopment ? (allowedOrigins.length > 0 ? allowedOrigins : true) : (process.env.FRONTEND_URL || '*'),
    credentials: true,
  });
  
  // Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());
  
  // Enable validation globally
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  
  await app.listen(process.env.PORT || 3000);
}
bootstrap();
