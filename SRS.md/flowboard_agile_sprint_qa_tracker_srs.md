# Software Requirements Specification (SRS)

## Project Title: FlowBoard — Interactive Agile Sprint & QA Bug Tracker
**Version:** 1.0  
**Architecture Type:** Client-Side Stateless / Local-First SPA (Zero Backend DB, Zero External APIs)  
**Target Audience:** Portfolio Showcase (QA Engineering, Product Management & Frontend/Full-Stack Recruiters)

---

## 1. Introduction

### 1.1 Purpose
**FlowBoard** is an ultra-responsive, commercial-grade Agile Sprint Planning and QA Bug Tracking web application. Inspired by Linear, Jira, and Trello, it allows product managers, QA engineers, and developers to manage sprint backlogs, track bug severity, verify acceptance criteria, and analyze real-time sprint velocity metrics—all directly inside the browser without requiring user authentication, external APIs, or cloud databases.

### 1.2 Scope
* **Frontend Application:** A single-page application (SPA) built with React, TypeScript, Vite, and Tailwind CSS featuring drag-and-drop Kanban boards, live sprint analytics charts, dark/light theme support, and instant search/filtering.
* **Data Persistence & Portability:** Automatic state persistence in browser `localStorage`, paired with one-click `.json` workspace backup/restore and `.csv` report exports for QA/PM stakeholders.
* **Recruiter Zero-Friction Mode:** Pre-populated with a realistic sample sprint dataset so visitors can interact with every feature immediately upon opening the app.

---

## 2. Functional Requirements

### 2.1 One-Click Demo & Workspace Management
* **FR-1.1 Pre-Loaded Sample Sprint:** On initial load (when `localStorage` is empty), automatically populate the board with a realistic software release sprint (12–15 tasks across all columns, including Features, Bugs, and QA Test cases).
* **FR-1.2 Reset / Load Sample Button:** Provide a prominent **"Load Sample Sprint"** button in the header to restore the demo dataset at any time, as well as a **"Clear Board"** option.
* **FR-1.3 Export & Import Portability:**
  * **Export JSON:** Download the entire board state (columns, tasks, acceptance criteria, sprint metadata) as `flowboard-backup.json`.
  * **Import JSON:** Upload a previously exported `.json` file to restore a workspace with schema validation.
  * **Export CSV:** Export all filtered or active tasks as a clean `.csv` spreadsheet suitable for Jira/Excel reporting.

### 2.2 Interactive Kanban Board (Drag & Drop)
* **FR-2.1 Four Core Workflow Columns:**
  1. `Backlog`
  2. `In Progress`
  3. `QA Review`
  4. `Done`
* **FR-2.2 Smooth Drag-and-Drop:** Users must be able to drag task cards smoothly between columns and reorder cards within the same column using `@dnd-kit/core` (or native HTML5 drag-and-drop with visual drop indicators).
* **FR-2.3 Rich Task Cards:** Each card must clearly display:
  * Task ID badge (e.g., `FB-101`)
  * Issue Type icon & color badge (`Feature`, `Bug`, `QA Test`)
  * Task Title
  * Priority indicator (`Low`, `Medium`, `High`, `Critical`)
  * Story Points pill (`1`, `2`, `3`, `5`, `8`)
  * Acceptance Criteria completion counter (e.g., `2/4`)
  * Assignee avatar initials

### 2.3 Task & Bug Detail Modal (Create & Edit)
* **FR-3.1 Create Task:** Clicking **"+ New Issue"** (or pressing `C`) opens a clean modal to create a new task/bug in any column.
* **FR-3.2 Edit & Inspect Task:** Clicking any card opens a detailed drawer/modal allowing users to edit:
  * Title & Markdown-friendly Description
  * Status Column (`Backlog`, `In Progress`, `QA Review`, `Done`)
  * Issue Type (`Feature`, `Bug`, `QA Test`)
  * Priority (`Low`, `Medium`, `High`, `Critical`)
  * Story Points (`1`, `2`, `3`, `5`, `8`, `13`)
  * Assignee Name
  * **Interactive Acceptance Criteria / QA Checklist:** Add, toggle, or delete sub-checklist items directly inside the task modal.
  * Delete Task button with confirmation.

### 2.4 Real-Time Sprint Analytics & QA Metrics
* **FR-4.1 Live Sprint Summary Bar / Analytics Panel:** Automatically recalculate metrics whenever tasks are moved, added, or updated:
  * **Sprint Completion %:** `(Completed Story Points / Total Story Points) * 100` with an animated progress bar.
  * **Active Bugs Counter:** Count of open `Bug` items not in `Done` (highlighted in red if any `Critical` bugs remain open).
  * **QA Review Queue:** Number of items currently awaiting QA verification.
  * **Visual Breakdown Charts (Recharts):**
    * *Workload by Status* (Bar or Donut chart)
    * *Issues by Priority & Type* (Stacked bar chart)

### 2.5 Instant Search & Multi-Criteria Filtering
* **FR-5.1 Live Search:** Filter cards in real time by Title, Task ID, or Assignee (`/` keyboard shortcut).
* **FR-5.2 Quick Filter Pills:** One-click toggle filters for:
  * Issue Type (`All`, `Feature`, `Bug`, `QA Test`)
  * Priority (`All`, `Critical`, `High`)
  * **"Bugs Only"** quick toggle for QA triage.

---

## 3. UI/UX Specifications

### 3.1 Aesthetic & Theme System
* **Design Philosophy:** Clean, high-craft SaaS productivity aesthetic inspired by **Linear** and **Vercel**. Crisp 1px borders, subtle hover elevations, and uncluttered typography.
* **Dual Theme Support:** Include a smooth **Dark Mode / Light Mode** toggle in the top navigation bar (defaulting to sleek Dark Mode `#0F1117` with `#181B23` cards and `#262A36` borders).
* **Typography:** `Inter` for UI and headings; `JetBrains Mono` for Task IDs (`FB-104`) and Story Point badges.

### 3.2 Semantic Color Tokens
* **Feature Badge:** Indigo / Blue (`#3B82F6`)
* **Bug Badge:** Rose / Red (`#EF4444`)
* **QA Test Badge:** Emerald / Teal (`#10B981`)
* **Priority Colors:**
  * `Critical`: `#EF4444` (Red)
  * `High`: `#F97316` (Orange)
  * `Medium`: `#EAB308` (Amber)
  * `Low`: `#64748B` (Slate)

### 3.3 Responsive Layout
* **Desktop:** Full 4-column horizontal Kanban grid with collapsible Analytics Panel at the top.
* **Tablet / Mobile:** Horizontally scrollable board columns with touch-friendly card controls and a fallback status dropdown inside the card modal for easy mobile movement.

---

## 4. Technical Stack & Deliverables

* **Framework:** React 19 + TypeScript + Vite
* **Styling:** Tailwind CSS + `lucide-react` icons
* **Drag & Drop:** `@dnd-kit/core` & `@dnd-kit/sortable`
* **Charts:** `recharts`
* **Testing:** `vitest` + `@testing-library/react` (unit tests covering sprint velocity calculation, filtering logic, and JSON import/export validation)
* **Deployment Ready:** Multi-stage `Dockerfile` (Nginx serving static Vite build) + comprehensive `README.md` with architecture notes and live demo instructions.

---

## 5. Recommended Folder Structure

```text
FlowBoard/
├── src/
│   ├── components/
│   │   ├── Navbar.tsx              # Brand, Load Demo, Export/Import, Theme Toggle
│   │   ├── SprintAnalytics.tsx     # Live KPIs, Progress Bar & Recharts visualizations
│   │   ├── FilterBar.tsx           # Search input & Type/Priority quick pills
│   │   ├── KanbanBoard.tsx         # DndContext & 4 workflow columns
│   │   ├── KanbanColumn.tsx        # Droppable column container with point totals
│   │   ├── TaskCard.tsx            # Sortable card with badges & checklist progress
│   │   └── TaskModal.tsx           # Create/Edit modal with Acceptance Criteria checklist
│   ├── data/
│   │   └── sampleSprint.ts         # Realistic pre-loaded QA/PM demo tasks
│   ├── hooks/
│   │   └── useLocalStorage.ts      # Safe state persistence hook
│   ├── utils/
│   │   ├── metrics.ts              # Pure functions for Sprint Velocity & QA stats
│   │   └── exportImport.ts         # JSON & CSV download/upload handlers
│   ├── tests/
│   │   └── metrics.test.ts         # Vitest unit tests for metrics & filters
│   ├── types/
│   │   └── flowboard.ts            # TypeScript interfaces
│   └── App.tsx
├── Dockerfile
├── package.json
└── README.md
```