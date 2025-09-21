import { DataSource, DataSourceOptions } from 'typeorm';
import { SeederOptions } from 'typeorm-extension';
import { MainSeeder } from './seeders/main.seeder';
import { Role } from '../role/entities/role.entity';
import { User } from '../users/entities/user.entity';
import { Puskesma } from '../puskesmas/entities/puskesma.entity';
import * as dotenv from 'dotenv';

dotenv.config();

const options: DataSourceOptions & SeederOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 5432,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'simrs',
  entities: [Role, User, Puskesma],
  synchronize: false,
  seeds: [MainSeeder],
};

export const dataSource = new DataSource(options);
