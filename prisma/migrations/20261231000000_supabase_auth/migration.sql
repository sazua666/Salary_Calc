-- Links an account to its Supabase Auth user. Passwords now live in Supabase Auth.
-- "passwordHash" stays, so no data is dropped, but new accounts leave it empty.
ALTER TABLE "User" ADD COLUMN "authId" UUID;
ALTER TABLE "User" ALTER COLUMN "passwordHash" DROP NOT NULL;
CREATE UNIQUE INDEX "User_authId_key" ON "User"("authId");
