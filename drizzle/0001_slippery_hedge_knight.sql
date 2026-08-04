ALTER TABLE "classifications" ADD COLUMN "status" text DEFAULT 'draft' NOT NULL;--> statement-breakpoint
ALTER TABLE "price_observations" ADD COLUMN "source_ids" jsonb DEFAULT '[]'::jsonb NOT NULL;