import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { UserRole } from '../role.enum';

@Entity()
export class Auth {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  username: string;

  @Column({ unique: true })
  email: string;

  @Column({ default: 'pass' })
  password: string;

  @Column(
    {
      type: 'enum',
      enum: UserRole,
      default: UserRole.USER,
    }
  )
  role: string;

  @Column({ default: false })
  gAuth: boolean;
}