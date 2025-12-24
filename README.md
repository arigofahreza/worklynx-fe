# Worklynx - Platform Manajemen Terpadu

Platform manajemen terpadu yang menggabungkan task management, project management, calendar, kanban board, data management (NAS), dan catalog management dalam satu aplikasi modern.

## 🚀 Fitur Utama

- **Dashboard**: Overview task, project, dan aktivitas
- **Work Management**: CRUD task & project dengan assignment user
- **Kanban Board**: Visualisasi task dengan drag & drop
- **Calendar**: Sinkronisasi dengan Google Calendar
- **Data Management**: Manajemen file terintegrasi dengan NAS
- **Catalog Management**: Manajemen material & supplier

## 🛠️ Teknologi

- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS
- **Backend**: FastAPI (Python)
- **Database**: PostgreSQL
- **Authentication**: NextAuth.js dengan Google OAuth
- **State Management**: Zustand, TanStack Query
- **UI Components**: Lucide React Icons
- **Calendar Integration**: Google Calendar API

## 📦 Instalasi

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd worklynx-fe
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   
   Copy `.env.example` ke `.env.local` dan isi dengan credentials:
   ```bash
   cp .env.example .env.local
   ```

   Update file `.env.local` dengan:
   ```env
   # API Backend (FastAPI)
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   
   # Database (PostgreSQL)
   DATABASE_URL=postgresql://worklynx_user:your_password@localhost:5432/worklynx
   
   # Google OAuth
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   
   # NextAuth
   NEXTAUTH_SECRET=your_nextauth_secret
   NEXTAUTH_URL=http://localhost:3000
   
   # Google Calendar API
   GOOGLE_CALENDAR_API_KEY=your_api_key
   
   # NAS Configuration (optional)
   NAS_HOST=your_nas_host
   NAS_USERNAME=your_nas_username
   NAS_PASSWORD=your_nas_password
   ```

4. **Jalankan development server**
   ```bash
   npm run dev
   ```

   Buka [http://localhost:3000](http://localhost:3000)

## 🔑 Setup Google OAuth

1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Buat project baru atau pilih project yang ada
3. Enable Google Calendar API
4. Buat OAuth 2.0 credentials
5. Tambahkan authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
6. Copy Client ID & Secret ke `.env.local`

## 🗄️ Setup Database

Aplikasi menggunakan PostgreSQL sebagai database. DDL lengkap ada di folder `database/`.

### Quick Setup:

```bash
# 1. Install PostgreSQL
# Windows: Download dari https://www.postgresql.org/download/
# Linux: sudo apt-get install postgresql
# Mac: brew install postgresql

# 2. Create database
psql -U postgres
CREATE DATABASE worklynx;
CREATE USER worklynx_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE worklynx TO worklynx_user;
\q

# 3. Import schema
psql -U postgres -d worklynx -f database/schema.sql
```

Lihat [database/README.md](database/README.md) untuk panduan lengkap.

## 🐍 Setup Backend (FastAPI)

Backend API menggunakan FastAPI dengan Python. Anda perlu membuat backend API sendiri.

### Struktur API yang Dibutuhkan:

```
GET    /api/tasks              - Get all tasks
GET    /api/tasks/{id}         - Get task by ID
POST   /api/tasks              - Create task
PUT    /api/tasks/{id}         - Update task
DELETE /api/tasks/{id}         - Delete task

GET    /api/projects           - Get all projects
GET    /api/projects/{id}      - Get project by ID
POST   /api/projects           - Create project
PUT    /api/projects/{id}      - Update project
DELETE /api/projects/{id}      - Delete project

GET    /api/calendar-events    - Get all events
POST   /api/calendar-events    - Create event
PUT    /api/calendar-events/{id} - Update event
DELETE /api/calendar-events/{id} - Delete event

GET    /api/materials          - Get all materials
POST   /api/materials          - Create material
PUT    /api/materials/{id}     - Update material
DELETE /api/materials/{id}     - Delete material

GET    /api/suppliers          - Get all suppliers
POST   /api/suppliers          - Create supplier
PUT    /api/suppliers/{id}     - Update supplier
DELETE /api/suppliers/{id}     - Delete supplier

GET    /api/files              - Get files/folders
POST   /api/files              - Upload file
DELETE /api/files/{id}         - Delete file

GET    /api/users?email={email} - Check user by email
GET    /api/users/{id}          - Get user by ID
POST   /api/users               - Create user
PUT    /api/users/{id}          - Update user
```

### Recommended FastAPI Stack:

```bash
pip install fastapi uvicorn sqlalchemy psycopg2-binary pydantic python-jose passlib
```

## 📁 Struktur Project

```
worklynx-fe/
├── database/
│   ├── schema.sql             # PostgreSQL DDL
│   └── README.md              # Database setup guide
├── src/
│   ├── app/
│   │   ├── (dashboard)/       # Protected routes
│   │   │   ├── dashboard/     # Dashboard page
│   │   │   ├── work/          # Work management
│   │   │   ├── kanban/        # Kanban board
│   │   │   ├── calendar/      # Calendar view
│   │   │   ├── data/          # Data management
│   │   │   ├── catalog/       # Catalog management
│   │   │   └── layout.tsx     # Dashboard layout
│   │   ├── auth/              # Auth pages
│   │   ├── api/               # API routes
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Home page
│   │   ├── providers.tsx      # Context providers
│   │   └── globals.css        # Global styles
│   ├── components/
│   │   ├── layout/            # Layout components
│   │   ├── dashboard/         # Dashboard components
│   │   ├── work/              # Work components
│   │   ├── kanban/            # Kanban components
│   │   ├── calendar/          # Calendar components
│   │   ├── data/              # Data management components
│   │   └── catalog/           # Catalog components
│   ├── lib/
│   │   ├── api.ts             # FastAPI client
│   │   ├── auth.ts            # Auth utilities
│   │   ├── google-calendar.ts # Google Calendar integration
│   │   └── nas.ts             # NAS utilities
│   ├── types/
│   │   └── index.ts           # TypeScript types
│   └── stores/
│       └── index.ts           # Zustand stores
├── public/                    # Static assets
├── .env.local                 # Environment variables
├── .env.example               # Environment template
├── next.config.mjs            # Next.js config
├── tailwind.config.ts         # Tailwind config
├── tsconfig.json              # TypeScript config
├── package.json               # Dependencies
└── README.md                  # This file
```

## 🎨 Design Reference

UI/UX mengikuti design reference dari [Todolux - Dribbble](https://dribbble.com/shots/26133805-Todolux-Productivity-Web-App) dengan penyesuaian untuk kebutuhan aplikasi.

## 🔧 Development

```bash
# Development
npm run dev

# Build untuk production
npm run build

# Start production server
npm start

# Linting
npm run lint
```

## 📱 Responsive Design

Aplikasi dirancang mobile-first dan fully responsive:
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## 🚧 Roadmap

- [ ] Implementasi drag & drop di Kanban Board
- [ ] Real-time collaboration dengan WebSocket
- [ ] Notification system
- [ ] File preview & editor
- [ ] Advanced search & filtering
- [ ] Report & analytics
- [ ] Mobile app (React Native)

## 📝 License

Private - Internal Company Use

## 👥 Team

Dikembangkan untuk kebutuhan internal company management.
