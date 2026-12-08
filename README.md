# EduBloom Frontend

EduBloom is a React, TypeScript, Vite, and Tailwind CSS application for an online course platform.

## Run locally

```bash
npm install
npm run dev
```

Demo mode:

```bash
npm run dev:demo
```

Production build:

```bash
npm run build
```

## Configuration

Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` to the backend gateway URL.
The default API URL is `http://localhost:8080`.

## Scripts

- `npm run dev`: Start the development server
- `npm run dev:demo`: Start with the demo API
- `npm run build`: Type-check and build for production
- `npm run preview`: Preview the production build
