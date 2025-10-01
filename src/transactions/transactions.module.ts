import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';
import { TransactionsController } from './transactions.controller';
import { TransactionsService } from './transaction.service';
import { Transaction } from './entities/transaction.entity';
import { User } from 'src/users/entities/user.entity';
import { MailerService } from 'src/utils/mailer.service';
import { UserRoleGuard } from 'src/auth/guards/user-role.guard';

@Module({
  imports: [SequelizeModule.forFeature([Transaction, User])],
  controllers: [TransactionsController],
  providers: [TransactionsService, MailerService, UserRoleGuard],
})
export class TransactionsModule {}
