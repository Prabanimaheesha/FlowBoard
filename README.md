# FlowBoard — Interactive Agile Sprint & QA Bug Tracker

**FlowBoard** is a local-first, zero-backend Agile Sprint Planning and QA Bug Tracking single-page application inspired by Linear and Trello. Built with **React 19**, **TypeScript**, **Tailwind CSS**, **@dnd-kit**, **Lucide Icons**, and **Recharts**, it persists state automatically in `localStorage` and ships with a pre-loaded realistic release sprint so visitors can test every workflow immediately.

---

## Key Features

- **Zero-Friction Sample Sprint:** Automatically seeds 14 realistic sprint issues (`Feature`, `Bug`, and `QA Test` items) on first visit, with one-click **Load Sample Sprint** and **Clear Board** controls.
- **Smooth Drag-and-Drop Kanban:** Move cards across `Backlog`, `In Progress`, `QA Review`, and `Done` or reorder within columns via `@dnd-kit/core` and `@dnd-kit/sortable`.
- **Rich Issue Cards & Inspector Modal:** View Task ID (`FB-XXX`), Issue Type badge, Priority indicator, Story Points pill, Acceptance Criteria progress (`2/4`), and Assignee initials. Click any card—or press `C`—to create/edit tasks, preview Markdown descriptions, and manage interactive Acceptance Criteria checklists.
- **Live Sprint Velocity & QA Telemetry:** Real-time calculation of Sprint Completion %, Open Active Bugs (highlighting Critical blockers), QA Review Queue, and interactive **Recharts** visualizations (*Workload by Status* & *Issues by Priority & Type*).
- **Instant Search & Multi-Criteria Filtering:** Press `/` to search across Title, Task ID, or Assignee, or toggle quick pills (`Feature`, `Bug`, `QA Test`, `Critical`, `High`, and **Bugs Only** QA triage).
- **Portability (JSON & CSV):** Export/import full workspace backups (`flowboard-backup.json`) with schema validation, and export filtered sprint reports to `.csv` for Jira/Excel stakeholders.
- **Dual Theme System:** Sleek Linear-inspired Dark Mode (`#0F1117` / `#181B23` / `#262A36`) and crisp Light Mode toggle.

---

## Architecture Overview

```text
src/
├── components/
│   ├── Navbar.tsx              # Brand, Load Sample Sprint, Clear, JSON/CSV Export & Import, Theme Toggle
│   ├── SprintAnalytics.tsx     # Live KPIs, Progress Bar, and Recharts charts
│   ├── FilterBar.tsx           # Live search ('/') and Type/Priority/Bugs-Only pills
│   ├── KanbanBoard.tsx         # DndContext, sensors, and DragOverlay
│   ├── KanbanColumn.tsx        # Droppable column with issue count & story point totals
│   ├── TaskCard.tsx            # Sortable issue card with semantic badges & AC counter
│   └── TaskModal.tsx           # Create/Edit modal with Markdown preview & QA checklist
├── data/
│   └── sampleSprint.ts         # 14 pre-loaded release sprint tasks
├── hooks/
│   └── useLocalStorage.ts      # Safe schema-validated localStorage persistence
├── utils/
│   ├── metrics.ts              # Pure sprint velocity, filtering, and ID utilities
│   ├── exportImport.ts         # JSON backup schema validator & RFC-4180 CSV exporter
│   └── styles.ts               # Semantic badge & priority color tokens
├── types/
│   └── flowboard.ts            # Core TypeScript domain types
└── tests/
    ├── metrics.test.ts         # Vitest unit tests for metrics, filters, JSON & CSV
    └── app.test.tsx            # React Testing Library integration tests
```

---

## Getting Started

### Local Development

```bash
npm install
npm run dev
```

### Production Build & Unit Tests

```bash
npm run test
npm run build
```

### Docker Deployment (Nginx Multi-Stage)

```bash
docker build -t flowboard:latest .
docker run -p 8080:80 flowboard:latest
```

Then open `http://localhost:8080` in your browser.
