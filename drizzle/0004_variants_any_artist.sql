CREATE TABLE "product_variants" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"product_id" uuid NOT NULL,
	"sku" text,
	"options" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"price_kurus" integer,
	"stock" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "product_variants_sku_unique" UNIQUE("sku")
);
--> statement-breakpoint
-- Rasta siteden çıkarıldı (2026-12-12): önce satırlar, sonra enum değeri
DELETE FROM "appointments" WHERE "service_id" IN (SELECT "id" FROM "services" WHERE "kind" = 'rasta');--> statement-breakpoint
DELETE FROM "services" WHERE "kind" = 'rasta';--> statement-breakpoint
UPDATE "artists" SET "service_kinds" = array_remove("service_kinds", 'rasta');--> statement-breakpoint
ALTER TABLE "artists" ALTER COLUMN "service_kinds" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "artists" ALTER COLUMN "service_kinds" SET DATA TYPE text[] USING "service_kinds"::text[];--> statement-breakpoint
ALTER TABLE "services" ALTER COLUMN "kind" SET DATA TYPE text;--> statement-breakpoint
DROP TYPE "public"."service_kind";--> statement-breakpoint
CREATE TYPE "public"."service_kind" AS ENUM('dovme', 'piercing', 'on_gorusme');--> statement-breakpoint
ALTER TABLE "artists" ALTER COLUMN "service_kinds" SET DATA TYPE "public"."service_kind"[] USING "service_kinds"::"public"."service_kind"[];--> statement-breakpoint
ALTER TABLE "artists" ALTER COLUMN "service_kinds" SET DEFAULT '{"dovme","piercing","on_gorusme"}'::"public"."service_kind"[];--> statement-breakpoint
ALTER TABLE "services" ALTER COLUMN "kind" SET DATA TYPE "public"."service_kind" USING "kind"::"public"."service_kind";--> statement-breakpoint
ALTER TABLE "appointments" ALTER COLUMN "artist_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "appointments" ADD COLUMN "any_artist" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "appointments" ADD COLUMN "variant_id" uuid;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "description" text;--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN "option_names" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "product_variants_product_idx" ON "product_variants" USING btree ("product_id");--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_variant_id_product_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."product_variants"("id") ON DELETE set null ON UPDATE no action;