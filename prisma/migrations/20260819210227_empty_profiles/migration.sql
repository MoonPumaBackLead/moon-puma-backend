INSERT INTO "Profile" ("id", "userId")
SELECT
    gen_random_uuid(),
    u."id"
FROM "User" u
         LEFT JOIN "Profile" p ON p."userId" = u."id"
WHERE p."id" IS NULL;