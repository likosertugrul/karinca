CREATE TYPE "public"."age_declaration" AS ENUM('yetiskin', 'veli_eslik');--> statement-breakpoint
CREATE TYPE "public"."appointment_status" AS ENUM('talep', 'kapora_bekliyor', 'onaylandi', 'tamamlandi', 'iptal', 'gelmedi');--> statement-breakpoint
CREATE TYPE "public"."booking_mode" AS ENUM('dogrudan', 'talep');--> statement-breakpoint
CREATE TYPE "public"."deposit_status" AS ENUM('yok', 'bekliyor', 'odendi', 'iade', 'yandi', 'aktarildi');--> statement-breakpoint
CREATE TABLE "appointments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL,
	"user_id" text,
	"service_id" uuid NOT NULL,
	"artist_id" uuid NOT NULL,
	"status" "appointment_status" NOT NULL,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"price_kurus" integer,
	"deposit_kurus" integer,
	"deposit_status" "deposit_status" DEFAULT 'yok' NOT NULL,
	"hold_until" timestamp with time zone,
	"customer_name" text NOT NULL,
	"customer_email" text NOT NULL,
	"customer_phone" text,
	"age_declaration" "age_declaration" NOT NULL,
	"declared_age" integer,
	"guardian_name" text,
	"guardian_phone" text,
	"preferred_days" jsonb,
	"placement" text,
	"size_cm" text,
	"description" text,
	"reference_images" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"studio_note" text,
	"product_id" uuid,
	"customer_note" text,
	"manage_token" text NOT NULL,
	"reminder_sent_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"cancelled_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "appointments_code_unique" UNIQUE("code"),
	CONSTRAINT "appointments_manage_token_unique" UNIQUE("manage_token")
);
--> statement-breakpoint
CREATE TABLE "artist_hours" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"artist_id" uuid NOT NULL,
	"weekday" integer NOT NULL,
	"open" text,
	"close" text
);
--> statement-breakpoint
CREATE TABLE "time_off" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"artist_id" uuid,
	"starts_at" timestamp with time zone NOT NULL,
	"ends_at" timestamp with time zone NOT NULL,
	"reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "artists" ADD COLUMN "service_kinds" "service_kind"[] DEFAULT '{"dovme","piercing","rasta","on_gorusme"}' NOT NULL;--> statement-breakpoint
ALTER TABLE "artists" ADD COLUMN "user_id" text;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "booking_mode" "booking_mode" DEFAULT 'dogrudan' NOT NULL;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "jewelry_categories" "product_category"[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_artist_id_artists_id_fk" FOREIGN KEY ("artist_id") REFERENCES "public"."artists"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "artist_hours" ADD CONSTRAINT "artist_hours_artist_id_artists_id_fk" FOREIGN KEY ("artist_id") REFERENCES "public"."artists"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "time_off" ADD CONSTRAINT "time_off_artist_id_artists_id_fk" FOREIGN KEY ("artist_id") REFERENCES "public"."artists"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "appointments_artist_start_idx" ON "appointments" USING btree ("artist_id","starts_at");--> statement-breakpoint
CREATE INDEX "appointments_user_idx" ON "appointments" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "appointments_status_idx" ON "appointments" USING btree ("status");--> statement-breakpoint
CREATE INDEX "artist_hours_artist_idx" ON "artist_hours" USING btree ("artist_id");