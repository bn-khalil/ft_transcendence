// export class Skill {}

import { User } from 'src/users/entities/user.entity';
import { Entity, Column, PrimaryGeneratedColumn, JoinColumn, ManyToOne, type Relation } from 'typeorm';

@Entity()
export class Skill {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ default: null })
	name: string;

	@ManyToOne(() => User, (user) => user.Skills, { onDelete: 'CASCADE', nullable: false, })
	@JoinColumn({ name: 'user' })
	user: Relation<User>;
}
