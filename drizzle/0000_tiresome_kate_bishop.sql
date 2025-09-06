CREATE TABLE "clicks" (
	"id" bigserial PRIMARY KEY NOT NULL,
	"short_code" varchar(10) NOT NULL,
	"timestamp" timestamp with time zone DEFAULT now(),
	"ip_hash" varchar(64),
	"user_agent" text,
	"referrer" text,
	"country_code" char(2)
);
--> statement-breakpoint
CREATE TABLE "urls" (
	"short_code" varchar(10) PRIMARY KEY NOT NULL,
	"long_url" text NOT NULL,
	"user_id" varchar(255),
	"created_at" timestamp with time zone DEFAULT now(),
	"expires_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"email" varchar(255) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now(),
	"updated_at" timestamp with time zone DEFAULT now(),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
ALTER TABLE "urls" ADD CONSTRAINT "urls_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_clicks_short_code_timestamp" ON "clicks" USING btree ("short_code","timestamp");--> statement-breakpoint
CREATE INDEX "idx_urls_user_id" ON "urls" USING btree ("user_id");