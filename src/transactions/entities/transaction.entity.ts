import {
  Table,
  Column,
  DataType,
  Model,
  ForeignKey,
  BelongsTo,
  Default,
  PrimaryKey,
} from 'sequelize-typescript';
import { User } from 'src/users/entities/user.entity';

@Table({ tableName: 'transactions', timestamps: true })
export class Transaction extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column({ type: DataType.UUID })
  declare id: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.UUID, allowNull: false })
  senderId: string;

  @ForeignKey(() => User)
  @Column({ type: DataType.UUID, allowNull: false })
  receiverId: string;

  @Column({ type: DataType.DECIMAL(10, 2), allowNull: false })
  amount: string;

  @Default(DataType.NOW)
  @Column({ type: DataType.DATE })
  transactionDate: Date;

  @BelongsTo(() => User, 'senderId') sender: User;
  @BelongsTo(() => User, 'receiverId') receiver: User;
}
