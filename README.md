# LinkLift - Production-Grade URL Shortener

LinkLift is a high-performance, scalable, and secure URL shortening service built with Next.js, TypeScript, and Bun. It's designed from the ground up to handle high traffic loads, provide insightful analytics, and offer a seamless user experience, utilizing a cost-effective stack with best-in-class free-tier services.

## Core Features

- **High-Speed Redirects**: Sub-millisecond redirect times for shortened URLs, powered by Hono on Vercel's Edge Network.
- **Detailed Analytics**: Real-time tracking of clicks, referrers, and geographic location for each link.
- **User Accounts**: Secure user authentication and management powered by Clerk.
- **Link Expiration**: Set expiration dates for temporary links.
- **Secure & Private**: Built-in security features like rate limiting to prevent abuse.
- **Modern UI/UX**: A clean, responsive interface built with shadcn/ui, including toast notifications for user actions.

## Technology Stack

- **Framework**: Next.js (React)
- **Runtime**: Bun
- **Language**: TypeScript
- **Styling & UI**: Tailwind CSS, shadcn/ui, Sonner (Toasts)
- **State Management**: TanStack Query (Server)
- **Forms & Validation**: React Hook Form, Zod
- **Authentication**: Clerk
- **Edge Redirects**: Hono
- **Primary Database**: Neon (Serverless PostgreSQL)
- **ORM**: Drizzle ORM
- **Caching**: Upstash (Serverless Redis)
- **Analytics Queue**: Upstash QStash
- **Hosting**: Vercel

## Getting Started

### 1. Set up Free Services

Create free accounts on:
- [Vercel](https://vercel.com)
- [Clerk](https://clerk.com)
- [Neon](https://neon.tech)
- [Upstash](https://upstash.com)

Configuration steps:
- **Neon**: Create a new project to get your PostgreSQL connection string.
- **Upstash**: Create a Redis database and a QStash queue. Get your connection details and tokens for both.
- **Clerk**: Create a new application to get your API keys.

### 2. Clone the repository and install dependencies

```bash
git clone <repository-url>
cd linklift
bun install
```

### 3. Set up environment variables

Copy the `.env.example` file to a new file named `.env.local` and fill in the required keys and connection URIs from the services you set up in Step 1.

```bash
# .env.local

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key
CLERK_SECRET_KEY=your_secret_key

# Neon (PostgreSQL)
DATABASE_URL=your_postgres_connection_string

# Upstash (Redis)
UPSTASH_REDIS_REST_URL=your_redis_url
UPSTASH_REDIS_REST_TOKEN=your_redis_token

# Upstash (QStash)
QSTASH_URL=your_qstash_url
QSTASH_TOKEN=your_qstash_token
QSTASH_CURRENT_SIGNING_KEY=your_qstash_current_signing_key
QSTASH_NEXT_SIGNING_KEY=your_qstash_next_signing_key
```

### 4. Push Database Schema

Run the following command to push your Drizzle schema to your Neon database:

```bash
bun drizzle-kit push
```

### 5. Run the development server

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.