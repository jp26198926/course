# 43-react-auth — secure login with React Router data mode

A small React + Vite frontend for the JWT backend in **`42-node-auth`**.

It shows how to:

1. Log in **securely** with **httpOnly cookies** (tokens never sit in JavaScript)
2. Keep the **session after a browser refresh (F5)**
3. Use **React Router data mode** (`loader`, `action`, `<Form>`)
4. Share auth state with **Context**

No CSS framework — plain HTML so the code stays easy to follow.

## Prerequisite

Start the API first (folder `42-node-auth`):

```bash
cd ../42-node-auth
npm install
# make sure .env has MONGODB_URL + secrets (see that project's README)
npm run dev
```

Backend runs on **http://localhost:5000**.

## Setup

```bash
cd 43-react-auth
npm install
npm run dev
```

Vite runs on **http://localhost:5173**.

## Why the session survives F5

```
Browser (5173)  --fetch /api/...-->  Vite proxy  -->  Express (5000)
                     cookies travel automatically
```

1. `vite.config.js` proxies `/api` to the backend → the browser sees **same-origin** requests.
2. After login the server sets **httpOnly cookies** (`accessToken`, `refreshToken`).
3. On every page load, `AuthContext` calls `GET /api/auth/me` and restores the user.
4. If the access cookie is older than ~15 minutes, it tries `POST /api/auth/refresh` once, then `/me` again.

JavaScript never reads or stores the tokens. That is the secure web pattern.

## Pages

| Path | Who | What it shows |
|---|---|---|
| `/` | everyone | Home |
| `/login` | guests | `<Form>` + `loginAction` |
| `/register` | guests | `<Form>` + `registerAction` |
| `/dashboard` | logged in | `dashboardLoader` calls a protected API |

Guards live in `src/layouts/Guest.jsx` and `Protected.jsx` (they use `useAuth()`).

## How the pieces talk

```
Login.jsx  --loginAction-->  POST /api/auth/login
    |
    |  useEffect(actionData.ok)
    v
AuthContext.login(user)  -->  Nav / Protected / Dashboard can read user
```

`registerAction` only creates the account. Then you log in on `/login`.

`dashboardLoader` is a data-mode loader: it calls `GET /api/demo/protected` with the cookie and `redirect("/login")` on 401.

## Try this flow

1. Register a new account
2. Login → you land on Dashboard
3. Press **F5** → still logged in
4. Logout → Nav shows Login/Register
5. Press **F5** on `/dashboard` → sent to `/login`

Open DevTools → Application → Cookies. You should see `accessToken` and `refreshToken` marked **HttpOnly**. Nothing in `localStorage`.

## Project layout

```
src/
  main.jsx              AuthProvider wraps RouterProvider
  router.jsx            createBrowserRouter (data mode)
  contexts/AuthContext.jsx
  layouts/              Root, Guest, Protected
  components/           Nav, RouteError
  pages/                Home, Login, Register, Dashboard
```

## Related demos

- `42-node-auth` — Express JWT API (cookies + Bearer + refresh rotation)
- `05-react/13-router2` — protected layout with router guards
- `05-react/19-ecommerce-reducer` — `<Form>` + `action` + `useActionData` pattern
- `14-ecommerce` — `createBrowserRouter` + loaders
