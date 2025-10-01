import {
  Table,
  Column,
  DataType,
  Model,
  HasMany,
  Default,
  PrimaryKey,
  DefaultScope,
} from 'sequelize-typescript';
import { Transaction } from 'src/transactions/entities/transaction.entity';

@DefaultScope(() => ({
  attributes: { exclude: ['password'] },
}))
@Table({ tableName: 'users', timestamps: true })
export class User extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  declare id: string;

  @Column({ type: DataType.STRING(100), allowNull: false })
  name: string;

  @Column({ type: DataType.STRING(100), allowNull: false, unique: true })
  email: string;

  @Column({ type: DataType.TEXT, allowNull: false })
  password: string;

  @Column({ type: DataType.STRING(20), allowNull: false, unique: true })
  accountNumber: string;

  @Default(0)
  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false })
  balance: string;

  @Default(true)
  @Column({ type: DataType.BOOLEAN })
  isActive: boolean;

  @Default(['user'])
  @Column({ type: DataType.ARRAY(DataType.STRING), allowNull: false })
  roles: string[];

  @HasMany(() => Transaction, 'senderId')
  sentTransactions: Transaction[];

  @HasMany(() => Transaction, 'receiverId')
  receivedTransactions: Transaction[];
}
