import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Sequelize } from 'sequelize-typescript';
import { Transaction } from './entities/transaction.entity';
import { User } from 'src/users/entities/user.entity';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { MailerService } from 'src/utils/mailer.service';

@Injectable()
export class TransactionsService {
  constructor(
    private readonly sequelize: Sequelize,
    @InjectModel(Transaction) private txModel: typeof Transaction,
    @InjectModel(User) private userModel: typeof User,
    private readonly mailer: MailerService,
  ) {}

  async transfer(senderId: string, dto: CreateTransactionDto) {
    if (senderId === dto.receiverId)
      throw new BadRequestException('Cannot transfer to self');
    const t = await this.sequelize.transaction();
    try {
      const sender = await this.userModel.findByPk(senderId, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      const receiver = await this.userModel.findByPk(dto.receiverId, {
        transaction: t,
        lock: t.LOCK.UPDATE,
      });
      if (!sender || !receiver)
        throw new BadRequestException('Users not found');

      const sBal = parseFloat(String(sender.balance));
      if (sBal < dto.amount)
        throw new BadRequestException('Insufficient funds');

      const newSenderBal = (sBal - dto.amount).toFixed(2);
      const newReceiverBal = (
        parseFloat(String(receiver.balance)) + dto.amount
      ).toFixed(2);

      await sender.update({ balance: newSenderBal }, { transaction: t });
      await receiver.update({ balance: newReceiverBal }, { transaction: t });

      const tx = await this.txModel.create(
        {
          senderId,
          receiverId: dto.receiverId,
          amount: dto.amount.toFixed(2),
        } as any,
        { transaction: t },
      );

      await t.commit();

      // notificar (sin bloquear la respuesta)
      void this.mailer.notifyTransfer(
        sender.email,
        receiver.email,
        dto.amount,
        receiver.accountNumber,
      );

      return { message: 'Transfer successful', transaction: tx };
    } catch (e) {
      await t.rollback();
      throw e;
    }
  }

  async history(userId: string) {
    return this.txModel.findAll({
      where: this.sequelize.literal(
        `"senderId" = '${userId}' OR "receiverId" = '${userId}'`,
      ),
      include: [
        { model: User, as: 'sender' },
        { model: User, as: 'receiver' },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  async findOne(id: string) {
    const tx = await this.txModel.findByPk(id, {
      include: [
        { model: User, as: 'sender' },
        { model: User, as: 'receiver' },
      ],
    });
    if (!tx) throw new BadRequestException('Transaction not found');
    return tx;
  }
}
