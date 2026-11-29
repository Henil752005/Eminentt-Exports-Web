# Product catalogue and admin setup

This application uses Node.js 22.5+ with SQLite, backed by a local database file and image files on the server. Keep the `data/` directory and `public/uploads/` on persistent storage and include them in backups. Deploy on a persistent, single-instance Node host with a writable disk. Serverless hosting with ephemeral filesystems needs a managed SQL database and object storage adapter before deployment.

## Create the admin login

1. Copy `.env.example` to `.env.local`.
2. Run `npm run admin:hash` and choose a strong password. Copy the printed `ADMIN_PASSWORD_HASH` and `SESSION_SECRET` values into `.env.local`; set `ADMIN_EMAIL` to the admin email.
3. Keep `.env.local` private. Do not commit it or expose these values in `NEXT_PUBLIC_*` variables.
4. Restart the application and open `/admin`.

The dashboard is disabled until all three environment values are set. Login is limited to five failed attempts per 15 minutes. Admin sessions are signed, HttpOnly, Secure in production, SameSite Strict, and expire after eight hours.

## Catalogue data

On first server start, the existing eight product categories, their current descriptions, imagery, application tags, and subcategories are copied into `data/catalogue.sqlite`. This is a one-time seed; future public catalogue pages read from SQLite. No individual product records are seeded because the project contains no verified individual product records.

Product image uploads accept JPG, PNG, and WebP files up to 5 MB each. Files are stored under `public/uploads/catalogue/` and must be backed up with the database.
