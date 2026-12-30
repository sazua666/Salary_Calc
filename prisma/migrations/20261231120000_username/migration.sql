-- A display name for each account. Existing accounts keep it empty until the owner chooses one.
ALTER TABLE "User" ADD COLUMN "username" VARCHAR(30);
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
