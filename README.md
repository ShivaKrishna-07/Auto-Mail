# Auto Mail - AI-Powered Email Assistant

Auto Mail is a smart email client that syncs with your Gmail account to summarize emails, auto-categorize them into folders, and allows you to search your inbox using AI.

## About

Auto Mail is an email assistant I built on top of Gmail. You sign in with Google once. My Express backend pulls your mail through the Gmail API, cleans the HTML out of it, and saves each email in Postgres with a 768-number Gemini embedding (pgvector). Later syncs use Gmail's `historyId`, so they fetch only what is new. Gemini 2.5 Flash sorts mail into six folders (Professional, Personal, Notification, Finance, Newsletter, Job), writes a short summary of a whole thread when you open it, and drafts replies that already know the conversation. The part I like most is Ask: you type "when is my interview?", the app finds the closest emails by vector search, and every fact in the answer ends with a small "Ref" chip that opens the exact email it came from. AI work runs only when you need it, so syncing 50 emails costs 50 small embedding calls instead of more than 150 model calls.

## Interview notes

**What was the hardest part?**
Making Gmail sync reliable on real email. Bodies come as nested MIME parts, many are HTML only, and Gmail's `historyId` can expire. So `gmail.service.ts` walks the parts recursively, falls back to cleaned HTML and then to the snippet, and switches to a date query (`after:<newest stored email>`) when the history call fails. Gmail and Gemini both rate-limit you, which is why every Gmail call goes through a retry with backoff and the AI work is lazy.

**Tell me about a bug you fixed.**
My first sync made three Gemini calls per email (summary, category, embedding) plus two per thread, so 50 emails meant more than 150 AI calls in about a minute. The free tier ran out halfway, and the rest of the emails were saved with "Failed to generate…" text and a default folder, while the sync still said it was done. I changed sync to create only the embedding (search needs it), moved summaries and folder sorting to when you open a thread or a folder, and added `withGeminiFallback` to move to the next API key on a 429.

**Which feature are you most proud of?**
Answers with sources. `rag.service.ts` embeds the question, takes the 6 closest emails with pgvector's cosine distance (`<=>`), drops anything under 0.15 similarity, and tells Gemini to end each factual sentence with the Gmail message ID in brackets. `ChatPage.tsx` turns those IDs into "Ref" chips with a regex, and clicking one slides in the full source email, so you can check every claim.

**Why this stack?**
Sync is a long job that keeps running after the request returns, so it lives in a separate Express server instead of serverless Next.js routes. Postgres on Supabase with pgvector keeps emails and their vectors in one database, so one query filters by user and ranks by similarity. Next.js with TanStack Query and Zustand keeps the UI simple: Query owns server data, Zustand owns the session, theme and sync progress. Gemini 2.5 Flash handles every AI task, which means one SDK and one set of keys.

**How do you stop the AI from making things up?**
The answer prompt says to use only the retrieved emails, to cite a message ID for every fact, and to say "I don't have access to emails that can answer this question" when they don't cover it. If no email passes the similarity cut-off, the backend doesn't call Gemini at all. The citations are the real check, because the user can open the source in one click.

**What would you improve next?**
First, move sync into a real job queue (pg-boss on the same Postgres) instead of the in-memory `activeSyncs` map, so progress survives a restart and big inboxes sync in pages. Second, security: encrypt Gmail refresh tokens at rest and move the session from localStorage to an httpOnly cookie. Then the features in the roadmap below.

More questions, with full answers: [INTERVIEW.md](INTERVIEW.md).

## Roadmap

What I'm building next, with a full build plan for each feature: [FEATURES-TO-BUILD.md](FEATURES-TO-BUILD.md).

## 🚀 Key Features

- **Gmail Sync**: Securely connect and sync your emails.
- **AI Folders**: Automatically categorizes emails (e.g., Finance, Job, Newsletter).
- **AI Summaries**: Instantly summarizes long email threads.
- **AI Search**: Ask questions about your inbox and get answers with citations.
- **Smart Compose**: Draft replies and new emails with an AI copilot.

---

## 📂 Folder Structure

The project is split into two main modules:

- `backend/`: Node.js Express server. Handles database connections, Gmail API syncing, and Gemini AI processing.
- `frontend/`: Next.js React application. Contains the user interface, dashboards, and client-side logic.

---

## 🛠️ Local Installation & Setup

### Prerequisites
- Node.js installed
- A PostgreSQL database (e.g., Supabase)
- Google Cloud Console Project (with Gmail API enabled)
- Gemini API Key(s)

### 1. Environment Configuration

Create a `.env` file in the `backend/` directory based on the `.env.example` file.

**Backend (`backend/.env`)**
```env
PORT=5000
NODE_ENV=development

# Google OAuth Credentials
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback

# Gemini API Keys (comma-separated if using multiple keys for fallback)
GEMINI_API_KEYS=your_first_gemini_api_key_here,your_second_gemini_api_key_here

# Database Connection
DATABASE_URL=postgresql://postgres:your_password_here@db.your_project_id.supabase.co:5432/postgres

# JWT Session Secret
JWT_SECRET=your_jwt_session_secret_key_here
```

Create a `.env.local` file in the `frontend/` directory based on the `.env.example` file.

**Frontend (`frontend/.env.local`)**
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 2. Run the Backend Server

Open your terminal and navigate to the backend folder:

```bash
cd backend
npm install
npm run db:push  # Syncs database tables
npm run dev      # Starts server on port 5000
```

### 3. Run the Frontend App

Open a new terminal window and navigate to the frontend folder:

```bash
cd frontend
npm install
npm run dev      # Starts frontend on port 3000
```

Open `http://localhost:3000` in your browser to start using Auto Mail!
