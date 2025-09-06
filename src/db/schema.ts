import {
  pgTable,
  varchar,
  timestamp,
  text,
  index,
  bigserial,
  char,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: varchar("id", { length: 255 }).primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow(),
});

export const urls = pgTable(
  "urls",
  {
    shortCode: varchar("short_code", { length: 10 }).primaryKey(),
    longUrl: text("long_url").notNull(),
    userId: varchar("user_id", { length: 255 }).references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
  },
  (table) => ({
    userIdx: index("idx_urls_user_id").on(table.userId),
  })
);

export const clicks = pgTable(
  "clicks",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    shortCode: varchar("short_code", { length: 10 }).notNull(),
    timestamp: timestamp("timestamp", { withTimezone: true }).defaultNow(),
    ipHash: varchar("ip_hash", { length: 64 }),
    userAgent: text("user_agent"),
    referrer: text("referrer"),
    countryCode: char("country_code", { length: 2 }),
  },
  (table) => ({
    shortCodeTimestampIdx: index("idx_clicks_short_code_timestamp").on(
      table.shortCode,
      table.timestamp
    ),
  })
);
