CREATE TABLE "delivery_jobs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"registration_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"lease_until" timestamp with time zone,
	"lease_token" uuid,
	"completed_at" timestamp with time zone,
	"failed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "registrations" (
	"id" uuid PRIMARY KEY NOT NULL,
	"idempotency_key" uuid NOT NULL,
	"request_hash" text NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"institution" text NOT NULL,
	"event_id" text NOT NULL,
	"consent" boolean NOT NULL,
	"consent_version" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sheet_row" integer GENERATED ALWAYS AS IDENTITY (sequence name "registrations_sheet_row_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 2 CACHE 1),
	"upload_token_hash" text NOT NULL,
	"upload_expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "registration_uploads" (
	"key" text PRIMARY KEY NOT NULL,
	"registration_id" uuid NOT NULL,
	"size" integer NOT NULL,
	"completed_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "delivery_jobs" ADD CONSTRAINT "delivery_jobs_registration_id_registrations_id_fk" FOREIGN KEY ("registration_id") REFERENCES "public"."registrations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "registration_uploads" ADD CONSTRAINT "registration_uploads_registration_id_registrations_id_fk" FOREIGN KEY ("registration_id") REFERENCES "public"."registrations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "delivery_registration_kind_unique" ON "delivery_jobs" USING btree ("registration_id","kind");--> statement-breakpoint
CREATE INDEX "delivery_due_index" ON "delivery_jobs" USING btree ("next_attempt_at");--> statement-breakpoint
CREATE UNIQUE INDEX "registrations_idempotency_unique" ON "registrations" USING btree ("idempotency_key");--> statement-breakpoint
CREATE UNIQUE INDEX "registrations_email_event_unique" ON "registrations" USING btree ("email","event_id");