# CodeNova - Inclusive Web-Based Code Editor

## Overview
CodeNova is an inclusive web-based Integrated Development Environment (IDE) designed with accessibility in mind. It provides code editing, execution, and real-time learning assistance for users of all abilities.

## Tech Stack
- **Frontend**: React 18 + TypeScript + Vite
- **UI Components**: Shadcn/ui + Tailwind CSS
- **Code Editor**: Monaco Editor
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL (Neon)
- **ORM**: Drizzle ORM
- **Authentication**: Replit Auth (OpenID Connect)
- **AI**: OpenAI API (GPT-5)

## Project Structure
```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── ui/         # Shadcn UI components
│   │   │   ├── CodeEditor.tsx
│   │   │   ├── Console.tsx
│   │   │   ├── FileExplorer.tsx
│   │   │   ├── LearningPanel.tsx
│   │   │   ├── EditorToolbar.tsx
│   │   │   ├── ProjectSelector.tsx
│   │   │   ├── ThemeToggle.tsx
│   │   │   └── AccessibilitySettings.tsx
│   │   ├── contexts/       # React contexts
│   │   │   └── ThemeContext.tsx
│   │   ├── hooks/          # Custom React hooks
│   │   │   ├── useAuth.ts
│   │   │   └── use-toast.ts
│   │   ├── lib/            # Utilities
│   │   │   ├── queryClient.ts
│   │   │   ├── authUtils.ts
│   │   │   └── utils.ts
│   │   ├── pages/          # Page components
│   │   │   ├── Landing.tsx
│   │   │   ├── Editor.tsx
│   │   │   └── not-found.tsx
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   └── index.html
├── server/                 # Backend Express application
│   ├── db.ts               # Database connection
│   ├── index.ts            # Server entry point
│   ├── routes.ts           # API routes
│   ├── storage.ts          # Database operations
│   ├── replitAuth.ts       # Replit Auth setup
│   ├── openai.ts           # OpenAI integration
│   ├── scraper.ts          # Web scraping for resources
│   ├── executor.ts         # Code execution engine
│   ├── static.ts           # Static file serving
│   └── vite.ts             # Vite dev server setup
├── shared/                 # Shared code
│   └── schema.ts           # Drizzle schemas & types
└── design_guidelines.md    # Design system documentation
```

## Features
1. **Code Editor** - Monaco-based editor with syntax highlighting for JavaScript, Python, C++
2. **Code Execution** - Real-time code execution with output console
3. **Learning Panel** - AI-powered help and web-scraped tutorials
4. **Accessibility** - WCAG-compliant design, high-contrast themes, dyslexia-friendly fonts
5. **User Projects** - Save and manage coding projects
6. **Replit Auth** - Secure authentication via OpenID Connect

## Database Schema
- `users` - User accounts (Replit Auth)
- `sessions` - Session storage
- `projects` - User coding projects
- `files` - Project files
- `executions` - Code execution history

## API Routes
- `GET /api/auth/user` - Get current user
- `GET /api/projects` - List user projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id/files` - List project files
- `POST /api/projects/:id/files` - Create file
- `PATCH /api/files/:id` - Update file
- `DELETE /api/files/:id` - Delete file
- `POST /api/execute` - Execute code
- `POST /api/search-resources` - Search learning resources
- `POST /api/ai-help` - Get AI-powered code help

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Session encryption secret
- `OPENAI_API_KEY` - OpenAI API key for AI features

## Development
```bash
npm run dev      # Start development server
npm run db:push  # Push schema changes to database
```

## User Preferences
- **Themes**: Light, Dark, High-Contrast Light, High-Contrast Dark
- **Font Sizes**: Small (12px), Medium (14px), Large (16px)
- **Font Families**: JetBrains Mono, Fira Code, OpenDyslexic
