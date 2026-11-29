-- Teste grátis de 7 dias (1 por e-mail)
ALTER TYPE "SubscriptionStatus" ADD VALUE 'TRIAL';

ALTER TABLE "User" ADD COLUMN "trialStartedAt" TIMESTAMP(3),
ADD COLUMN "trialEndsAt" TIMESTAMP(3),
ADD COLUMN "trialKey" TEXT;

CREATE UNIQUE INDEX "User_trialKey_key" ON "User"("trialKey");
