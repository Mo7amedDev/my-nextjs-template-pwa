-- Add user metadata used by the credentials/JWT callbacks.
ALTER TABLE "public"."User" ADD COLUMN "role" TEXT NOT NULL DEFAULT 'USER';
ALTER TABLE "public"."User" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "public"."User" ADD COLUMN "updatedAt" TIMESTAMP(3);
UPDATE "public"."User" SET "updatedAt" = CURRENT_TIMESTAMP WHERE "updatedAt" IS NULL;
ALTER TABLE "public"."User" ALTER COLUMN "updatedAt" SET NOT NULL;

-- Add session timestamps without breaking existing rows.
ALTER TABLE "public"."Session" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "public"."Session" ADD COLUMN "updatedAt" TIMESTAMP(3);
UPDATE "public"."Session" SET "updatedAt" = CURRENT_TIMESTAMP WHERE "updatedAt" IS NULL;
ALTER TABLE "public"."Session" ALTER COLUMN "updatedAt" SET NOT NULL;

-- Add verification token timestamps without breaking existing rows.
ALTER TABLE "public"."VerificationToken" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "public"."VerificationToken" ADD COLUMN "updatedAt" TIMESTAMP(3);
UPDATE "public"."VerificationToken" SET "updatedAt" = CURRENT_TIMESTAMP WHERE "updatedAt" IS NULL;
ALTER TABLE "public"."VerificationToken" ALTER COLUMN "updatedAt" SET NOT NULL;

-- Add relation indexes for common adapter lookups and cascades.
CREATE INDEX "Account_userId_idx" ON "public"."Account"("userId");
CREATE INDEX "Session_userId_idx" ON "public"."Session"("userId");
