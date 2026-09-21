// export class Experience {}

import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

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
}
