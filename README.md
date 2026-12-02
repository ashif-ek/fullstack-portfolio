# Full-Stack Portfolio — Ashif E.K

A modern, high-performance full-stack portfolio and multi-domain web platform built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4**, **Prisma 7**, and **PostgreSQL (Neon)**.

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Client["Client & Subdomains"]
        Main["ashifek.in\n(Portfolio & Recruiter Mode)"]
        Journal["journal.ashifek.in\n(Editorial Blog)"]
        Lab["lab.ashifek.in\n(Creative Lab)"]
        Words["words.ashifek.in\n(Lexicon)"]
    end

    subgraph Edge["Next.js 16 App Router (Turbopack)"]
        Proxy["proxy.ts\n(Subdomain & Auth Routing)"]
        Pages["Server & Client Components\n(ISR / SSG / Dynamic)"]
        API["API Routes & Server Actions\n(/api/data/*, /api/chat, /actions/*)"]
    end

    subgraph Data["Resilient Data Layer"]
        Orch["Data Orchestrator\n(DB → Curated Fallback)"]
        Prisma["Prisma 7 + @prisma/adapter-pg"]
        Fallback["Curated JSON / Mock Fallbacks\n(157+ Lexicon, Creative Lab, Projects)"]
    end

    subgraph External["External Services"]
        Neon[("Neon PostgreSQL")]
        Cloud["Cloudinary\n(Video & Image CDN)"]
        Gemini["Google Gemini AI\n(Portfolio Chatbot)"]
        SMTP["Nodemailer / SMTP\n(Hire Me & Contact)"]
        Cal["Google Calendar\n(Schedule Call)"]
    end

    Client --> Proxy --> Pages
    Pages --> API
    Pages --> Orch
    API --> Orch
    Orch --> Prisma --> Neon
    Orch -.->|Fallback| Fallback
    Lab --> Cloud
    API --> Gemini
    API --> SMTP
    Main --> Cal
```

---

## 🚀 Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4 (`next-themes` with Dark default + Light toggle)
- **Database & ORM:** PostgreSQL (Neon) with Prisma 7 (`@prisma/adapter-pg`)
- **State & Forms:** TanStack Query, React Hook Form, Zod
- **Animations & UI:** Framer Motion, Lucide React, React Icons
- **Media & AI:** Cloudinary (video/image CDN), Google Gemini API (AI Chatbot)
- **Email & Scheduling:** Nodemailer (SMTP), Google Calendar integration

---

## ✨ Key Features

- **Multi-Domain Subdomain Routing:** Canonical subdomains for the main portfolio (`www.ashifek.in`), editorial publication (`journal.ashifek.in`), interactive experiments (`lab.ashifek.in`), and curated lexicon (`words.ashifek.in`).
- **Standard & Recruiter Modes:** Toggle between the full portfolio and a condensed Recruiter View with direct **Schedule Call**, **Hire Me** modal, and **CV / Resume** download tracking.
- **Resilient Data Orchestration:** Server-side fetching with automatic fallbacks to curated datasets so pages remain available even during database interruptions.
- **Interactive Terminal & AI Chatbot:** Built-in `/terminal` command interface and a Gemini-powered portfolio assistant.
- **Admin Dashboard:** Protected `/admin` routes for managing projects, skills, blogs, creative lab items, lexicon entries, and site settings.

---

## 🛠️ Getting Started

### Prerequisites

- Node.js (v20+ recommended)
- PostgreSQL database (e.g., Neon)

### Installation & Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ashif-ek/fullstack-portfolio.git
   cd typescript-portfolio/next-app
   ```

2. **Install dependencies** (automatically runs `prisma generate` via `postinstall`):
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create `next-app/.env` with your `DATABASE_URL` and any optional keys (`JWT_SECRET`, `GEMINI_API_KEY`, `SMTP_*`).

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```

---

## 📂 Project Structure

```text
typescript-portfolio/
├── next-app/
│   ├── prisma/                 # Prisma schema, config & seed scripts
│   ├── public/                 # Static assets, resume PDFs, PWA manifest
│   └── src/
│       ├── app/                # App Router pages, API routes & Server Actions
│       ├── components/         # UI, section, journal, creative-lab & admin components
│       ├── context/            # Auth & Recruiter Mode contexts
│       ├── data/               # Curated fallback datasets (lexicon, creative lab, mock)
│       ├── hooks/              # Custom React Query hooks
│       ├── lib/                # Prisma client, data orchestrator, email & utilities
│       └── proxy.ts            # Subdomain & auth middleware
└── README.md
```

---

## 📄 License

This project is licensed under the MIT License.
