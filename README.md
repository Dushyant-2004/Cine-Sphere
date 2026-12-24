# CineSphere 3D

*Step into the movie experience.*

CineSphere is a portfolio cinema booking application. All films, performers, venues and listings are fictional. Customers can browse films, compare showtimes, explore the auditorium, hold seats and complete a simulated payment. Confirmed bookings have a QR ticket and remain in booking history. All prices are in INR.

## Run on Windows

Use Node.js 22 LTS (22.13 or later) with npm, PowerShell and MongoDB Community Server. A standalone MongoDB server is sufficient. The application also accepts a MongoDB connection URI for a hosted development database.

For a catalog preview, run the following from the project directory with no environment file.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [CineSphere on localhost](http://localhost:3000). Preview mode includes search, the movie assistant, upcoming shows, interactive seat selection and the optional 3D auditorium. Account creation and persistent booking require the following setup.

### Enable accounts and booking

Start your installed MongoDB service, or run a standalone instance in a separate PowerShell window with the MongoDB `bin` directory on PATH.

```powershell
$cinemaData = Join-Path $env:LOCALAPPDATA 'CineSphere\mongo-data'
New-Item -ItemType Directory -Force $cinemaData | Out-Null
mongod --dbpath "$cinemaData" --bind_ip 127.0.0.1 --port 27017
```

From the project directory, create your local configuration once. These commands preserve an existing environment file and generate a fresh session secret without printing it.

```powershell
if (!(Test-Path -LiteralPath .env.local)) {
    $sessionSecret = node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))"
    $template = [IO.File]::ReadAllText((Resolve-Path .env.example))
    [IO.File]::WriteAllText((Join-Path $PWD '.env.local'), $template.Replace('NEXTAUTH_SECRET=', "NEXTAUTH_SECRET=$sessionSecret"))
    Remove-Variable sessionSecret
}
npm.cmd ci
npm.cmd run seed
npm.cmd run dev
```

Restart the app after changing environment variables. Use the origin configured in `NEXTAUTH_URL` when opening the app.

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Development database. The example uses `mongodb://127.0.0.1:27017/cinesphere`. Omitting the variable enables catalog preview. |
| `NEXTAUTH_URL` | App origin, normally `http://localhost:3000`. |
| `NEXTAUTH_SECRET` | Random server-side session secret, at least 32 characters. Required for accounts. |
| `HOLD_MINUTES` | Hold duration, 1–30 minutes. Defaults to 5 and never extends beyond show start. |
| `OPENAI_API_KEY` | Optional OpenAI API key for server-side recommendations. |
| `AI_MODEL` | Optional model ID available to your account with Chat Completions and JSON-object output. Both AI variables must be configured to call the provider. |

### Seed behavior

The development seed inserts missing fictional movies, cinemas and screens using stable identifiers. It preserves existing catalog edits. Each run considers the next five calendar days in Asia/Kolkata, with four show slots per demo screen per day. It skips duplicate slots, overlapping schedules, inactive venues and screens, and unavailable films. It preserves users, holds, payments and booking history. Seed again when the schedule needs more future dates.

### Accounts and development admin

Register at `/register`. Registration assigns the customer role. To grant admin access to an existing account, run this local CLI with your registered address.

```powershell
$adminEmail = Read-Host 'Registered development email'
npm.cmd run admin -- "$adminEmail"
```

Reload the app and open `/admin`. The development CLI and seed reject `NODE_ENV=production`. There are no default credentials. Admin authorization is checked against the current database role.

## Try a booking

1. Open a film, choose a date and select a cinema showtime. All displayed times use IST.
2. Select up to eight seats with the keyboard-accessible 2D map or the optional 3D view. Both use the same selection.
3. Sign in, then choose **Hold seats & review**. The server checks inventory and calculates the price. Review the seats, total and expiry.
4. Choose **Simulate success** or **Simulate failure**. Success confirms the booking. Failure records the failed payment and releases the seats.
5. Open **My tickets** for history, including failed and expired checkouts. A confirmed ticket includes an opaque booking reference in its QR.
6. Customers can cancel their own active hold or confirmed booking before the show starts. Cancellation releases seats and voids the simulated payment. No money changes hands.

## Data and concurrency

Movies, cinemas, users and screens have separate Mongoose models. A screen document embeds its show schedule. Each show stores its own layout, integer seat price in paise, title, venue, timing, holds and bookings. Each booking includes its simulated payment outcome. This keeps financial and seat state in one atomic write. Schema indexes cover unique catalog IDs, user email, show IDs, ticket ownership and booking references.

Mutations read the screen, validate against its current state and save with Mongoose optimistic concurrency. A competing change invalidates the version predicate. The operation then reloads the screen and repeats its checks, with a bounded retry limit. The same mechanism serializes overlap checks within a screen. Expiry is evaluated at read and mutation time, independently of cleanup jobs. Duplicate hold requests from the same user and request ID resolve to the same server-generated booking reference. Payment retries return the existing terminal result.

A show snapshots its layout, names and price. Changing the screen layout affects future shows created from that screen. A show with booking history cannot be rescheduled or repriced. Active confirmed bookings and live holds block show deactivation. No MongoDB replica set or multi-document booking transaction is required for this model.

## Movie assistant

`/assistant` accepts a short preference and returns linked entries from the current active catalog. The optional provider receives the prompt and limited catalog metadata. The server discards unknown IDs, deduplicates results and renders metadata from the application. Missing configuration, provider errors, timeouts or unusable output select the labeled deterministic fallback. The fallback ranks title, language, genre and synopsis matches. Registration, login and assistant endpoints have process-local request limits.

## Code map

| Location | Responsibility |
| --- | --- |
| `app/` | App Router pages, layout, loading and error UI, auth and JSON route handlers |
| `components/` | Discovery, movie cards, login, seat selection, checkout and admin forms |
| `components/three/` | On-demand React Three Fiber auditorium and seat picking |
| `lib/db.ts`, `lib/validation.ts` | Mongoose connections, schemas, indexes, environment and input validation |
| `lib/booking.ts`, `lib/admin.ts` | Seat holds, payment transitions, history and catalog administration |
| `lib/auth.ts`, `lib/ai.ts` | NextAuth credentials sessions with bcrypt, recommendation provider and fallback |
| `scripts/`, `tests/` | Development seed, admin promotion, Node test suites |
| `public/art/` | Local fictional film artwork |

The frontend uses Next.js App Router, React, TypeScript, Framer Motion, Tailwind utilities and project CSS. Three.js renders simple local geometry on demand. Lucide supplies interface icons and `qrcode` renders demo tickets.

## Checks

```powershell
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd start
```

The default test run exercises server price calculation, invalid seats, hold expiry, payment transitions, ownership and catalog-grounded recommendations. The two live integration tests are opt-in. Use a dedicated development database and start the app against that same database before running these in another terminal.

```powershell
$env:MONGODB_URI = 'mongodb://127.0.0.1:27017/cinesphere_test'
$env:TEST_MONGO = '1'
$env:TEST_APP_URL = 'http://localhost:3000'
npm.cmd test
```

The database suite races customers for the same seat and retries confirmation. The HTTP suite registers two temporary customers, signs in through NextAuth, exercises API authorization and customer isolation, checks ticket QR rendering, and simulates failure and cancellation. Tests remove their generated fixtures. Set `MONGODB_URI` to the test database in the app process as well. Leave `NEXTAUTH_URL` and `TEST_APP_URL` on the same origin.

## Artwork

The built-in image generator produced the local space-exploration still in `public/art/ember.webp` and a triptych cropped into `neon.webp`, `road.webp` and `pines.webp`. The featured prompt specified a lone explorer on the right of rust-orange dunes, a luminous setting sun and dark mountains, with analog cinematic lighting. The triptych prompt specified a neon-lit city courier, friends on a turquoise road-trip car and a misty forest lake. `dawn.webp` is an original geometric landscape created for this project. Film names and typographic treatments are local. Seed films do not have trailers. Admins can supply an HTTPS trailer URL for a film they manage.

## Demo limits

- Screen documents grow with show and booking history. A high-volume deployment needs partitioning or archiving before reaching MongoDB document limits, pagination, monitoring, backups and load testing.
- The admin UI is designed for a small operator team. Simultaneous changes across separate catalog collections require additional coordination before operating a real venue.
- Shared rate limiting, account recovery, email verification, operational auditing and accessibility testing with assistive technology would be needed before a public release.
- This demo simulates payment and cancellation. Live charging, refunds, provider webhooks, signed admission validation and real cinema catalog feeds require separate integrations.
- The optional AI provider requires your own credentials. The rest of the app works without them.

#   C i n e - S p h e r e  
 