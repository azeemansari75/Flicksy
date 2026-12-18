# Flicksy Frontend

React + TypeScript + Vite frontend foundation for the **Flicksy** movie & trailer discovery platform.

## Tech Stack

- **Framework:** React 19 + TypeScript (strict mode) + Vite
- **Routing:** React Router
- **Server State:** TanStack Query
- **HTTP Client:** Axios (`authApiClient` & `moviesApiClient`)
- **Styling:** Tailwind CSS v4
- **Animation & Icons:** Framer Motion & Lucide React

## Environment Setup

Copy `.env.example` to `.env.local` if you need custom backend URLs:

```bash
cp .env.example .env.local
```

Default endpoints:
- `VITE_AUTH_API_BASE_URL=http://localhost:5246`
- `VITE_MOVIES_API_BASE_URL=http://localhost:5098`

## Scripts

```bash
npm install
npm run dev        # Start Vite dev server on http://localhost:5173
npm run typecheck  # Run TypeScript type checking
npm run lint       # Run ESLint
npm run build      # Type-check and build production bundle
```
