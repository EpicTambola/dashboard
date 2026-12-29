# EpicTambola Portal

MERN app for users, tasks, daily game testing, certificates and email.
Roles: superadmin, admin, employee, tester, visitor.

## Run locally
Needs Node 22, MongoDB (local or Atlas) and a Tigris bucket (keep it private).

```bash
npm run install:all
cp server/.env.example server/.env     # fill it in
npm run seed:admin --prefix server     # creates the superadmin (or upgrades that email)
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

## Roles
- **superadmin:** everything, including admin and superadmin accounts.
- **admin:** the same sections, but cannot change admin or superadmin accounts, their tasks or certificates.

## Testing rules
- A test shows to a tester only from its start date for its total days.
- One submission per day: 1 to 3 screenshots (PNG, JPG, WEBP, GIF; 5 MB each), stars and bug text.
- **Approve** permanently deletes that day's screenshots and emails the tester. Download first if needed.
- **Mark as submitted** covers today or a past day; it counts as approved.
- A "day" follows `APP_TIMEZONE`.

Add a bucket lifecycle rule that deletes `pending/` objects after a day, to clear abandoned uploads.

## Email (Brevo)
Set `BREVO_API_KEY`, `EMAIL_FROM` and `EMAIL_FROM_NAME`. Every from address must be verified in Brevo.
`EMAIL_FROM` is used for automatic emails (approval, certificate, new user); the Email page lets you
choose another sender for each send. The free plan allows 300 emails a day.
"Onboarding" from the Email page creates a new password for each person.

## Changing things
| To | Edit |
|---|---|
| Add a page | new folder in `client/src/features`, one entry in `client/src/config/pages.js` |
| Add an API module | new folder in `server/src/modules`, one line in `server/src/app.js` |
| Add an email template | `server/src/modules/email/templates.js`, `EMAIL_TEMPLATES` on the client, `Recipients.jsx` |
| Change who can do what | `PERMISSIONS` in `server/src/config/constants.js`, `roles` in `pages.js` |
| Change colours, font, buttons | `client/src/styles/theme.css` |

## Security
Login only (no register), bcrypt, MongoDB-backed sessions, httpOnly SameSite cookies, login rate
limit, CSRF header check, input validation, Helmet, role checks on every route, private files with
short-lived links.
