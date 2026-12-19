CREATE TABLE "audit_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"actor_id" text NOT NULL,
	"actor_email" text NOT NULL,
	"action" text NOT NULL,
	"entity" text NOT NULL,
	"entity_id" text,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"message" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "dynamic_fields" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"type" text DEFAULT 'Text' NOT NULL,
	"required" boolean DEFAULT false NOT NULL,
	"public" boolean DEFAULT false NOT NULL,
	"admin" boolean DEFAULT true NOT NULL,
	"directory" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "families" (
	"id" serial PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"head" text NOT NULL,
	"location" text NOT NULL,
	"pincode" text NOT NULL,
	"gotra" text,
	"status" text DEFAULT 'Pending review' NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"consent" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "gotras" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"rishi" text DEFAULT '' NOT NULL,
	"lineage" text DEFAULT '' NOT NULL,
	"dwaracharya" text DEFAULT '' NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "members" (
	"id" serial PRIMARY KEY NOT NULL,
	"family_id" integer NOT NULL,
	"name" text NOT NULL,
	"gender" text DEFAULT '' NOT NULL,
	"age" integer DEFAULT 0 NOT NULL,
	"relationship" text DEFAULT '' NOT NULL,
	"occupation" text DEFAULT '' NOT NULL,
	"employment" text DEFAULT '' NOT NULL,
	"qualification" text DEFAULT '' NOT NULL,
	"married_status" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tehsils" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"abbreviation" text NOT NULL,
	"district" text NOT NULL,
	"state" text NOT NULL,
	"active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "members" ADD CONSTRAINT "members_family_id_families_id_fk" FOREIGN KEY ("family_id") REFERENCES "public"."families"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "audit_logs_created_at_idx" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "audit_logs_entity_idx" ON "audit_logs" USING btree ("entity","entity_id");--> statement-breakpoint
CREATE INDEX "contact_messages_created_at_idx" ON "contact_messages" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "dynamic_fields_name_unique" ON "dynamic_fields" USING btree ("name");--> statement-breakpoint
CREATE INDEX "dynamic_fields_active_idx" ON "dynamic_fields" USING btree ("active");--> statement-breakpoint
CREATE UNIQUE INDEX "families_code_unique" ON "families" USING btree ("code");--> statement-breakpoint
CREATE INDEX "families_status_idx" ON "families" USING btree ("status");--> statement-breakpoint
CREATE INDEX "families_created_at_idx" ON "families" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "gotras_name_unique" ON "gotras" USING btree ("name");--> statement-breakpoint
CREATE INDEX "gotras_active_idx" ON "gotras" USING btree ("active");--> statement-breakpoint
CREATE INDEX "members_family_id_idx" ON "members" USING btree ("family_id");--> statement-breakpoint
CREATE UNIQUE INDEX "tehsils_name_unique" ON "tehsils" USING btree ("name");--> statement-breakpoint
CREATE INDEX "tehsils_active_idx" ON "tehsils" USING btree ("active");