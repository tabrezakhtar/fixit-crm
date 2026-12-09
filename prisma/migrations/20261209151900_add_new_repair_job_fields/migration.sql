-- CreateEnum
CREATE TYPE "repair_job_priority" AS ENUM ('Low', 'Medium', 'High', 'Urgent');

-- AlterTable
ALTER TABLE "repair_jobs"
ADD COLUMN "priority" "repair_job_priority" NOT NULL DEFAULT 'Medium',
ADD COLUMN "estimated_cost_pence" INTEGER NOT NULL DEFAULT 0;

-- Add generated customer IDs for customers created by the repair job form.
CREATE SEQUENCE "customers_id_seq";
SELECT setval('"customers_id_seq"', COALESCE((SELECT MAX("id") FROM "customers"), 0) + 1, false);
ALTER TABLE "customers" ALTER COLUMN "id" SET DEFAULT nextval('"customers_id_seq"');
ALTER SEQUENCE "customers_id_seq" OWNED BY "customers"."id";
