import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';

import { AuthModule } from './auth/auth.module';
import { DeliveryModule } from './delivery/delivery.module';
import { envSchema } from './env/env';
import { EnvModule } from './env/env.module';
import { EventsModule } from './events/events.module';
import { HttpModule } from './http/http.module';
import { IntegrationsModule } from './integrations/integrations.module';
import { LoggerModule } from './logger/logger.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      validate: (env) => envSchema.parse(env),
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    EnvModule,
    LoggerModule,
    AuthModule,
    HttpModule,
    NotificationsModule,
    EventsModule,
    DeliveryModule,
    IntegrationsModule,
  ],
})
export class AppModule {}
