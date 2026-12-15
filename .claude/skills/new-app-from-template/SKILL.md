---
name: new-app-from-template
description: How to turn this Next.js PWA template into a new app. Use whenever you are asked to build, scaffold or customize an app in a fresh clone of this template (dashboard, auth, Prisma schema, server actions, API routes, AI chat UI, file uploads, i18n).
---

# Building a new app from this template

The template is already wired: Next.js 16 (App Router, Turbopack), TypeScript, Tailwind v4 + shadcn/ui,
next-intl (en/fr/ar), next-themes, NextAuth v4 (credentials + Google, JWT), Prisma 7 + PostgreSQL (pg adapter),
Cloudflare R2 uploads, Resend email, Serwist PWA, Docker. **Do not re-install or re-configure these. Start building.**

Package manager is **pnpm**. Path alias: `@/` = `src/`.

## 1. Setup is the user's job; start building

The user clones the repo, installs, fills `.env` and runs the first migration themselves. Do not ask for secrets or
edit `.env*`. Begin with the app itself. Do the cheap rebrand pass early: `package.json` name, `public/manifest.json`
(still says "Wood Stock Marrakech"), `metadata` in `src/app/[locale]/layout.tsx`, the "My Logo" text in `header.tsx`
and `dashboard-sidebar.tsx`, `public/nextjs-icon.png`, `public/icons/*`.
After editing `prisma/schema.prisma`, tell the user to run `pnpm exec prisma migrate dev --name <change>`
(or run it if the database is reachable).

## 2. What to keep, what to change, what to delete

**Keep untouched (shared infrastructure):**
- `src/components/demo-dashboard/layout.tsx`, `SidebareWrapper.tsx`, `header.tsx`, `src/app/providers/sidebarProvider.tsx`
  and `src/app/[locale]/demo-dashboard/layout.tsx`. All dashboards share this shell.
- `src/components/viewport-sync.tsx` and the `.app-viewport-height` utility in `globals.css` (mobile keyboard-safe height).
  Never use `h-screen`/`100vh` or `position: fixed` for page-level sizing; fill the shell with `flex-1 min-h-0`.
- `src/lib/auth/*`, `src/app/api/auth/*`, `src/proxy.ts`, `src/lib/prisma.ts`, `src/lib/file/*`, `src/i18n/*`, `src/app/sw.ts`.

**Customize** (content of shared components, not their structure):
- Sidebar items: edit only the `links` array in `src/components/demo-dashboard/nav-links.tsx` and the ui like grouping section of links together.
  (`label`, `href`, lucide `icon`, `color`). Use i18n keys for labels if the app is multilingual.
- Logo/title: `header.tsx` (`Logo`) and the two sidebars in `dashboard-sidebar.tsx`.
- `prisma/schema.prisma`: keep the `User`, `Account`, `Session`, `VerificationToken` models (NextAuth needs them;
  `User.role` is a string, default `"USER"`, admin = `"ADMIN"`). Add your models next to them and relate to `User`.
- Landing page: `src/app/[locale]/(public)/page.tsx` is a demo; replace it.
- Translations: `src/messages/{en,fr,ar}.json` (only `HomePage` exists). Add keys to every locale you support.
  Locales live in `src/i18n/routing.ts`. Use `Link`/`useRouter` from `@/i18n/createNavigation` for locale-aware links.

**Delete freely** (demo only): every folder in `src/app/[locale]/demo-dashboard/` except `layout.tsx`, then
`src/components/demo-dashboard/{cards,pagination,search}.tsx`, `src/lib/demo-data/`, `src/actions/demo-action.ts`,
`src/actions/resend-demo-message.ts`, `src/app/api/demo-*`, `public/instruction.txt`, `public/prompt-issue.txt`,
and any unused hook, provider, library folder or `messages/*.json` locale (keep `routing.ts` in sync).
After deleting a page, remove its entry from `links` in `nav-links.tsx`, then run `pnpm typecheck`.

**You may rename and restructure routes and folders** to fit the app. The dashboard *components and layout code*
stay as they are; only their location and URLs change. Use `git mv` and update every reference (checklist below).

## 3. Dashboard pages and routes

Create `src/app/[locale]/<dashboard-folder>/<feature>/page.tsx`, add a `links` entry in `nav-links.tsx`, and protect
the route (see Auth). Pages render inside the shell, which is `flex-col overflow-hidden`:
- Scrolling page: wrap content in `<ScrollArea className="h-full w-full">` (see `(overview)/page.tsx`).
- Full-height page (chat, editor): a root `flex-1 min-h-0` element, and let only an inner region scroll.

### Renaming `demo-dashboard` (e.g. to `dashboard`)
`git mv` the folder, then update these references (grep `demo-dashboard` to confirm none remain):
`nav-links.tsx` hrefs, `src/lib/middleware/protected.ts`, `signin/page.tsx` and `signup/page.tsx` (`callbackUrl`),
`(public)/page.tsx` (button). The `src/components/demo-dashboard/` component folder can be renamed too
(update the imports in the dashboard `layout.tsx` and in the files inside it).

### Dashboard-only app (dashboard IS the app, no marketing site)
Preferred layout: turn the dashboard into the root of the app.
1. Move `demo-dashboard/layout.tsx` and the pages into a route group, e.g. `src/app/[locale]/(dashboard)/`, so the
   overview becomes `/` and features become `/orders`, `/settings`, etc. Delete `(public)/page.tsx` and
   `(public)/layout.tsx` unless you still need them; **keep `(public)/auth/*`** (sign-in/up).
   (Two `page.tsx` files cannot both serve `/`.)
2. Update every `href` in `nav-links.tsx`, `callbackUrl` in signin/signup, and `protected.ts`:
   remove `'/'` from `publicRoutes` (otherwise the dashboard is public) and add the dashboard paths to
   `userProtectedRoutes`.
3. Protect the dashboard in its own `layout.tsx` (server component), which works regardless of the proxy pitfall:
   `const session = await getServerAuthSession(); if (!session) redirect({ href: '/auth/signin', locale })`
   (`redirect` from `@/i18n/createNavigation`).
4. Optional: a route group named `(overview)` already exists under the dashboard for the home page; keep using groups
   (`(overview)`, `(admin)`, ...) to share layouts without changing URLs.
5. If the app is single-language, you may drop locales from `src/i18n/routing.ts` and `src/messages/`; keep the
   `[locale]` segment unless you are prepared to rework `proxy.ts`, `createNavigation.ts` and the layouts.

Keep the shell components (`layout.tsx`, `SidebareWrapper.tsx`, `header.tsx`, `sidebarProvider.tsx`) intact whatever
you rename around them; change content through `nav-links.tsx`, the logo/title and page files.

## 4. Auth (NextAuth v4, already working)

- Pages: `src/app/[locale]/(public)/auth/signin` and `signup`; register API: `src/app/api/auth/register/route.ts`.
- Server side: `getServerAuthSession()` from `@/lib/auth/utils` returns `session.user` with `id`, `name`, `email`, `role`.
- Client side: `useSession()` (the app is wrapped in `SessionProvider`).
- If you add fields to `User`, also pass them through the `jwt`/`session` callbacks in `src/lib/auth/auth.config.ts`,
  `authorize()` in `auth-providers.ts`, and the types in `src/lib/auth/next-auth.d.ts`.
- Route protection lives in `src/lib/middleware/protected.ts` (`publicRoutes`, `userProtectedRoutes`,
  `adminProtectedRoutes`, `apiKeyRoutes`) and is enforced by `src/proxy.ts`.
  **Pitfall:** the matcher in `proxy.ts` does `route.startsWith(currentPath)`, i.e. the check is reversed, so listing
  `/demo-dashboard` does NOT protect `/demo-dashboard/anything`. Until that is fixed (`currentPath.startsWith(route)`),
  also check the session inside server actions, route handlers and server components. Always do this for sensitive data.
- Server actions and route handlers must verify the session themselves (`getServerAuthSession()`); never trust the client.
  Note `uploadFilesAction` has its auth check commented out; enable it for real apps.

## 5. Server actions, API routes, database

- Server actions: `src/actions/<feature>.ts` with `'use server'`. Validate input, check the session, return
  `{ success, error?, data? }` (same shape as `filesHandlerAction.ts`).
- API routes: `src/app/api/<name>/route.ts`. Register them in `protected.ts` (API paths are not localized).
- DB access: `import { prisma } from "@/lib/prisma"`. Prisma 7: the connection URL lives in `prisma.config.ts`
  (not in `schema.prisma`) and the client uses the `PrismaPg` adapter, so don't re-add `url =` to the datasource.
- Env vars used in client code must start with `NEXT_PUBLIC_`.

## 6. Reusable pieces

- Hooks in `src/app/hooks/`: `useSSE` (streaming POST), `useAutoScroll`, `useInfiniteScroll`, `useLocalStorageState`,
  `useTailwindBreakpoint`, `useIframeSender/Listener`, `useAudioRecorder`, `useVisualViewport`.
- Files: `uploadFilesAction({ files, folderName, imageOptions })` in `src/actions/filesHandlerAction.ts` uploads to R2
  and returns `{ key, url, name, size, type }`. Images become WebP when `imageOptions` is passed.
- Email: `src/lib/resend/sendMessage.ts` + `src/lib/email-templates/templates.ts`.
- UI primitives: shadcn components in `src/components/ui/` (add more with `pnpm dlx shadcn@latest add <name>`).
- **AI chat UI:** `src/components/chat/`. See [references/chat.md](references/chat.md) before touching it.

## 7. Before you finish

Run `pnpm typecheck` and `pnpm build`. Check pages in both light/dark mode and at mobile width. Do not leave demo
links in the sidebar, "My Logo", or unused demo routes behind.
