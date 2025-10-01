import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { TransactionsService } from './transaction.service';
import { Auth } from 'src/users/decorators/auth.decorator';
import { GetUser } from 'src/users/decorators/get-user.decorator';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Controller('transactions')
@Auth()
export class TransactionsController {
  constructor(private readonly txs: TransactionsService) {}

  @Post()
  transfer(@GetUser('id') senderId: string, @Body() dto: CreateTransactionDto) {
    return this.txs.transfer(senderId, dto);
  }

  @Get()
  history(@GetUser('id') userId: string) {
    return this.txs.history(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.txs.findOne(id);
  }
}
