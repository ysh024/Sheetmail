# SheetMail - Bulk Email Sender using Google Sheets

SheetMail is a web application that lets you connect a Google Sheet containing emails, compose a personalized template with dynamic variable tags (e.g. `{{Name}}`, `{{Email}}`), and send bulk personalized emails safely through Gmail API.

---

## ⚡ Tech Stack

- **Framework**: Next.js 15 (App Router, TypeScript)
- **Database**: Supabase (`google_tokens`, `campaigns`, `email_logs`)
- **Google Integration**: `googleapis` npm package (Drive API, Sheets API, Gmail API)
- **Styling**: Modern Glassmorphic UI with CSS Variables & Micro-animations

---

## 🚀 Features

1. **Google Auth & Offline Token Storage**:
   - Scopes: `spreadsheets.readonly`, `gmail.send`, `userinfo.email`, `drive.readonly`
   - Requests offline access to retrieve `refresh_token`
   - Stores tokens in Supabase `google_tokens` table for seamless token refreshing
2. **Google Sheet Selector & Column Mapper**:
   - Lists spreadsheets directly from user's Google Drive via Drive API
   - Also supports direct spreadsheet URL/ID input
   - Fetches first row headers and auto-maps Email and Name columns
   - Live preview table showing first 5-10 rows
3. **Bulk Mail Composer & Sender**:
   - Dynamic subject & body template editor
   - Clickable variable chips (`{{ColumnName}}`) auto-extracted from sheet headers
   - Live preview of personalized emails for any row
   - Single test email preview before full dispatch
   - Rate limit protection with 1-second delay between emails
   - Real-time progress bar, delivery statistics, recipient log, and CSV export
   - Campaign history viewer backed by Supabase

---

## 🛠️ Getting Started

### 1. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

Fill in the credentials in `.env.local`:
```env
# Google OAuth (from https://console.cloud.google.com)
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase (from your Supabase project settings)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

### 2. Google Cloud Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com).
2. Create a project and enable these 3 APIs:
   - **Google Sheets API**
   - **Gmail API**
   - **Google Drive API**
3. Configure **OAuth Consent Screen** (add test users or publish app).
4. Create **OAuth 2.0 Client ID (Web Application)**:
   - Authorized Redirect URI: `http://localhost:3000/api/auth/callback`

### 3. Supabase Database Setup
Run the SQL queries in `schema.sql` inside your Supabase **SQL Editor**:
- `google_tokens`
- `campaigns`
- `email_logs`

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.
