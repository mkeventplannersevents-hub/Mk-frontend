# MK Event Planners – Home Page (Vite + React)

## Run it
```bash
npm install
npm run dev
```
Then open http://localhost:5173

## Add your images
Copy your files into `public/images/` (see `public/images/README.txt` for exact names):
`logo.png`, `logo-white.png`, `hero.jpg` (+ optional `about.jpg`, `gallery-1.jpg` … `gallery-6.jpg`).

## Edit content
Phone, email, services, stats, testimonials: `src/data/siteData.js`

## Structure
- `src/components` – Navbar (with Services dropdown), Hero, Stats, Footer…
- `src/pages/Home.jsx` – the home page sections
- Other routes show a "coming soon" page until we build them.
