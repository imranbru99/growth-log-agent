# Height Book

Height Book is a household notebook. A parent logs a child's height in centimeters and weight in kilograms. Each later entry shows what was gained or lost versus the previous entry for that child.

**Share the book with a clinician.** Height Book does not calculate clinical percentiles and it does not diagnose growth disorders.

The only job type is `GROWTH_DELTA`. `deltaEnabled` controls that job. When the flag is on, the job rewrites stored changes from the dates in order. When it is off, the job records a skip and leaves stored changes unchanged. Saving an entry still writes the comparison so the page stays honest.

Staff can run the office. Staff cannot edit roles and cannot delete accounts. Those two permissions stay with admins.

The seeded book uses two dates: 14 February 2026 and 22 August 2026. Lina gained height and weight. Nico gained height and lost a little weight. Both phrases are arithmetic, not findings.

Website: https://imrandev.bd

## Features

- **Children.** A chapter for each child: given name, family name, the name you use at home, and a birth date.
- **Measures.** Height in centimeters and weight in kilograms, on a calendar date, with a short note about shoes or clothes.
- **Gained or lost.** Each later entry is compared with the previous one for that child. The page says gained, lost, or unchanged.
- **GROWTH_DELTA.** A job rewrites stored changes for a child. The deltaEnabled flag can pause that rewrite without erasing the book.
- **CSV.** Download the dates, numbers, and change words for your household, or, with permission, for every book.
- **Roles.** Admin, staff, and household. Staff cannot edit roles and cannot delete users.

## Stack

Next.js 15, TypeScript, Tailwind CSS, Prisma, SQLite, bcryptjs, and jose. Roles and a Job table are included.

## Setup

```bash
cd apps/growth-log-agent
npm install
npx prisma migrate dev
npm run db:seed
npm run build
npm run jobs
```

`npm run jobs` processes due `GROWTH_DELTA` rows from the command line. The office jobs page can do the same.

## Logins

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@heightbook.test | Admin12345! |
| Staff | staff@heightbook.test | Staff12345! |
| Household | user@heightbook.test | User12345! |

## Pages

Public: `/`, `/about`, `/features`, `/pricing`, `/blog`, `/blog/[slug]`, `/contact`, `/privacy`, `/terms`, `/login`, `/register`, `/faq`, `/how-it-works`, `/disclaimer`, `/tape`, `/household`, `/ledger`, `/accessibility`, `/server-error`.

Desk: `/dashboard`, `/book`, `/children`, `/children/new`, `/children/[id]`, `/children/[id]/edit`, `/measures`, `/measures/new`, `/measures/[id]`, `/measures/[id]/edit`, `/changes`, `/timeline`, `/export`, `/guide`, `/notifications`, `/profile`, `/settings`.

Office: `/admin`, `/admin/children`, `/admin/children/new`, `/admin/children/[id]`, `/admin/measures`, `/admin/measures/new`, `/admin/measures/[id]`, `/admin/measures/[id]/edit`, `/admin/users`, `/admin/users/new`, `/admin/users/[id]`, `/admin/roles`, `/admin/roles/[id]`, `/admin/permissions`, `/admin/jobs`, `/admin/jobs/[id]`, `/admin/audit`, `/admin/settings`, `/admin/blog`, `/admin/blog/new`, `/admin/blog/[id]`, `/admin/contacts`, `/admin/contacts/[id]`, `/admin/notifications`, `/admin/testimonials`, `/admin/pricing`, `/admin/media`.

Also `/forbidden` and CSV at `/api/measures/export`. There is no `/500` route.

## Contact

Imran Ahmed  
Email: me@imrandev.bd  
GitHub: https://github.com/imranbru99
