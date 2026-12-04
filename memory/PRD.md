# HORIZON SMP — PRD

## Original problem statement
Build a Russian-language website for the HORIZON SMP Minecraft server, with four pages: Главная, Магазин, Карта, Правила. Use a modern, clean, cohesive dark visual style with restrained warm-gold accents, strong typography, atmospheric Minecraft-inspired details, responsive layouts, and consistent navigation. The homepage should introduce the server and provide a clear connection call to action without inventing server facts. The shop needs subcategories Категории, Валюты, Кейсы, Предметы и другое, product cards, a shopping cart, and a single combined checkout flow; mark payment processing as a demo until real payment integration is supplied. Move the existing map website menu into a dedicated Карта section; show a clear placeholder for the future interactive map and preserve the menu as a separate area. Create a well-structured rules page using the server rules already provided: no personal information leaks, cheats/X-ray/exploit abuse, unauthorized advertising, spam, lag machines, or scamming; encourage bug reports. Do not invent prices, products, map data, contact details, or unsupported server features. Keep the site easy to extend later.

User answers: address horizon.minehost.gg, version 26.3; map menu = placeholders; products = [Товар]/[Цена] placeholders; products in a frontend config file; code must be clear with comments so other AIs can edit it.

## Architecture
- React (CRA/craco, Tailwind, shadcn Sheet/Dialog, framer-motion, lenis, sonner)
- Content configs: frontend/src/config/{site,shopProducts,mapMenu,rules}.js
- Cart: React Context + localStorage (per browser)
- FastAPI: POST /api/orders/demo -> Mongo `demo_orders` (status "demo", no payment)
- Editing guide: /app/EDITING_GUIDE.md

## Personas
Players looking to join; players buying items (future); admins editing content.

## Implemented (2026-12-04)
- 4 pages, sticky nav + mobile menu, footer, SVG logo + favicon
- Home: masked hero reveal, scroll parallax + mouse 3D tilt, copy-IP, slow marquee, connect steps, bento
- Shop: 4 category tabs, placeholder cards, cart drawer (qty), single demo checkout (nickname/email)
- Map: placeholder viewport (iframe-ready via MAP_EMBED_URL) + separate menu area
- Rules: 6 rules, TOC, bug-report block (contact placeholder)
- 2026-12-04: live server status on home (GET /api/server/status via mcsrvstat.us, 60s cache, MC_SERVER_ADDRESS in backend/.env); SMP in hero now solid gold (outline artifacts removed)

## Backlog
- P0: real products/prices; real payment provider
- P1: real map embed + menu links; contacts/bug-report channel
- P2: live server status (online players), admin panel for products
