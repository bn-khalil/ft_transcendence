import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
import { UserRole } from '../role.enum';

@Entity()
export class Auth {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  @Column({ default: null })
  password: string;

  @Column(
    {
      type: 'enum',
      enum: UserRole,
      default: null,
    }
  )
  role: string;

  @Column({ default: false })
  gAuth: boolean;
}