This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


# =========================== BACKUP DATABASE (.DUMP) GUID FROM DOCKER ===============================

#       docker exec -i shared-postgres pg_dump -U SIMO -F c learnpilotai-db-v1 > backup.dump 

# =========================== How to Restore the Backup Later ========================================

#       Optional: Create a clean database first if needed
#       docker exec -i shared-postgres createdb -U SIMO learnpilotai-db-v1-restored

#       Restore the dump file into the database
#       docker exec -i shared-postgres pg_restore -U SIMO -d learnpilotai-db-v1-restored < backup.dump




# ========================== BACKUP FROM LAPTOP ========================================================

#       pg_dump -h localhost -p 5432 -U <USER_NAME,e.g:SIMO> -F c -d <DATABASE_NAME,e.g:learnpilotai-db-v1> -f backup.dump

# ========================== How to Restore Directly on Your Laptop ============================

#       pg_restore -h localhost -p 5432 -U <USER_NAME,e.g:SIMO> -d <DATABASE_NAME,e.g:learnpilotai-db-v1> backup.dump



# ===========================  REMOVE DATABASE AND CREATE NEW ONE IN LAPTOP  =======================

#       dropdb -h localhost -p 5432 -U <USER_NAME,e.g:SIMO> <DATABASE_NAME,e.g:learnpilotai-db-v1>
#       createdb -h localhost -p 5432 -U <USER_NAME,e.g:SIMO> <DATABASE_NAME,e.g:learnpilotai-db-v1>