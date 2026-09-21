// export class Education {}

import { User } from 'src/users/entities/user.entity';
import { Entity, Column, PrimaryGeneratedColumn, JoinColumn, ManyToOne, type Relation } from 'typeorm';

@Entity()
export class Education {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ default: null })
	degree: string;

	@Column({ default: null })
	school: string;

	@Column({ default: null })
	from: Date;

	@Column({ default: null })
	to: Date;

	@Column({ default: null })
	about: string;

	@ManyToOne(() => User, (user) => user.Educations, { onDelete: 'CASCADE', nullable: false, })
	@JoinColumn({ name: 'user' })
	user: Relation<User>;
}
