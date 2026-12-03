-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Country" AS ENUM ('india', 'usa', 'uk');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('USER', 'ADMIN');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "role" "UserRole" NOT NULL DEFAULT 'USER',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaxConfiguration" (
    "id" TEXT NOT NULL,
    "country" "Country" NOT NULL,
    "taxYear" VARCHAR(7) NOT NULL,
    "version" INTEGER NOT NULL,
    "sourceName" VARCHAR(120) NOT NULL,
    "sourceUrl" VARCHAR(500) NOT NULL,
    "effectiveFrom" DATE NOT NULL,
    "lastReviewed" DATE NOT NULL,
    "settings" JSONB NOT NULL,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "retiredAt" TIMESTAMP(3),

    CONSTRAINT "TaxConfiguration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TaxBracket" (
    "id" TEXT NOT NULL,
    "ruleId" TEXT NOT NULL,
    "profile" VARCHAR(32) NOT NULL,
    "lowerBound" DECIMAL(15,2) NOT NULL,
    "upperBound" DECIMAL(15,2),
    "rate" DECIMAL(7,6) NOT NULL,

    CONSTRAINT "TaxBracket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SalaryCalculation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "ruleId" TEXT NOT NULL,
    "requestId" UUID NOT NULL,
    "country" "Country" NOT NULL,
    "taxYear" VARCHAR(7) NOT NULL,
    "profile" VARCHAR(32) NOT NULL,
    "inputAmount" DECIMAL(15,2) NOT NULL,
    "netAnnual" DECIMAL(15,2) NOT NULL,
    "input" JSONB NOT NULL,
    "result" JSONB NOT NULL,
    "notes" VARCHAR(500),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SalaryCalculation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RateLimitBucket" (
    "key" CHAR(64) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "hits" INTEGER NOT NULL,

    CONSTRAINT "RateLimitBucket_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "TaxConfiguration_country_taxYear_version_key" ON "TaxConfiguration"("country", "taxYear", "version");

-- CreateIndex
CREATE UNIQUE INDEX "TaxBracket_ruleId_profile_lowerBound_key" ON "TaxBracket"("ruleId", "profile", "lowerBound");

-- CreateIndex
CREATE INDEX "SalaryCalculation_userId_createdAt_id_idx" ON "SalaryCalculation"("userId", "createdAt", "id");

-- CreateIndex
CREATE INDEX "SalaryCalculation_userId_country_taxYear_createdAt_id_idx" ON "SalaryCalculation"("userId", "country", "taxYear", "createdAt", "id");

-- CreateIndex
CREATE INDEX "SalaryCalculation_ruleId_idx" ON "SalaryCalculation"("ruleId");

-- CreateIndex
CREATE UNIQUE INDEX "SalaryCalculation_userId_requestId_key" ON "SalaryCalculation"("userId", "requestId");

-- CreateIndex
CREATE INDEX "RateLimitBucket_expiresAt_idx" ON "RateLimitBucket"("expiresAt");

-- AddForeignKey
ALTER TABLE "TaxBracket" ADD CONSTRAINT "TaxBracket_ruleId_fkey" FOREIGN KEY ("ruleId") REFERENCES "TaxConfiguration"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalaryCalculation" ADD CONSTRAINT "SalaryCalculation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SalaryCalculation" ADD CONSTRAINT "SalaryCalculation_ruleId_fkey" FOREIGN KEY ("ruleId") REFERENCES "TaxConfiguration"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- One active rule version per country and tax year.
CREATE UNIQUE INDEX "TaxConfiguration_active_key" ON "TaxConfiguration"("country", "taxYear") WHERE "retiredAt" IS NULL;

ALTER TABLE "TaxBracket" ADD CONSTRAINT "TaxBracket_bounds_check" CHECK ("lowerBound" >= 0 AND ("upperBound" IS NULL OR "upperBound" > "lowerBound") AND "rate" BETWEEN 0 AND 1);
ALTER TABLE "TaxConfiguration" ADD CONSTRAINT "TaxConfiguration_positive_version_check" CHECK ("version" > 0);
