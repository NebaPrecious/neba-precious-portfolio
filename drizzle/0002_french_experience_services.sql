CREATE TYPE "public"."code_access" AS ENUM('public', 'on_request', 'private');--> statement-breakpoint
CREATE TYPE "public"."experience_kind" AS ENUM('work', 'internship', 'freelance', 'education', 'volunteer');--> statement-breakpoint
CREATE TABLE "experiences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "experience_kind" DEFAULT 'work' NOT NULL,
	"role" text NOT NULL,
	"role_fr" text DEFAULT '' NOT NULL,
	"organization" text NOT NULL,
	"location" text DEFAULT '' NOT NULL,
	"start_label" text NOT NULL,
	"end_label" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"description_fr" text DEFAULT '' NOT NULL,
	"url" text,
	"visible" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"icon" text DEFAULT 'code' NOT NULL,
	"title" text NOT NULL,
	"title_fr" text DEFAULT '' NOT NULL,
	"description" text NOT NULL,
	"description_fr" text DEFAULT '' NOT NULL,
	"enquiry_type" "enquiry_type" DEFAULT 'general' NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "categories" ADD COLUMN "name_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "creative_projects" ADD COLUMN "title_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "creative_projects" ADD COLUMN "summary_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "creative_projects" ADD COLUMN "body_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "titles_fr" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "hero_intro_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "short_bio_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "long_bio_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "engineering_approach_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "creative_approach_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "open_to_fr" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "availability_note_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "summary_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "body_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "stage_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "role_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "confidentiality_note_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "video_id" uuid;--> statement-breakpoint
ALTER TABLE "projects" ADD COLUMN "code_access" "code_access" DEFAULT 'on_request' NOT NULL;--> statement-breakpoint
ALTER TABLE "skills" ADD COLUMN "note_fr" text DEFAULT '' NOT NULL;--> statement-breakpoint
CREATE INDEX "experiences_order_idx" ON "experiences" USING btree ("visible","sort_order");--> statement-breakpoint
CREATE INDEX "services_order_idx" ON "services" USING btree ("visible","sort_order");--> statement-breakpoint
ALTER TABLE "projects" ADD CONSTRAINT "projects_video_id_media_assets_id_fk" FOREIGN KEY ("video_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;