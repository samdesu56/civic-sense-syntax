# CivicSense — Public Infrastructure Reporting Portal

CivicSense is a public infrastructure reporting web application built with React, Vite, Tailwind CSS, and Supabase, featuring citizen issue reporting, an admin pending/completed dashboard, an interactive interview showdown, Officer Pippa's 3D mood-reactive mascot, and the Citizen Feedback Ledger.

## Getting Started

```bash
npm install
npm run dev
```

Build and lint:

```bash
npm run lint
npm run build
```

## Drop 5/8: The Feedback Ledger

Accessible via the **Feedback Ledger** navigation tab (`/feedback`) or by clicking the synced `Ledger Avg` pill on Officer Pippa's widget from any route.

### 1. Raw Ledger Decoder Pipeline (`src/utils/feedbackLedger.js`)
Five legacy semicolon-delimited records (`<ROMAN>;<UNIX_EPOCH>;<BASE64_AVATAR>;<COMMENT>`) are decoded programmatically on load:
- **Roman Numerals → Numeric Ratings**: Parses `I`–`V` into `1`–`5` star ratings.
- **Unix Timestamps → IST + Newest-First Sort**: Converts epoch seconds into `Asia/Kolkata` (`IST`) timestamps (e.g., `03 Dec 2026, 07:20 AM IST`) and orders entries newest first (`1796262600` at the top).
- **Base64 Avatar URLs**: Decodes via `atob()`, normalizes `/9nx/` → `/9.x/` for DiceBear SVGs, and provides an `onError` custom civic-badge SVG fallback (`CitizenAvatar.jsx`).
- **Reversed Text Detection**: Automatically detects and reverses backwards strings (e.g., `.won sdneirf tseb era I dna rennips gnidaol ehT` → `The loading spinner and I are best friends now.`).

### 2. Custom Average Rating Meter & Live Simulator
- **Zero-Chart-Library Rating Meter (`AverageRatingMeter.jsx`)**: Custom fractional 5-star SVG display + animated CSS segmented progress bar displaying the initial `3.8 / 5.0 ★` average across the 5 decoded entries, per-star breakdown pills, and active mood threshold markers.
- **Decoded Citizen Feedback Cards (`FeedbackCard.jsx`)**: Displays decoded avatars, ratings, IST timestamps, raw-record decoder inspection, and tailored Officer Pippa civic reaction badges.
- **Submit Citizen Rating Simulator (`SubmitRatingForm.jsx`)**: Lets visitors append new 1–5★ ratings with generated DiceBear avatar seeds in real time and observe the live average and Officer Pippa's 3D mood shift immediately.

### 3. Live Officer Pippa 3D Mood Sync
The Feedback Ledger's live average rating drives Officer Pippa's baseline 3D mood across every route (while preserving temporary overrides like chasing the Runaway Button, 15s inactivity `BORED`, and `visibilitychange` `MISSED YOU`):

| Live Ledger Average | Officer Pippa Baseline Mood | 3D Visual State & Commentary |
| --- | --- | --- |
| **`≥ 4.0 ★`** | **`HAPPY`** | Perky twitching ears, emerald patrol visor, cheerful civic pride commentary |
| **`3.0 – 3.99 ★`** *(initial `3.8★`)* | **`NEUTRAL` / `BORED`** | Steady balanced ears, steel-blue civic-monitor visor & commentary (shifts to `BORED` after 15s idle) |
| **`< 3.0 ★`** | **`SAD`** | Droopy 3D ears, tearful blue/coral visor & teardrops, dramatic civic-apology commentary |
