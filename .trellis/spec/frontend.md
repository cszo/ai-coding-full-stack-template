# Frontend Spec

This file contains the frontend rules that are specific enough to be worth standardizing for AI Coding.

## Structure

- App and routes: `frontend/src/app/App.tsx`
- API client config: `frontend/src/app/configureApiClient.ts`
- Auth token helpers: `frontend/src/app/auth.ts`
- Protected route wrapper: `frontend/src/app/ProtectedRoute.tsx`
- Layouts: `frontend/src/layouts`
- Pages: `frontend/src/pages`
- Feature hooks: `frontend/src/features/<domain>/hooks.ts`
- API errors: `frontend/src/api/errors.ts`
- Generated client: `frontend/src/client`
- E2E tests: `frontend/tests`

## Implementation Rules

- Page components live in `frontend/src/pages`.
- Reusable data loading and mutations live in `frontend/src/features/<domain>/hooks.ts`.
- Routes are registered in `frontend/src/app/App.tsx`.
- Sidebar navigation is added in `frontend/src/layouts/AppLayout.tsx` only for primary areas.
- Use React Router, SWR, and Ant Design.
- Do not add another UI library, router, or query cache.
- Do not access `localStorage` directly outside `frontend/src/app/auth.ts`.
- Do not hand-edit `frontend/src/client`.
- Use `getApiErrorMessage` for API errors.

## UI Rules

- This is an operational admin console: keep pages quiet, dense, and scannable.
- Prefer Ant Design `Card`, `Table`, `Modal`, `Form`, `Space`, `Typography`, `Button`, `Tag`, and `Popconfirm`.
- Primary actions use `type="primary"`.
- Destructive actions require confirmation via `Popconfirm`.
- Success/failure feedback uses Ant Design `App.useApp().message`.
- Loading, empty, success, error, and permission states should be handled.
- Admin-only pages should check `currentUser.is_superuser` inside the page.

## Checks

```bash
bash scripts/check-frontend.sh        # lint + build
bash scripts/check-frontend.sh --e2e  # lint + build + Playwright (stack must be running)
```
