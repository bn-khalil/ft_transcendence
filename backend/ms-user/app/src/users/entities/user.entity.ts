import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ default: null })
  userId: string;

  @Column({ default: null })
  firstname: string;

  @Column({ default: null })
  lastname: string;

  @Column({ default: 'https://avatarfiles.alphacoders.com/365/thumb-1920-365293.jpg' })
  image: string

  @Column({ default: null })
  number: string

  @Column({ default: null })
  date: Date

  @Column({ default: null })
  gender: string

  @Column({ default: null })
  headline: string

  @Column({ default: null })
  location: string

  @Column({ default: null })
  about: string

  @Column({ default: false })
  isComplete: boolean
}