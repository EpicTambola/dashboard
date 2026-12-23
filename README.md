# EpicTambola Portal

MERN app for users, tasks and daily QA testing. Roles: admin, employee, tester, visitor.

## Run locally
Needs Node 22+, MongoDB (local or Atlas) and a Tigris bucket (keep it private).

```bash
npm run install:all
cp server/.env.example server/.env     # fill it in
npm run seed:admin --prefix server     # creates the first admin
npm run setup:cors --prefix server     # lets the browser upload to the bucket
npm run dev:server                     # terminal 1
npm run dev:client                     # terminal 2, open http://localhost:5173
```

If `setup:cors` fails, add the rule in the Tigris dashboard: origin = your APP_ORIGIN,
methods GET and PUT, header content-type.

## Deploy
```bash
npm run install:all && npm run build && npm start
```
Express serves the built client, so there is one origin. Set `NODE_ENV=production`, an
`https` `APP_ORIGIN`, and `TRUST_PROXY=1` behind a proxy (without it, login cookies are not set).
Run `setup:cors` again with the production origin. Health check: `GET /healthz`.
After the first deploy, remove `ADMIN_PASSWORD` from the environment.

## Changing things
| To | Edit |
|---|---|
| Add a page | new folder in `client/src/features`, one line in `client/src/config/pages.js` |
| Add an API module | new folder in `server/src/modules`, one line in `server/src/app.js` |
| Add a testing section | `TEST_TYPES` in both `constants.js` files |
| Change who can do what | `PERMISSIONS` in `server/src/config/constants.js`, `roles` in `pages.js` |
| Change dashboard numbers | `server/src/modules/stats/stats.routes.js` |
| Change colours, font, buttons | `client/src/styles/theme.css` (Tailwind) |
| Change the brand name or logo | `BRAND` in `client/src/config/constants.js` |

## Testing rules
- A test shows to a tester only from its start date for its total days.
- One submission per day. Only today's form is open; missed days cannot be filled later.
- A "day" follows `APP_TIMEZONE`. An upload begun before midnight has 30 minutes to be submitted.
- Videos are stored as `videos/<assignmentId>/day<N>-<userId>.mp4`. The folder stops two tests
  from overwriting each other.

## Upload flow
Server issues a 15-minute signed URL, browser uploads to `pending/`, server checks size and MP4
header, then moves the file to its final name. Add a bucket lifecycle rule that deletes
`pending/` objects after a day, to clear abandoned uploads.

## Security
Login only (no register), bcrypt, MongoDB-backed sessions, httpOnly SameSite cookies, session
regeneration on login, login rate limit, CSRF header check, input validation, Helmet CSP,
role checks on every route. Password reset, role change or disabling signs the user out.

## Videos and manual marks
Under Testing, open a tester's days to watch, download (`day<N>-<userId>.mp4`) or delete a video.
Deleting keeps the rating and bug text. **Mark as submitted** covers a day that is today or past.

## Certificates
Admins award them from Users, a finished task, or a tester under Testing (PNG or JPEG, up to 5 MB).
Each user sees and downloads their own on Profile. Files are private; links expire after 10 minutes.
