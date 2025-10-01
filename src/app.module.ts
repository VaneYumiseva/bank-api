// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { envs } from './config/envs';

import { UsersModule } from './users/user.module';
import { TransactionsModule } from './transactions/transactions.module';

import { User } from './users/entities/user.entity';
import { Transaction } from './transactions/entities/transaction.entity';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    SequelizeModule.forRoot({
      dialect: 'postgres',
      host: envs.DATABASE_HOST,
      port: envs.DATABASE_PORT,
      username: envs.DATABASE_USERNAME,
      password: envs.DATABASE_PASSWORD,
      database: envs.DATABASE_NAME,
      autoLoadModels: true,
      synchronize: true,
      logging: false,
      models: [User, Transaction],
      // ⬇⬇ Clave: si tu DB exige SSL, actívalo aquí
      dialectOptions: envs.DB_SSL
        ? {
            ssl: {
              require: true,
              rejectUnauthorized: false, // útil para certs administrados
            },
          }
        : undefined,
    }),
    UsersModule,
    TransactionsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
