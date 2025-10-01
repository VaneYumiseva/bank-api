// src/config/envs.ts
import 'dotenv/config';
import * as Joi from 'joi';

const schema = Joi.object({
  PORT: Joi.number().default(3000),

  DATABASE_USERNAME: Joi.string().default('postgres'),
  DATABASE_PASSWORD: Joi.string().default('postgres'),
  DATABASE_HOST: Joi.string().default('localhost'),
  DATABASE_NAME: Joi.string().default('bank_app'),
  DATABASE_PORT: Joi.number().default(5432),

  JWT_SECRET: Joi.string().default('secret'),

  // NUEVO: activa SSL cuando tu DB lo exige (Neon/Supabase/etc.)
  DB_SSL: Joi.boolean().truthy('true').falsy('false').default(false),

  // Opcional (no rompe si no usas SMTP en dev)
  SMTP_HOST: Joi.string().allow('').default(''),
  SMTP_PORT: Joi.number().default(587),
  SMTP_USER: Joi.string().allow('').default(''),
  SMTP_PASS: Joi.string().allow('').default(''),
}).unknown(true);

const { value, error } = schema.validate(process.env, { abortEarly: false });

if (error) {
  console.error(
    'ENV validation errors:\n' +
      error.details.map((d) => `- ${d.message}`).join('\n'),
  );
  process.exit(1);
}

export const envs = {
  PORT: Number(value.PORT),

  DATABASE_USERNAME: value.DATABASE_USERNAME as string,
  DATABASE_PASSWORD: value.DATABASE_PASSWORD as string,
  DATABASE_HOST: value.DATABASE_HOST as string,
  DATABASE_NAME: value.DATABASE_NAME as string,
  DATABASE_PORT: Number(value.DATABASE_PORT),

  JWT_SECRET: value.JWT_SECRET as string,

  DB_SSL: Boolean(value.DB_SSL),

  SMTP_HOST: value.SMTP_HOST as string,
  SMTP_PORT: Number(value.SMTP_PORT),
  SMTP_USER: value.SMTP_USER as string,
  SMTP_PASS: value.SMTP_PASS as string,
};
