import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_users_role" AS ENUM('admin');
  CREATE TYPE "public"."enum_barbers_working_hours_day" AS ENUM('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');
  CREATE TYPE "public"."enum_appointments_status" AS ENUM('confirmed', 'pending', 'cancelled', 'completed');
  CREATE TYPE "public"."enum_landing_page_bento_experience_items_size" AS ENUM('standard', 'large');
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"role" "enum_users_role" DEFAULT 'admin' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "clients" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"prefix" varchar DEFAULT 'barbers',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "barbers_working_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"day" "enum_barbers_working_hours_day" NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"start" varchar DEFAULT '09:00' NOT NULL,
  	"end" varchar DEFAULT '19:00' NOT NULL
  );
  
  CREATE TABLE "barbers" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"photo_id" integer,
  	"bio" varchar,
  	"active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "services" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"duration" numeric DEFAULT 45 NOT NULL,
  	"price" numeric DEFAULT 15 NOT NULL,
  	"description" varchar,
  	"active" boolean DEFAULT true,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "days_off" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"barber_id" integer NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"reason" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "appointments" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"client_id" integer NOT NULL,
  	"barber_id" integer NOT NULL,
  	"service_id" integer NOT NULL,
  	"start_time" timestamp(3) with time zone NOT NULL,
  	"end_time" timestamp(3) with time zone,
  	"notes" varchar,
  	"status" "enum_appointments_status" DEFAULT 'confirmed' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_mcp_api_keys" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"user_id" integer NOT NULL,
  	"label" varchar,
  	"description" varchar,
  	"users_find" boolean DEFAULT false,
  	"users_create" boolean DEFAULT false,
  	"users_update" boolean DEFAULT false,
  	"users_delete" boolean DEFAULT false,
  	"clients_find" boolean DEFAULT false,
  	"clients_create" boolean DEFAULT false,
  	"clients_update" boolean DEFAULT false,
  	"clients_delete" boolean DEFAULT false,
  	"media_find" boolean DEFAULT false,
  	"media_create" boolean DEFAULT false,
  	"media_update" boolean DEFAULT false,
  	"media_delete" boolean DEFAULT false,
  	"barbers_find" boolean DEFAULT false,
  	"barbers_create" boolean DEFAULT false,
  	"barbers_update" boolean DEFAULT false,
  	"barbers_delete" boolean DEFAULT false,
  	"services_find" boolean DEFAULT false,
  	"services_create" boolean DEFAULT false,
  	"services_update" boolean DEFAULT false,
  	"services_delete" boolean DEFAULT false,
  	"days_off_find" boolean DEFAULT false,
  	"days_off_create" boolean DEFAULT false,
  	"days_off_update" boolean DEFAULT false,
  	"days_off_delete" boolean DEFAULT false,
  	"appointments_find" boolean DEFAULT false,
  	"appointments_create" boolean DEFAULT false,
  	"appointments_update" boolean DEFAULT false,
  	"appointments_delete" boolean DEFAULT false,
  	"landing_page_find" boolean DEFAULT false,
  	"landing_page_update" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"enable_a_p_i_key" boolean,
  	"api_key" varchar,
  	"api_key_index" varchar
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"clients_id" integer,
  	"media_id" integer,
  	"barbers_id" integer,
  	"services_id" integer,
  	"days_off_id" integer,
  	"appointments_id" integer,
  	"payload_mcp_api_keys_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"payload_mcp_api_keys_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "landing_page_trust_strip_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "landing_page_bento_experience_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"size" "enum_landing_page_bento_experience_items_size" DEFAULT 'standard',
  	"description" varchar NOT NULL,
  	"tag" varchar,
  	"image_id" integer,
  	"icon" varchar DEFAULT 'ph:scissors',
  	"metric" varchar,
  	"custom_icon" varchar
  );
  
  CREATE TABLE "landing_page_lookbook_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"style_tag" varchar,
  	"barber_id" integer
  );
  
  CREATE TABLE "landing_page_testimonials_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"author" varchar NOT NULL,
  	"rating" numeric DEFAULT 5 NOT NULL,
  	"service_done" varchar,
  	"review" varchar NOT NULL
  );
  
  CREATE TABLE "landing_page_faq_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL
  );
  
  CREATE TABLE "landing_page_business_info_schedules" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"days" varchar NOT NULL,
  	"hours" varchar NOT NULL
  );
  
  CREATE TABLE "landing_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_eyebrow" varchar,
  	"hero_title" varchar NOT NULL,
  	"hero_subtitle" varchar,
  	"hero_primary_cta_label" varchar DEFAULT 'Reservar Cita' NOT NULL,
  	"hero_primary_cta_url" varchar DEFAULT '#booking' NOT NULL,
  	"hero_secondary_cta_enabled" boolean DEFAULT true,
  	"hero_secondary_cta_label" varchar DEFAULT 'Ver Servicios',
  	"hero_secondary_cta_url" varchar DEFAULT '#services',
  	"hero_background_image_id" integer,
  	"hero_mobile_image_id" integer,
  	"hero_emblem_image_id" integer,
  	"trust_strip_enabled" boolean DEFAULT true,
  	"bento_experience_badge" varchar DEFAULT 'NUESTRA EXPERIENCIA',
  	"bento_experience_title" varchar DEFAULT 'El arte de cuidar cada detalle' NOT NULL,
  	"bento_experience_subtitle" varchar,
  	"featured_services_badge" varchar DEFAULT 'LA CARTA',
  	"featured_services_title" varchar DEFAULT 'Cortes y Servicios Principales' NOT NULL,
  	"featured_services_subtitle" varchar,
  	"featured_services_view_all_cta_label" varchar DEFAULT 'Ver todos los servicios',
  	"lookbook_badge" varchar DEFAULT 'ESTILOS RECIENTES',
  	"lookbook_title" varchar DEFAULT 'Cortes que definen personalidad' NOT NULL,
  	"lookbook_instagram_handle" varchar,
  	"lookbook_instagram_url" varchar,
  	"testimonials_badge" varchar DEFAULT 'TESTIMONIOS',
  	"testimonials_title" varchar DEFAULT 'Lo que dicen quienes ya nos visitaron' NOT NULL,
  	"testimonials_google_review_url" varchar,
  	"faq_badge" varchar DEFAULT 'PREGUNTAS FRECUENTES',
  	"faq_title" varchar DEFAULT 'Resolvemos tus dudas antes de agendar' NOT NULL,
  	"business_info_logo_id" integer,
  	"business_info_brand_name" varchar DEFAULT 'Barbershop',
  	"business_info_show_brand_name_in_nav" boolean DEFAULT true,
  	"business_info_tagline" varchar DEFAULT 'Santuario de corte y afeitado tradicional. Precisión arquitectónica y cosmética artesanal para el caballero contemporáneo.',
  	"business_info_address" varchar DEFAULT 'Av. Libertador 4820, Suite 3B',
  	"business_info_google_maps_url" varchar DEFAULT 'https://maps.google.com',
  	"business_info_phone" varchar DEFAULT '+54 (11) 4892-9100',
  	"business_info_whatsapp" varchar DEFAULT '+54 9 11 4892-9100',
  	"business_info_email" varchar DEFAULT 'concierge@atelierbarbershop.com',
  	"business_info_instagram" varchar DEFAULT '@atelier.barbershop',
  	"business_info_instagram_url" varchar DEFAULT 'https://instagram.com',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "landing_page_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"services_id" integer
  );
  
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "barbers_working_hours" ADD CONSTRAINT "barbers_working_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."barbers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "barbers" ADD CONSTRAINT "barbers_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "days_off" ADD CONSTRAINT "days_off_barber_id_barbers_id_fk" FOREIGN KEY ("barber_id") REFERENCES "public"."barbers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "appointments" ADD CONSTRAINT "appointments_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "appointments" ADD CONSTRAINT "appointments_barber_id_barbers_id_fk" FOREIGN KEY ("barber_id") REFERENCES "public"."barbers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "appointments" ADD CONSTRAINT "appointments_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_mcp_api_keys" ADD CONSTRAINT "payload_mcp_api_keys_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_clients_fk" FOREIGN KEY ("clients_id") REFERENCES "public"."clients"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_barbers_fk" FOREIGN KEY ("barbers_id") REFERENCES "public"."barbers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_days_off_fk" FOREIGN KEY ("days_off_id") REFERENCES "public"."days_off"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_appointments_fk" FOREIGN KEY ("appointments_id") REFERENCES "public"."appointments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_payload_mcp_api_keys_fk" FOREIGN KEY ("payload_mcp_api_keys_id") REFERENCES "public"."payload_mcp_api_keys"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_payload_mcp_api_keys_fk" FOREIGN KEY ("payload_mcp_api_keys_id") REFERENCES "public"."payload_mcp_api_keys"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_page_trust_strip_items" ADD CONSTRAINT "landing_page_trust_strip_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_page_bento_experience_items" ADD CONSTRAINT "landing_page_bento_experience_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "landing_page_bento_experience_items" ADD CONSTRAINT "landing_page_bento_experience_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_page_lookbook_items" ADD CONSTRAINT "landing_page_lookbook_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "landing_page_lookbook_items" ADD CONSTRAINT "landing_page_lookbook_items_barber_id_barbers_id_fk" FOREIGN KEY ("barber_id") REFERENCES "public"."barbers"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "landing_page_lookbook_items" ADD CONSTRAINT "landing_page_lookbook_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_page_testimonials_items" ADD CONSTRAINT "landing_page_testimonials_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_page_faq_items" ADD CONSTRAINT "landing_page_faq_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_page_business_info_schedules" ADD CONSTRAINT "landing_page_business_info_schedules_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."landing_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_page" ADD CONSTRAINT "landing_page_hero_background_image_id_media_id_fk" FOREIGN KEY ("hero_background_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "landing_page" ADD CONSTRAINT "landing_page_hero_mobile_image_id_media_id_fk" FOREIGN KEY ("hero_mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "landing_page" ADD CONSTRAINT "landing_page_hero_emblem_image_id_media_id_fk" FOREIGN KEY ("hero_emblem_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "landing_page" ADD CONSTRAINT "landing_page_business_info_logo_id_media_id_fk" FOREIGN KEY ("business_info_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "landing_page_rels" ADD CONSTRAINT "landing_page_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."landing_page"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "landing_page_rels" ADD CONSTRAINT "landing_page_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "clients_email_idx" ON "clients" USING btree ("email");
  CREATE INDEX "clients_updated_at_idx" ON "clients" USING btree ("updated_at");
  CREATE INDEX "clients_created_at_idx" ON "clients" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "barbers_working_hours_order_idx" ON "barbers_working_hours" USING btree ("_order");
  CREATE INDEX "barbers_working_hours_parent_id_idx" ON "barbers_working_hours" USING btree ("_parent_id");
  CREATE INDEX "barbers_photo_idx" ON "barbers" USING btree ("photo_id");
  CREATE INDEX "barbers_updated_at_idx" ON "barbers" USING btree ("updated_at");
  CREATE INDEX "barbers_created_at_idx" ON "barbers" USING btree ("created_at");
  CREATE INDEX "services_updated_at_idx" ON "services" USING btree ("updated_at");
  CREATE INDEX "services_created_at_idx" ON "services" USING btree ("created_at");
  CREATE INDEX "days_off_barber_idx" ON "days_off" USING btree ("barber_id");
  CREATE INDEX "days_off_updated_at_idx" ON "days_off" USING btree ("updated_at");
  CREATE INDEX "days_off_created_at_idx" ON "days_off" USING btree ("created_at");
  CREATE INDEX "appointments_client_idx" ON "appointments" USING btree ("client_id");
  CREATE INDEX "appointments_barber_idx" ON "appointments" USING btree ("barber_id");
  CREATE INDEX "appointments_service_idx" ON "appointments" USING btree ("service_id");
  CREATE INDEX "appointments_updated_at_idx" ON "appointments" USING btree ("updated_at");
  CREATE INDEX "appointments_created_at_idx" ON "appointments" USING btree ("created_at");
  CREATE INDEX "payload_mcp_api_keys_user_idx" ON "payload_mcp_api_keys" USING btree ("user_id");
  CREATE INDEX "payload_mcp_api_keys_updated_at_idx" ON "payload_mcp_api_keys" USING btree ("updated_at");
  CREATE INDEX "payload_mcp_api_keys_created_at_idx" ON "payload_mcp_api_keys" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_clients_id_idx" ON "payload_locked_documents_rels" USING btree ("clients_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_barbers_id_idx" ON "payload_locked_documents_rels" USING btree ("barbers_id");
  CREATE INDEX "payload_locked_documents_rels_services_id_idx" ON "payload_locked_documents_rels" USING btree ("services_id");
  CREATE INDEX "payload_locked_documents_rels_days_off_id_idx" ON "payload_locked_documents_rels" USING btree ("days_off_id");
  CREATE INDEX "payload_locked_documents_rels_appointments_id_idx" ON "payload_locked_documents_rels" USING btree ("appointments_id");
  CREATE INDEX "payload_locked_documents_rels_payload_mcp_api_keys_id_idx" ON "payload_locked_documents_rels" USING btree ("payload_mcp_api_keys_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_rels_payload_mcp_api_keys_id_idx" ON "payload_preferences_rels" USING btree ("payload_mcp_api_keys_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "landing_page_trust_strip_items_order_idx" ON "landing_page_trust_strip_items" USING btree ("_order");
  CREATE INDEX "landing_page_trust_strip_items_parent_id_idx" ON "landing_page_trust_strip_items" USING btree ("_parent_id");
  CREATE INDEX "landing_page_bento_experience_items_order_idx" ON "landing_page_bento_experience_items" USING btree ("_order");
  CREATE INDEX "landing_page_bento_experience_items_parent_id_idx" ON "landing_page_bento_experience_items" USING btree ("_parent_id");
  CREATE INDEX "landing_page_bento_experience_items_image_idx" ON "landing_page_bento_experience_items" USING btree ("image_id");
  CREATE INDEX "landing_page_lookbook_items_order_idx" ON "landing_page_lookbook_items" USING btree ("_order");
  CREATE INDEX "landing_page_lookbook_items_parent_id_idx" ON "landing_page_lookbook_items" USING btree ("_parent_id");
  CREATE INDEX "landing_page_lookbook_items_image_idx" ON "landing_page_lookbook_items" USING btree ("image_id");
  CREATE INDEX "landing_page_lookbook_items_barber_idx" ON "landing_page_lookbook_items" USING btree ("barber_id");
  CREATE INDEX "landing_page_testimonials_items_order_idx" ON "landing_page_testimonials_items" USING btree ("_order");
  CREATE INDEX "landing_page_testimonials_items_parent_id_idx" ON "landing_page_testimonials_items" USING btree ("_parent_id");
  CREATE INDEX "landing_page_faq_items_order_idx" ON "landing_page_faq_items" USING btree ("_order");
  CREATE INDEX "landing_page_faq_items_parent_id_idx" ON "landing_page_faq_items" USING btree ("_parent_id");
  CREATE INDEX "landing_page_business_info_schedules_order_idx" ON "landing_page_business_info_schedules" USING btree ("_order");
  CREATE INDEX "landing_page_business_info_schedules_parent_id_idx" ON "landing_page_business_info_schedules" USING btree ("_parent_id");
  CREATE INDEX "landing_page_hero_hero_background_image_idx" ON "landing_page" USING btree ("hero_background_image_id");
  CREATE INDEX "landing_page_hero_hero_mobile_image_idx" ON "landing_page" USING btree ("hero_mobile_image_id");
  CREATE INDEX "landing_page_hero_hero_emblem_image_idx" ON "landing_page" USING btree ("hero_emblem_image_id");
  CREATE INDEX "landing_page_business_info_business_info_logo_idx" ON "landing_page" USING btree ("business_info_logo_id");
  CREATE INDEX "landing_page_rels_order_idx" ON "landing_page_rels" USING btree ("order");
  CREATE INDEX "landing_page_rels_parent_idx" ON "landing_page_rels" USING btree ("parent_id");
  CREATE INDEX "landing_page_rels_path_idx" ON "landing_page_rels" USING btree ("path");
  CREATE INDEX "landing_page_rels_services_id_idx" ON "landing_page_rels" USING btree ("services_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "clients" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "barbers_working_hours" CASCADE;
  DROP TABLE "barbers" CASCADE;
  DROP TABLE "services" CASCADE;
  DROP TABLE "days_off" CASCADE;
  DROP TABLE "appointments" CASCADE;
  DROP TABLE "payload_mcp_api_keys" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "landing_page_trust_strip_items" CASCADE;
  DROP TABLE "landing_page_bento_experience_items" CASCADE;
  DROP TABLE "landing_page_lookbook_items" CASCADE;
  DROP TABLE "landing_page_testimonials_items" CASCADE;
  DROP TABLE "landing_page_faq_items" CASCADE;
  DROP TABLE "landing_page_business_info_schedules" CASCADE;
  DROP TABLE "landing_page" CASCADE;
  DROP TABLE "landing_page_rels" CASCADE;
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_barbers_working_hours_day";
  DROP TYPE "public"."enum_appointments_status";
  DROP TYPE "public"."enum_landing_page_bento_experience_items_size";`)
}
