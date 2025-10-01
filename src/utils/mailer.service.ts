import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailerService {
  private transporter: nodemailer.Transporter;
  private logger = new Logger(MailerService.name);

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async notifyTransfer(
    senderEmail: string,
    receiverEmail: string,
    amount: number,
    receiverAccount: string,
  ) {
    try {
      await this.transporter.sendMail({
        from: process.env.SMTP_USER,
        to: [senderEmail],
        subject: 'Transfer completed',
        text: `You sent $${amount.toFixed(2)} to account ${receiverAccount}.`,
      });
      await this.transporter.sendMail({
        from: process.env.SMTP_USER,
        to: [receiverEmail],
        subject: 'Incoming transfer',
        text: `You received $${amount.toFixed(2)}.`,
      });
    } catch (e: any) {
      this.logger.warn(`Email not sent: ${e?.message}`);
    }
  }
}
