# Backend

TypeScript + Express API server with health checks, logging, error handling, and Zod validation.

## Scripts

- `pnpm dev` - Run the development server with hot reload
- `pnpm build` - Compile TypeScript to JavaScript
- `pnpm start` - Run the compiled production server

## Features

- Express server with CORS and JSON body parsing
- Centralized error handling
- Request logging middleware
- Zod-based request validation
- TypeScript with path aliases
- Health check endpoint at `/api/health`
