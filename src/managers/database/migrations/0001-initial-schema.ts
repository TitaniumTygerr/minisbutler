import type { Kysely } from "kysely";
import { sql } from "kysely";
import type { Migration } from "kysely/migration";

export const initialSchema: Migration = {
  up: async (db: Kysely<any>): Promise<void> => {
    await db.schema
      .createTable("users")
      .addColumn("discord_id", "varchar(20)", (col) => col.primaryKey())
      .addColumn("username", "varchar(64)", (col) => col.notNull())
      .addColumn("display_name", "varchar(64)")
      .addColumn("avatar", "varchar(64)")
      .addColumn("role", "varchar(16)", (col) => col.notNull().defaultTo("guest"))
      .addColumn("created_at", "datetime(3)", (col) => col.notNull().defaultTo(sql`CURRENT_TIMESTAMP(3)`))
      .addColumn("last_login_at", "datetime(3)")
      .execute();

    await db.schema
      .createTable("events")
      .addColumn("id", "bigint", (col) => col.unsigned().autoIncrement().primaryKey())
      .addColumn("kind", "varchar(48)", (col) => col.notNull())
      .addColumn("machine", "varchar(32)")
      .addColumn("subject", "varchar(64)", (col) => col.notNull().defaultTo(""))
      .addColumn("payload", "text", (col) => col.notNull())
      .addColumn("created_at", "datetime(3)", (col) => col.notNull())
      .execute();
    await db.schema.createIndex("events_created_at").on("events").column("created_at").execute();
    await db.schema.createIndex("events_kind_created_at").on("events").columns(["kind", "created_at"]).execute();

    await db.schema
      .createTable("metric_samples")
      .addColumn("machine", "varchar(32)", (col) => col.notNull())
      .addColumn("subject", "varchar(64)", (col) => col.notNull())
      .addColumn("metric", "varchar(32)", (col) => col.notNull())
      .addColumn("recorded_at", "datetime(3)", (col) => col.notNull())
      .addColumn("value", "double precision", (col) => col.notNull())
      .addPrimaryKeyConstraint("metric_samples_pk", ["machine", "subject", "metric", "recorded_at"])
      .execute();
    await db.schema.createIndex("metric_samples_recorded_at").on("metric_samples").column("recorded_at").execute();

    await db.schema
      .createTable("metric_rollups")
      .addColumn("machine", "varchar(32)", (col) => col.notNull())
      .addColumn("subject", "varchar(64)", (col) => col.notNull())
      .addColumn("metric", "varchar(32)", (col) => col.notNull())
      .addColumn("bucket_start", "datetime", (col) => col.notNull())
      .addColumn("avg_value", "double precision", (col) => col.notNull())
      .addColumn("min_value", "double precision", (col) => col.notNull())
      .addColumn("max_value", "double precision", (col) => col.notNull())
      .addColumn("samples", "integer", (col) => col.notNull())
      .addPrimaryKeyConstraint("metric_rollups_pk", ["machine", "subject", "metric", "bucket_start"])
      .execute();
    await db.schema.createIndex("metric_rollups_bucket_start").on("metric_rollups").column("bucket_start").execute();
  },

  down: async (db: Kysely<any>): Promise<void> => {
    await db.schema.dropTable("metric_rollups").execute();
    await db.schema.dropTable("metric_samples").execute();
    await db.schema.dropTable("events").execute();
    await db.schema.dropTable("users").execute();
  },
};
