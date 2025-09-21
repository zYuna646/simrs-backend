import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Role } from '../../role/entities/role.entity';
import { Puskesma } from '../../puskesmas/entities/puskesma.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  role_id: number;

  @ManyToOne(() => Role)
  @JoinColumn({ name: 'role_id' })
  role: Role;

  @Column({ nullable: true })
  puskesmas_id: number | null;

  @ManyToOne(() => Puskesma, { nullable: true })
  @JoinColumn({ name: 'puskesmas_id' })
  puskesmas: Puskesma | null;
}
