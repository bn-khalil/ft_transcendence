import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Auth {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  username: string;

  @Column()
  email: string;

  @Column({ default: 'pass' })
  password: string;

  @Column({ default: 'Job Seeker' })
  role: "Job Seeker" | "Company";

  @Column({ default: false })
  gAuth: boolean;
}