# 42-node-auth — JWT access + refresh (web + mobile)

A small Express + Mongoose demo that shows **secure JWT authentication** that works for:

| Client | How tokens travel |
|---|---|
| **Web browser** | `httpOnly` cookies (set automatically after login/refresh) |
| **Mobile app** | JSON body + `Authorization: Bearer <accessToken>` |

Same API for both. No two versions of the routes.

## What this demo teaches

1. **Access token** (short-lived, 15m) vs **refresh token** (longer-lived, 7d)
2. **Refresh rotation** — every refresh issues a new pair and invalidates the old refresh token
3. **Hashed refresh tokens in MongoDB** — the DB never stores the raw JWT (each token also has a unique `jti`)
4. **Dual delivery** — cookies for browsers, Bearer/JSON for mobile
5. bcrypt passwords, helmet, rate limiting on auth routes

## Setup

```bash
cd 42-node-auth
npm install
```

Copy `.env.example` to `.env` and fill in the values:

```bash
MONGODB_URL=mongodb://127.0.0.1:27017/42-node-auth
PORT=5000
ACCESS_TOKEN_SECRET=<random 32+ chars>
REFRESH_TOKEN_SECRET=<different random 32+ chars>
ACCESS_TOKEN_EXPIRES=15m
REFRESH_TOKEN_EXPIRES=7d
COOKIE_SECURE=false
COOKIE_SAMESITE=strict
```

Generate secrets with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Start the server:

```bash
npm run dev
```

## API

| Method | Path | Auth | Body | Success |
|---|---|---|---|---|
| POST | `/api/auth/register` | no | `name, email, password` | 201 `{ user }` |
| POST | `/api/auth/login` | no | `email, password` | 200 `{ user, accessToken, refreshToken }` + cookies |
| POST | `/api/auth/refresh` | no | `refreshToken?` (or cookie) | 200 `{ accessToken, refreshToken }` + cookies |
| POST | `/api/auth/logout` | yes | — | 200 + clears cookies |
| GET | `/api/auth/me` | yes | — | 200 `{ user, sessionId }` |
| GET | `/api/demo/protected` | yes | — | 200 `{ user }` |

Errors use `{ success: false, message | error }` with status `400` / `401` / `409` / `500`.

## Web flow (cookies)

```bash
# register + login (curl saves Set-Cookie into cj.txt)
curl -c cj.txt -X POST localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"A","email":"a@a.com","password":"secret12"}'

curl -c cj.txt -X POST localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"a@a.com","password":"secret12"}'

# cookies are sent automatically
curl -b cj.txt localhost:5000/api/auth/me
curl -b cj.txt -X POST localhost:5000/api/auth/refresh
curl -b cj.txt localhost:5000/api/demo/protected

# logout (session revoked + cookies cleared)
curl -b cj.txt -X POST localhost:5000/api/auth/logout
curl -b cj.txt localhost:5000/api/auth/me   # 401
```

In a real browser app you just call the API with `credentials: "include"` (if cross-origin) and never touch the tokens in JavaScript.

## Mobile flow (Bearer)

```bash
# login and keep the JSON tokens
curl -X POST localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"a@a.com","password":"secret12"}'

# use access token
curl localhost:5000/api/auth/me \
  -H "Authorization: Bearer $ACCESS_TOKEN"

# refresh -> save the NEW tokens (old refresh is now invalid)
curl -X POST localhost:5000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\":\"$REFRESH_TOKEN\"}"

# reusing the old refresh token must fail (401)
curl -X POST localhost:5000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\":\"$OLD_REFRESH_TOKEN\"}"

# logout
curl -X POST localhost:5000/api/auth/logout \
  -H "Authorization: Bearer $ACCESS_TOKEN"
```

Store tokens in secure mobile storage (Keychain / Keystore), not in plain files.

## Security notes

- **bcrypt** (cost 10) for passwords. **SHA-256** only for refresh-token lookup hashes.
- **Separate secrets** for access and refresh tokens.
- Refresh tokens are stored **hashed** in the `session` collection, never raw.
- **Rotation**: each `/refresh` replaces the stored hash. Reusing an old refresh token returns 401.
- **httpOnly cookies** block JavaScript from reading tokens (helps against XSS).
- **sameSite=strict** reduces CSRF risk for cookie-based clients.
- **helmet** sets safe HTTP headers; **express-rate-limit** slows brute-force attempts.
- Never log passwords or tokens.
- Set `COOKIE_SECURE=true` in production (HTTPS only).

## Project layout

```
index.js                 app bootstrap
models/                  user + session schemas
controllers/             register / login / refresh / logout / me
routes/                  URL → controller wiring
middlewares/             authenticate + rate limit
utils/                   token signing, sha256 hash, cookie helpers
```

## What we skipped on purpose

Email verification, password reset, OAuth, roles, Swagger, reuse-family kill-lists, Redis, and TypeScript. This lesson stays focused on **dual delivery + refresh rotation**.

Related demos: `31-auth-jwt` (basic JWT), `33-auth-refresh-token` (rotation + session store), `40-node-security` (helmet / rate limit).
