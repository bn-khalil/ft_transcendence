// export class Experience {}

import { User } from 'src/users/entities/user.entity';
import { Entity, Column, PrimaryGeneratedColumn, JoinColumn, ManyToOne, type Relation } from 'typeorm';

@Entity()
export class Experience {
	@PrimaryGeneratedColumn('uuid')
	id: string;

	@Column({ default: null })
	title: string;

	@Column({ default: null })
	company: string;

	@Column({ default: null })
	contract: string;

	@Column({ default: null })
	from: Date;

	@Column({ default: null })
	to: Date;

	@Column({ default: null })
	location: string;

	@Column({ default: null })
	about: string;

	@ManyToOne(() => User, (user) => user.Experiences, { onDelete: 'CASCADE', nullable: false, })
	@JoinColumn({ name: 'user' })
	user: Relation<User>;
}
