import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dtos';
import { LoginUserDto } from './dto/login-user.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

const generateAccountNumber = () => {
  const rand = (len: number) =>
    Array.from({ length: len }, () => Math.floor(Math.random() * 10)).join('');
  return `2201${rand(4)}${rand(12)}`;
};

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User) private userModel: typeof User,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: CreateUserDto) {
    const exists = await this.userModel.findOne({
      where: { email: dto.email },
    });
    if (exists) throw new BadRequestException('Email already registered');

    const user = await this.userModel.create({
      name: dto.name,
      email: dto.email,
      password: await bcrypt.hash(dto.password, 12),
      accountNumber: generateAccountNumber(),
      balance: '0.00',
      isActive: true,
      // roles por defecto ya en el model
    });

    return {
      message: 'User registered',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        accountNumber: user.accountNumber,
      },
    };
  }

  private sign(payload: any) {
    return this.jwt.sign(payload);
  }

  async login(dto: LoginUserDto) {
    // 👇 QUITA el defaultScope para que traiga 'password'
    const user = await this.userModel.unscoped().findOne({
      where: { email: dto.email, isActive: true },
      // opción alternativa si prefieres: attributes: ['id','email','password','roles','name','accountNumber','balance'],
    });

    // si no hay user o no hay password, responde 401 (no 500)
    if (!user || !user.password)
      throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const token = this.sign({ id: user.id, roles: user.roles });

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        accountNumber: user.accountNumber,
        balance: user.balance,
        roles: user.roles,
      },
    };
  }

  async me(id: string) {
    const user = await this.userModel.findByPk(id);
    if (!user) throw new BadRequestException('User not found');
    return user;
  }
}
