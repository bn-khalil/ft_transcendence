import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1731340800000 implements MigrationInterface {
  name = 'InitialSchema1731340800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "posts" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying(100) NOT NULL,
        "content" character varying(2000) NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        "authorId" uuid,
        "authorRole" character varying(16),
        CONSTRAINT "PK_2829ac61eff60fcec60d7274b9e" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_posts_created_at_id" ON "posts" ("createdAt", "id")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "idx_posts_author_id" ON "posts" ("authorId")`);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "likes" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "postId" uuid NOT NULL,
        "accountId" uuid NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT now(),
        CONSTRAINT "PK_a9323de3f8bced7539a794b4a37" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_like_post_account" UNIQUE ("postId", "accountId"),
        CONSTRAINT "FK_e2fe567ad8d305fefc918d44f50" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "comments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "postId" uuid NOT NULL,
        "accountId" uuid NOT NULL,
        "content" character varying(1000) NOT NULL,
        "createdAt" TIMESTAMP(3) NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT now(),
        CONSTRAINT "PK_8bf68bc960f2b69e818bdb90dcb" PRIMARY KEY ("id"),
        CONSTRAINT "FK_e44ddaaa6d058cb4092f83ad61f" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "attachments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "objectKey" character varying NOT NULL,
        "originalName" character varying NOT NULL,
        "mimeType" character varying NOT NULL,
        "size" integer NOT NULL,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "postId" uuid NOT NULL,
        CONSTRAINT "PK_5e1f050bcff31e3084a1d662412" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_6756edad21018a1284c74955f64" UNIQUE ("objectKey"),
        CONSTRAINT "FK_f54127860e8075e61dd7d95c80b" FOREIGN KEY ("postId") REFERENCES "posts"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "attachments"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "comments"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "likes"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_posts_author_id"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_posts_created_at_id"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "posts"`);
  }
}
