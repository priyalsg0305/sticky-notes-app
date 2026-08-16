# 📌 Sticky Notes Application

A full-featured responsive Sticky Notes taking application built with React, Node.js (Express), Next.js App Router, and CSV file-based storage.

---

## 🌟 Features

- **Full REST API CRUD Operations**:
  - `GET /api/notes` - Retrieve all sticky notes from CSV storage.
  - `POST /api/notes` - Create a new note with custom title, content, color, and pin status.
  - `PUT /api/notes/:id` - Update an existing note in place.
  - `DELETE /api/notes/:id` - Delete a note with inline confirmation dialog.
- **CSV Storage Engine**:
  - Automatically initializes `data.csv` header row (`id,title,content,color,createdAt,updatedAt,pinned`).
  - Bulletproof CSV escaping for newlines, quotes, commas, and special characters.
- **Responsive Design**:
  - **Desktop (1024px+)**: 3-column note grid with dual column form split.
  - **Tablet (768px - 1024px)**: 2-column note grid with stacked form layout.
  - **Mobile (below 768px)**: Single column layout with full-width cards and touch-friendly controls (min 44px).
- **Interactive Controls**:
  - Real-time search filter by title or content.
  - Color palette filter & sorting options (Newest, Oldest, Title A-Z).
  - Pin important notes to the top.
  - One-click text copying.
  - Grid and List view modes.

> **Note:** The application always starts with an **empty board**. The CSV file is
> initialized with only the header row — no demo/sample notes are ever seeded.

---

## 📁 Project Directory Structure

```
sticky-notes-app/
├── backend/
│   ├── server.js          # Express backend server with CSV file handlers
│   ├── package.json       # Node.js backend dependencies
│   └── data.csv           # Persistent CSV storage file
├── frontend/
│   ├── src/
│   │   ├── App.js         # React main application entry
│   │   ├── App.css        # Responsive app layout styles
│   │   ├── components/
│   │   │   ├── NoteForm.js # Note creation & editing form
│   │   │   ├── NoteForm.css
│   │   │   ├── NoteList.js # Grid display of sticky notes
│   │   │   ├── NoteList.css
│   │   │   ├── NoteItem.js # Individual sticky note card
│   │   │   └── NoteItem.css
│   │   └── index.js       # React root bootstrap
│   ├── package.json
│   └── .env               # Frontend environment variables (REACT_APP_API_URL)
├── src/                   # Next.js App Router fullstack app
│   ├── app/
│   │   ├── api/notes/     # Route handlers for GET & POST
│   │   ├── api/notes/[id] # Route handlers for PUT & DELETE
│   │   ├── page.tsx       # Main page
│   │   └── globals.css    # Global Tailwind and app CSS
│   ├── components/        # Next.js TypeScript components
│   └── lib/csvStorage.ts  # Shared CSV storage module
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Running Standalone Node/Express Backend
```bash
cd backend
npm install
npm start
# Server starts at http://localhost:5000
```

### 2. Running Standalone React Frontend
```bash
cd frontend
npm install
npm start
# Frontend starts at http://localhost:3000
```

### 3. Running Next.js Fullstack Production Build
```bash
npm run build
npm start
# App starts on http://localhost:3000 with Next.js App Router + CSV API routes
```

---

## 📊 CSV Storage Schema

| Field | Type | Description |
|---|---|---|
| `id` | UUID string | Unique identifier for each note |
| `title` | string | Note title (up to 60 characters) |
| `content` | string | Note body content (supports multiline text) |
| `color` | string | Pastel hex color code (e.g., `#FEF08A`) |
| `createdAt` | ISO string | Timestamp when note was created |
| `updatedAt` | ISO string | Timestamp when note was last modified |
| `pinned` | boolean | Pin status for sticking note to top |
