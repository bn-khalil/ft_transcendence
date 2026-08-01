import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Auth {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  username: string;

  @Column()
  email: string;

  @Column()
  password: string;

  @Column({ default: 'Job Seeker' })
  role: "Job Seeker" | "Employer";

  @Column({ default: false })
  gAuth: boolean;
}