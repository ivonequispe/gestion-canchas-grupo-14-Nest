import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { CanchaModule } from './cancha/cancha.module';
import { HorarioModule } from './horario/horario.module';
import { DisponibilidadModule } from './disponibilidad/disponibilidad.module';
import { CorrelationIdInterceptor } from './common/correlation-id.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // Base de datos PROPIA del módulo (gestion_canchas_db)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const databaseUrl = config.get<string>('DATABASE_URL');
        const ssl = config.get<string>('DB_SSL') === 'true';
        return {
          type: 'postgres' as const,
          ...(databaseUrl
            ? { url: databaseUrl }
            : {
                host: config.get<string>('DB_HOST') ?? 'localhost',
                port: Number(config.get<string>('DB_PORT') ?? 5432),
                username: config.get<string>('DB_USERNAME'),
                password: config.get<string>('DB_PASSWORD'),
                database: config.get<string>('DB_DATABASE'),
              }),
          ssl: ssl ? { rejectUnauthorized: false } : false,
          extra: {
            max: Number(config.get<string>('DB_POOL_MAX') ?? 10),
            connectionTimeoutMillis: 10_000,
            idleTimeoutMillis: 10_000,
          },
          autoLoadEntities: true,
          // El esquema oficial vive en db/init/*.sql. Solo activa synchronize en desarrollo.
          synchronize: config.get<string>('DB_SYNCHRONIZE') === 'true',
        };
      },
    }),
    AuthModule,
    CanchaModule,
    HorarioModule,
    DisponibilidadModule,
  ],
  providers: [{ provide: APP_INTERCEPTOR, useClass: CorrelationIdInterceptor }],
})
export class AppModule {}
