import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "business_info_schedules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"days" varchar NOT NULL,
  	"hours" varchar NOT NULL
  );
  
  CREATE TABLE "business_info" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"brand_name" varchar DEFAULT 'Barbershop' NOT NULL,
  	"logo_id" integer,
  	"show_brand_name_in_nav" boolean DEFAULT true,
  	"tagline" varchar DEFAULT 'Santuario de corte y afeitado tradicional. Precisión arquitectónica y cosmética artesanal para el caballero contemporáneo.',
  	"phone" varchar DEFAULT '+54 (11) 4892-9100',
  	"whatsapp" varchar DEFAULT '+54 9 11 4892-9100',
  	"email" varchar DEFAULT 'concierge@atelierbarbershop.com',
  	"address" varchar DEFAULT 'Av. Libertador 4820, Suite 3B' NOT NULL,
  	"google_maps_url" varchar DEFAULT 'https://maps.google.com',
  	"google_review_url" varchar DEFAULT 'https://maps.google.com',
  	"instagram" varchar DEFAULT '@atelier.barbershop',
  	"instagram_url" varchar DEFAULT 'https://instagram.com',
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"seo_keywords" varchar,
  	"og_image_id" integer,
  	"favicon_id" integer,
  	"loyalty_enabled" boolean DEFAULT true,
  	"loyalty_stamps_goal" numeric DEFAULT 5,
  	"loyalty_reward_title" varchar DEFAULT 'Corte de cortesía gratis',
  	"loyalty_reward_description" varchar DEFAULT 'Al completar tus visitas en el sillón, disfruta tu próximo servicio principal sin costo.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "landing_page_business_info_schedules" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "landing_page_business_info_schedules" CASCADE;
  ALTER TABLE "landing_page" DROP CONSTRAINT "landing_page_business_info_logo_id_media_id_fk";
  
  DROP INDEX "landing_page_business_info_business_info_logo_idx";
  ALTER TABLE "clients" ADD COLUMN "loyalty_stamps" numeric DEFAULT 0;
  ALTER TABLE "clients" ADD COLUMN "loyalty_total_visits" numeric DEFAULT 0;
  ALTER TABLE "clients" ADD COLUMN "loyalty_rewards_redeemed" numeric DEFAULT 0;
  ALTER TABLE "clients" ADD COLUMN "loyalty_token" varchar;
  ALTER TABLE "clients" ADD COLUMN "privacy_accepted_at" timestamp(3) with time zone;
  ALTER TABLE "appointments" ADD COLUMN "reminder_sent" boolean DEFAULT false;
  ALTER TABLE "appointments" ADD COLUMN "loyalty_credited" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "business_info_find" boolean DEFAULT false;
  ALTER TABLE "payload_mcp_api_keys" ADD COLUMN "business_info_update" boolean DEFAULT false;
  ALTER TABLE "business_info_schedules" ADD CONSTRAINT "business_info_schedules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."business_info"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "business_info" ADD CONSTRAINT "business_info_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "business_info" ADD CONSTRAINT "business_info_og_image_id_media_id_fk" FOREIGN KEY ("og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "business_info" ADD CONSTRAINT "business_info_favicon_id_media_id_fk" FOREIGN KEY ("favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "business_info_schedules_order_idx" ON "business_info_schedules" USING btree ("_order");
  CREATE INDEX "business_info_schedules_parent_id_idx" ON "business_info_schedules" USING btree ("_parent_id");
  CREATE INDEX "business_info_logo_idx" ON "business_info" USING btree ("logo_id");
  CREATE INDEX "business_info_og_image_idx" ON "business_info" USING btree ("og_image_id");
  CREATE INDEX "business_info_favicon_idx" ON "business_info" USING btree ("favicon_id");
  CREATE UNIQUE INDEX "clients_loyalty_token_idx" ON "clients" USING btree ("loyalty_token");
  ALTER TABLE "landing_page" DROP COLUMN "lookbook_instagram_handle";
  ALTER TABLE "landing_page" DROP COLUMN "lookbook_instagram_url";
  ALTER TABLE "landing_page" DROP COLUMN "testimonials_google_review_url";
  ALTER TABLE "landing_page" DROP COLUMN "business_info_logo_id";
  ALTER TABLE "landing_page" DROP COLUMN "business_info_brand_name";
  ALTER TABLE "landing_page" DROP COLUMN "business_info_show_brand_name_in_nav";
  ALTER TABLE "landing_page" DROP COLUMN "business_info_tagline";
  ALTER TABLE "landing_page" DROP COLUMN "business_info_address";
  ALTER TABLE "landing_page" DROP COLUMN "business_info_google_maps_url";
  ALTER TABLE "landing_page" DROP COLUMN "business_info_phone";
  ALTER TABLE "landing_page" DROP COLUMN "business_info_whatsapp";
  ALTER TABLE "landing_page" DROP COLUMN "business_info_email";
  ALTER TABLE "landing_page" DROP COLUMN "business_info_instagram";
  ALTER TABLE "landing_page" DROP COLUMN "business_info_instagram_url";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "landing_page_business_info_schedules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"days" varchar NOT NULL,
  	"hours" varchar NOT NULL
  );
  
  ALTER TABLE "business_info_schedules" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "business_info" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "business_info_schedules" CASCADE;
  DROP TABLE "business_info" CASCADE;
  DROP INDEX "clients_loyalty_token_idx";
  ALTER TABLE "landing_page" ADD COLUMN "lookbook_instagram_handle" varchar;
  ALTER TABLE "landing_page" ADD COLUMN "lookbook_instagram_url" varchar;
  ALTER TABLE "landing_page" ADD COLUMN "testimonials_google_review_url" varchar;
  ALTER TABLE "landing_page" ADD COLUMN "business_info_logo_id" integer;
  ALTER TABLE "landing_page" ADD COLUMN "business_info_brand_name" varchar DEFAULT 'Barbershop';
  ALTER TABLE "landing_page" ADD COLUMN "business_info_show_brand_name_in_nav" boolean DEFAULT true;
  ALTER TABLE "landing_page" ADD COLUMN "business_info_tagline" varchar DEFAULT 'Santuario de corte y afeitado tradicional. Precisión arquitectónica y cosmética artesanal para el caballero contemporáneo.';
  ALTER TABLE "landing_page" ADD COLUMN "business_info_address" varchar DEFAULT 'Av. Libertador 4820, Suite 3B';
  ALTER TABLE "landing_page" ADD COLUMN "business_info_google_maps_url" varchar DEFAULT 'https://maps.google.com';
  ALTER TABLE "landing_page" ADD COLUMN "business_info_phone" varchar DEFAULT '+54 (11) 4892-9100';
  ALTER TABLE "landing_page" ADD COLUMN "business_info_whatsapp" varchar DEFAULT '+54 9 11 4892-9100';
  ALTER TABLE "landing_page" ADD COLUMN "business_info_email" varchar DEFAULT 'concierge@atelierbarbershop.com';
  ALTER TABLE "landing_page" ADD COLUMN "business_info_instagram" varchar DEFAULT '@atelier.barbershop';
  ALTER TABLE "landing_page" ADD COLUMN "business_info_instagram_url" varchar DEFAULT 'https://instagram.com';
  ALTER TABLE "landing_page_business_info_schedules" ADD CONSTRAINT "landing_page_business_info_schedules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing_page"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "landing_page_business_info_schedules_order_idx" ON "landing_page_business_info_schedules" USING btree ("_order");
  CREATE INDEX "landing_page_business_info_schedules_parent_id_idx" ON "landing_page_business_info_schedules" USING btree ("_parent_id");
  ALTER TABLE "landing_page" ADD CONSTRAINT "landing_page_business_info_logo_id_media_id_fk" FOREIGN KEY ("business_info_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "landing_page_business_info_business_info_logo_idx" ON "landing_page" USING btree ("business_info_logo_id");
  ALTER TABLE "clients" DROP COLUMN "loyalty_stamps";
  ALTER TABLE "clients" DROP COLUMN "loyalty_total_visits";
  ALTER TABLE "clients" DROP COLUMN "loyalty_rewards_redeemed";
  ALTER TABLE "clients" DROP COLUMN "loyalty_token";
  ALTER TABLE "clients" DROP COLUMN "privacy_accepted_at";
  ALTER TABLE "appointments" DROP COLUMN "reminder_sent";
  ALTER TABLE "appointments" DROP COLUMN "loyalty_credited";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "business_info_find";
  ALTER TABLE "payload_mcp_api_keys" DROP COLUMN "business_info_update";`)
}
