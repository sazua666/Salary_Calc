CREATE TABLE "ProfessionalTax" (
    "id" TEXT NOT NULL,
    "ruleId" TEXT NOT NULL,
    "state" VARCHAR(60) NOT NULL,
    "basis" VARCHAR(16) NOT NULL,
    "slabs" JSONB NOT NULL,
    "womenSlabs" JSONB,
    "sourceUrl" VARCHAR(500),

    CONSTRAINT "ProfessionalTax_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProfessionalTax_ruleId_state_key" ON "ProfessionalTax"("ruleId", "state");

ALTER TABLE "ProfessionalTax" ADD CONSTRAINT "ProfessionalTax_ruleId_fkey" FOREIGN KEY ("ruleId") REFERENCES "TaxConfiguration"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- With no policies, only the app, which owns the table, can read or change it.
ALTER TABLE "ProfessionalTax" ENABLE ROW LEVEL SECURITY;
