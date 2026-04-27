# FT42 Army Builder Implementation Plan

This document outlines the architecture and implementation plan for the Fire Team 1942 Army Builder web application, based on the `App FT42 Army Builder Technical Design.md` specification.

## User Review Required

> [!IMPORTANT]
> - The application will be created within the `C:\Code\FireteamArmory` directory to match your open workspace files. (I will create this directory since it doesn't currently exist in the file system tree).
> - We will use **Vite + React + TypeScript** for the frontend.
> - We will use **Tailwind CSS** for modern, dynamic styling with dark mode and vibrant accents to create a premium feel.
> - We will use **Zustand** for state management, tracking the complex hierarchical roster data.
> - We will use **JSON flat files** as our initial "database" for the core game data (Nations, Divisions, Units, Weapons). This satisfies the requirement for a light database that can be swapped out for a relational database later.

## Open Questions

> [!WARNING]
> 1. Is `C:\Code\FireteamArmory` the correct path for the new project? I noticed your IDE had a file open there, but the directory wasn't found when I checked. If you prefer `C:\Code\FT42\army-builder`, let me know.
> 2. The technical design mentions "Strategy pattern for validation" and specific point formulas. I will implement these as pure TypeScript functions that can be reused later if a backend is added. Is this acceptable?

## Proposed Architecture & Changes

The project will be a Single Page Application (SPA) designed for "hot-seat" sharing on a laptop.

### 1. Project Initialization & Tooling
- **Framework**: `vite` with `react-ts` template.
- **Styling**: `tailwindcss`, `postcss`, `autoprefixer`.
- **State Management**: `zustand` (with `persist` middleware for local storage).
- **Icons & Components**: `lucide-react` for icons. 

### 2. Data Access Layer (Swappable Database)
To ensure we can swap JSON files for a relational DB (like PostgreSQL) later, we will implement a Data Access Object (DAO) pattern.
- `src/data/db.ts`: Interface definitions for Nations, Divisions, UnitTemplates, etc.
- `src/data/json-db.ts`: Implementation of the interfaces using static JSON files loaded at runtime.
- `src/data/static/nations.json`, `divisions.json`, `units.json`, etc.

### 3. Core Engine (Validation & Points)
- `src/engine/calculator.ts`: Recursive point calculator as defined in the spec.
- `src/engine/validator.ts`: FOC validation rules (e.g., Airborne cannot have vehicles, Mechanized requires vehicles).
- `src/engine/combat.ts`: Veterancy and probability matrices.

### 4. UI/UX Design System
- **Theme**: A premium, military-inspired dark mode aesthetic (e.g., slate grays, tactical greens, vibrant accent colors for interactions).
- **Typography**: Modern fonts like 'Inter' or 'Roboto'.
- **Components**:
  - `ArmyHeader`: Select Nation, Division, and overall Army Veterancy.
  - `SquadList`: Display selected squads, with accordion/expandable details for models and assets.
  - `UnitBuilder`: Interface for adding Special Forces and configuring exact model counts and specialisms.
  - `DataCard`: Digital data card rendering for units showing Hit/Skill thresholds and weapon profiles.
  - `ValidationPanel`: Real-time display of list legality (e.g., "Missing Compulsory Vehicle").

### 5. Step-by-Step Implementation

#### Phase 1: Setup & Data Modeling
1. Initialize Vite React project.
2. Define TypeScript interfaces for the FT42 Schema (Nations, Divisions, UnitTemplates, etc.).
3. Populate static JSON files with core rules data from the design doc.

#### Phase 2: Engine & State
1. Set up Zustand store for the Roster state.
2. Implement the recursive Point Calculator.
3. Implement the Division Force Organisation (DFO) validator.

#### Phase 3: UI Construction
1. Setup Tailwind and global CSS variables for a premium look.
2. Build the main layout (Header, Roster View, Unit Selection Panel).
3. Build the Data Card component for viewing unit stats dynamically based on veterancy.

#### Phase 4: Polish & Export
1. Implement localStorage persistence.
2. Add export/import roster functionality as JSON.

## Verification Plan

### Automated Tests
- N/A for now, will rely on Vite dev server validation and TypeScript strict mode.

### Manual Verification
- Run `npm run dev` and test the following:
  - Create a US Mechanised division list, verify it throws an error if a squad lacks a transport.
  - Change squad veterancy and verify point totals recalculate correctly.
  - Attempt to add vehicles to an Airborne division and verify the UI prevents it.
  - Verify UI aesthetics are premium, responsive, and suitable for laptop sharing.
