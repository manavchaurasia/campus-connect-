# CampusConnect 500-User Seed Documentation

The script `src/config/seed500Users.js` idempotently generates and bulk-inserts **500** test user accounts into MongoDB without modifying or deleting legitimate user accounts.

## Role Distribution
- `student`: 400 (`CC26S001` – `CC26S400`, `@seed.tcsc.edu.in`)
- `faculty`: 40 (`CC26F001` – `CC26F040`, `faculty.001@seed.tcsc.edu.in` – `faculty.040@seed.tcsc.edu.in`)
- `club`: 20 (`CC26C001` – `CC26C020`, `club.001@seed.tcsc.edu.in` – `club.020@seed.tcsc.edu.in`)
- `placement`: 20 (`CC26P001` – `CC26P020`, `placement.001@seed.tcsc.edu.in` – `placement.020@seed.tcsc.edu.in`)
- `admin`: 20 (`CC26A001` – `CC26A020`, `admin.001@seed.tcsc.edu.in` – `admin.020@seed.tcsc.edu.in`)

## Password
- Passwords are hashed using `bcryptjs` (10 salt rounds).
- Override the test password with `SEED_TEST_PASSWORD` in your environment, or use the default test password `CampusTest@2026`.
- Do not expose these test credentials in the public frontend UI.

## Commands
- Insert missing seed accounts (idempotent): `npm run seed`
- Remove ONLY generated test accounts (`isSeedTestUser: true`): `npm run seed:cleanup`
