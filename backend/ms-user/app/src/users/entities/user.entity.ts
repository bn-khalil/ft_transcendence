import { Education } from 'src/educations/entities/education.entity';
import { Experience } from 'src/experiences/entities/experience.entity';
import { Skill } from 'src/skills/entities/skill.entity';
import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';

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

  @OneToMany(() => Education, (education) => education.user)
  Educations: Education[];

  @OneToMany(() => Experience, (experience) => experience.user)
  Experiences: Experience[];

  @OneToMany(() => Skill, (skill) => skill.user)
  Skills: Skill[];
}