# StockFlow

StockFlow is a frontend-only inventory management demonstration built with React, TypeScript, Vite, Recharts, Zustand, and LocalStorage.

## Features

- Dashboard KPIs and inventory charts
- Product, warehouse, supplier, customer, order, invoice, expense, and reporting screens
- Stock operations and stock movement history
- Point of sale checkout
- Local PDF report generation
- CSV product export
- Command palette and simulated inventory assistant
- Demo authentication and persistent browser state
- Responsive desktop, tablet, and mobile layouts

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| Administrator | admin@stockflow.demo | Admin@123 |
| Inventory Manager | manager@stockflow.demo | Manager@123 |
| Warehouse Staff | staff@stockflow.demo | Staff@123 |

## Run Locally

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deployment

Deploy the `dist` directory to Vercel, Netlify, or GitHub Pages. Configure SPA routing to rewrite application routes to `index.html`.

## Data Storage

Demo data is initialized once and stored in browser LocalStorage. Authentication is simulated only and must not be treated as production security. Reset or clear demo data from the Settings page.
