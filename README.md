# pkgscan

A developer tool for analyzing npm dependencies. Paste your `package.json` (or a comma-separated list of package names) and get a visual dashboard showing bundle size, download stats, publish dates, license info, and a calculated health score for each dependency.

## Features

- **package.json parsing** — paste an entire `package.json` and pkgscan extracts all dependencies and devDependencies automatically
- **Comma-separated input** — alternatively, just type package names separated by commas or newlines
- **Real-time npm data** — fetches live data from the npm registry and downloads API
- **Health scoring** — each package gets a 0-100 health score based on update recency, download popularity, TypeScript support, and licensing
- **Outdated detection** — visually flags packages where a newer version is available
- **Summary dashboard** — top-level stats showing total packages, outdated count, average health, total size, and TypeScript coverage
- **Sorting** — sort results by name, weekly downloads, health score, or unpacked size
- **Dark theme** — clean, professional dark UI with color-coded health indicators
- **Fully client-side** — all API calls run in the browser; no server required
- **Responsive layout** — side-by-side on desktop, stacked on mobile

## Getting Started

```bash
# Clone the repository
git clone https://github.com/CatherineALSKFF/pkgscan.git
cd pkgscan

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How It Works

1. Paste your `package.json` content or type package names into the input panel
2. Click **Analyze Packages**
3. pkgscan fetches metadata from the [npm registry API](https://registry.npmjs.org/) and download counts from the [npm downloads API](https://api.npmjs.org/)
4. Each package is displayed as a card showing version info, download stats, last publish date, license, unpacked size, TypeScript support, a health score bar, and a link to the GitHub repository
5. A summary bar at the top aggregates stats across all analyzed packages

## Tech Stack

- [Next.js 14](https://nextjs.org/) (App Router, static export)
- [TypeScript](https://www.typescriptlang.org/) (strict mode)
- [Tailwind CSS](https://tailwindcss.com/)
- No external component libraries

## Build & Deploy

```bash
# Production build (static export)
npm run build

# The output is in the `out/` directory and can be deployed to any static host
```

pkgscan uses `output: "export"` in the Next.js config, so the build produces a fully static site. Deploy the `out/` folder to GitHub Pages, Vercel, Netlify, Cloudflare Pages, or any static hosting provider.

## Screenshots

<!-- Add screenshots here -->

## License

MIT
