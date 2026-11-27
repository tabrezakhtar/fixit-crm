-- CreateEnum
CREATE TYPE "repair_job_status" AS ENUM ('In Progress', 'Awaiting Diagnosis', 'Awaiting Parts', 'Awaiting Approval', 'Ready for Collection', 'Overdue');

-- CreateEnum
CREATE TYPE "appointment_status" AS ENUM ('Confirmed', 'Drop-off', 'Collection');

-- CreateEnum
CREATE TYPE "quote_status" AS ENUM ('Draft', 'Sent', 'Accepted', 'Declined', 'Expired');

-- CreateEnum
CREATE TYPE "invoice_status" AS ENUM ('Draft', 'Sent', 'Partially paid', 'Paid', 'Overdue', 'Void');

-- CreateEnum
CREATE TYPE "payment_method" AS ENUM ('Cash', 'Card', 'Bank transfer', 'Other');

-- CreateTable
CREATE TABLE "customers" (
    "id" BIGINT NOT NULL,
    "first_name" VARCHAR(100) NOT NULL,
    "last_name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(30),
    "company" VARCHAR(255),
    "address_line1" VARCHAR(255),
    "address_line2" VARCHAR(255),
    "city" VARCHAR(100),
    "county" VARCHAR(100),
    "postcode" VARCHAR(20),
    "country" VARCHAR(100) DEFAULT 'United Kingdom',
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "technicians" (
    "id" BIGSERIAL NOT NULL,
    "first_name" VARCHAR(100) NOT NULL,
    "last_name" VARCHAR(100) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "technicians_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "repair_jobs" (
    "id" BIGSERIAL NOT NULL,
    "reference" VARCHAR(30) NOT NULL,
    "customer_id" BIGINT NOT NULL,
    "equipment" VARCHAR(255) NOT NULL,
    "issue" TEXT NOT NULL,
    "status" "repair_job_status" NOT NULL DEFAULT 'Awaiting Diagnosis',
    "technician_id" BIGINT,
    "date_received" DATE NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "repair_jobs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotes" (
    "id" BIGSERIAL NOT NULL,
    "reference" VARCHAR(30) NOT NULL,
    "customer_id" BIGINT NOT NULL,
    "repair_job_id" BIGINT,
    "status" "quote_status" NOT NULL DEFAULT 'Draft',
    "issued_at" DATE NOT NULL,
    "valid_until" DATE NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "quotes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quote_items" (
    "id" BIGSERIAL NOT NULL,
    "quote_id" BIGINT NOT NULL,
    "description" VARCHAR(255) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price_pence" INTEGER NOT NULL,

    CONSTRAINT "quote_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoices" (
    "id" BIGSERIAL NOT NULL,
    "reference" VARCHAR(30) NOT NULL,
    "customer_id" BIGINT NOT NULL,
    "repair_job_id" BIGINT,
    "status" "invoice_status" NOT NULL DEFAULT 'Draft',
    "issued_at" DATE NOT NULL,
    "due_at" DATE NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invoice_items" (
    "id" BIGSERIAL NOT NULL,
    "invoice_id" BIGINT NOT NULL,
    "description" VARCHAR(255) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price_pence" INTEGER NOT NULL,

    CONSTRAINT "invoice_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "payments" (
    "id" BIGSERIAL NOT NULL,
    "invoice_id" BIGINT NOT NULL,
    "amount_pence" INTEGER NOT NULL,
    "method" "payment_method" NOT NULL,
    "reference" VARCHAR(100),
    "paid_at" DATE NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "inventory_items" (
    "id" BIGSERIAL NOT NULL,
    "sku" VARCHAR(40) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "category" VARCHAR(100) NOT NULL,
    "supplier" VARCHAR(255) NOT NULL,
    "quantity_on_hand" INTEGER NOT NULL,
    "reorder_level" INTEGER NOT NULL,
    "unit_cost_pence" INTEGER NOT NULL,
    "location" VARCHAR(100),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "inventory_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "appointments" (
    "id" BIGSERIAL NOT NULL,
    "customer_id" BIGINT NOT NULL,
    "technician_id" BIGINT,
    "scheduled_at" TIMESTAMPTZ(6) NOT NULL,
    "repair_type" VARCHAR(255) NOT NULL,
    "status" "appointment_status" NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "appointments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "technicians_last_name_first_name_idx" ON "technicians"("last_name", "first_name");

-- CreateIndex
CREATE UNIQUE INDEX "repair_jobs_reference_key" ON "repair_jobs"("reference");

-- CreateIndex
CREATE INDEX "repair_jobs_customer_id_date_received_idx" ON "repair_jobs"("customer_id", "date_received");

-- CreateIndex
CREATE INDEX "repair_jobs_technician_id_status_idx" ON "repair_jobs"("technician_id", "status");

-- CreateIndex
CREATE INDEX "repair_jobs_status_date_received_idx" ON "repair_jobs"("status", "date_received");

-- CreateIndex
CREATE UNIQUE INDEX "quotes_reference_key" ON "quotes"("reference");

-- CreateIndex
CREATE INDEX "quotes_customer_id_issued_at_idx" ON "quotes"("customer_id", "issued_at");

-- CreateIndex
CREATE INDEX "quotes_repair_job_id_idx" ON "quotes"("repair_job_id");

-- CreateIndex
CREATE INDEX "quotes_status_valid_until_idx" ON "quotes"("status", "valid_until");

-- CreateIndex
CREATE INDEX "quote_items_quote_id_idx" ON "quote_items"("quote_id");

-- CreateIndex
CREATE UNIQUE INDEX "invoices_reference_key" ON "invoices"("reference");

-- CreateIndex
CREATE INDEX "invoices_customer_id_issued_at_idx" ON "invoices"("customer_id", "issued_at");

-- CreateIndex
CREATE INDEX "invoices_repair_job_id_idx" ON "invoices"("repair_job_id");

-- CreateIndex
CREATE INDEX "invoices_status_due_at_idx" ON "invoices"("status", "due_at");

-- CreateIndex
CREATE INDEX "invoice_items_invoice_id_idx" ON "invoice_items"("invoice_id");

-- CreateIndex
CREATE INDEX "payments_invoice_id_paid_at_idx" ON "payments"("invoice_id", "paid_at");

-- CreateIndex
CREATE UNIQUE INDEX "inventory_items_sku_key" ON "inventory_items"("sku");

-- CreateIndex
CREATE INDEX "inventory_items_category_name_idx" ON "inventory_items"("category", "name");

-- CreateIndex
CREATE INDEX "inventory_items_quantity_on_hand_reorder_level_idx" ON "inventory_items"("quantity_on_hand", "reorder_level");

-- CreateIndex
CREATE INDEX "appointments_scheduled_at_idx" ON "appointments"("scheduled_at");

-- CreateIndex
CREATE INDEX "appointments_customer_id_scheduled_at_idx" ON "appointments"("customer_id", "scheduled_at");

-- AddForeignKey
ALTER TABLE "repair_jobs" ADD CONSTRAINT "repair_jobs_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "repair_jobs" ADD CONSTRAINT "repair_jobs_technician_id_fkey" FOREIGN KEY ("technician_id") REFERENCES "technicians"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_repair_job_id_fkey" FOREIGN KEY ("repair_job_id") REFERENCES "repair_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quote_items" ADD CONSTRAINT "quote_items_quote_id_fkey" FOREIGN KEY ("quote_id") REFERENCES "quotes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_repair_job_id_fkey" FOREIGN KEY ("repair_job_id") REFERENCES "repair_jobs"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invoice_items" ADD CONSTRAINT "invoice_items_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "payments" ADD CONSTRAINT "payments_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "invoices"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_technician_id_fkey" FOREIGN KEY ("technician_id") REFERENCES "technicians"("id") ON DELETE SET NULL ON UPDATE CASCADE;
