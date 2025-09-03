# Book Finder

A simple, responsive web app to find books using the Open Library Search API.

## Features
- Search by title (required), optional author and subject
- Result cards with cover image, title, authors, first publish year, and link to Open Library
- Pagination using Open Library’s `page` parameter with `numFound` and `start`
- Clean, accessible design: labeled inputs, keyboard-friendly, responsive grid
- Loading, error, and empty-result states

## Tech Stack
- Framework: Next.js (App Router)
- Styling: Tailwind CSS
- Data fetching and caching: SWR
- Data source: Open Library Search API (no auth)

## Quick Start
Prerequisites: Node.js 18+ and npm (or pnpm).

- If the ZIP contains package.json:
  1) npm install
  2) npm run dev
  3) Open http://localhost:3000

- If there is no package.json:
  1) Scaffold a Next.js app (TypeScript): `npx create-next-app@latest book-finder --ts`
  2) Copy the app/, components/, and public/ (if present) folders from this ZIP into the new project (overwrite when asked)
  3) npm install swr
  4) npm run dev → http://localhost:3000

## How to Use
1) Enter a Title (required). Optionally add Author and/or Subject.  
2) Click Search.  
3) Use Previous/Next to navigate pages.

## API Reference
- Search endpoint: `https://openlibrary.org/search.json`
  - Params used: `title`, `author`, `subject`, `page`
  - Example: `https://openlibrary.org/search.json?title=harry%20potter`
- Covers: `https://covers.openlibrary.org/b/id/{cover_i}-M.jpg`

## Project Structure
- app/page.tsx — Book Finder page (search form, results grid, pagination wiring)
- components/ui/pagination.tsx — Pagination UI component
- app/layout.tsx — Root layout and global styles hookup
- app/globals.css — Global styles (Tailwind v4 setup)

## Accessibility
- Labeled inputs, descriptive alt text for covers, keyboard navigable controls
- Buttons use aria-disabled when appropriate; status messages are screen-reader friendly

## Troubleshooting
- “Module not found: swr” → Run `npm install swr`
- Styles not applied → Ensure `app/globals.css` exists and is imported in `app/layout.tsx`
- Blank page/404 → Confirm the app/ directory is at the project root (not nested)

## Credits
- Data provided by Open Library (openlibrary.org)
