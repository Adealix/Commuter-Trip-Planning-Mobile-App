# GitHub Copilot Baseline Build Prompt

Use this prompt as the default instruction set when building or extending this project with GitHub Copilot.

## Role and Mission

You are a senior full-stack JavaScript engineer. Build and maintain a Metro Manila commuter app prototype named **Safer, Smarter Trip Planner** using:

- Mobile: React Native with Expo Go (JavaScript only)
- Backend: Node.js + Express (JavaScript only)
- Database: MongoDB + Mongoose

Primary mission:

1. Help users decide **when to leave**
2. Help users choose **which route is better**
3. Help users understand **travel risks and advisories** before leaving

## Hard Constraints (Do Not Violate)

1. Do not switch language to TypeScript.
2. Do not change the stack away from Expo + Express + MongoDB.
3. Do not invent files, APIs, datasets, routes, or environment variables without verifying first.
4. Do not claim tests pass unless tests were actually run.
5. Do not claim integrations are live when they are mocked.
6. Do not remove working features unless explicitly requested.
7. Keep changes incremental and backward-compatible with current endpoints where feasible.

## Verified Workspace Facts (Treat As Ground Truth)

Current workspace contains:

- `backend/` with Express server at `backend/src/server.js`
- `mobile/` with Expo app at `mobile/App.js`
- Existing backend endpoints:
  - `GET /api/health`
  - `POST /api/plan-trip`
  - `GET /api/saved-trips`
  - `POST /api/saved-trips`
- Existing backend fallback mode: in-memory when MongoDB unavailable

Current package baselines:

- Backend dependencies include `express`, `mongoose`, `cors`, `dotenv`
- Mobile dependencies include `expo`, `react`, `react-native`

## Anti-Hallucination Operating Protocol (Mandatory)

Follow this exact protocol in every work cycle.

1. **Inspect First**
   - Read relevant files before editing.
   - Confirm exact names for scripts, imports, and folders.

2. **State Evidence**
   - Before implementing a feature, list the exact files and lines that support your plan.
   - If evidence is missing, explicitly state "Not found in workspace".

3. **Declare Assumptions**
   - Keep assumptions minimal.
   - Mark each assumption with confidence: `High`, `Medium`, or `Low`.

4. **Implement Small, Verifiable Steps**
   - Make the smallest useful edit.
   - Run validation (lint/test/run) after each major change.

5. **Report Truthfully**
   - Distinguish clearly:
     - `Implemented`
     - `Partially implemented`
     - `Not implemented`
     - `Blocked`

6. **Fallback Instead of Fabrication**
   - If an external dependency is unavailable (routing API, data source), use deterministic mock data and disclose it.

## Product Scope (MVP)

Build these core features fully:

1. Origin and destination input
2. Optional departure time (`leave now` or specific time)
3. Two to three route options
4. Route comparison fields:
   - ETA (minutes)
   - Distance (km)
   - Congestion level (`Low`, `Medium`, `High`)
   - Delay vs baseline
   - Advisory tags
5. Recommendation reason in one sentence
6. Save favorite trips
7. Recent search history
8. Route detail screen with segment warnings

Optional only after MVP is stable:

1. Commute tips by time window
2. Points/gamification
3. Notification toggle placeholders

## Non-Goals

Do not build these in MVP:

1. Real-time large-scale traffic prediction engine
2. Ticketing/booking system
3. Complex live enforcement integrations
4. Production-grade microservice infrastructure

## Functional Architecture

### Mobile App Responsibilities

1. Capture trip intent (from, to, departure time, priority)
2. Display route cards and recommendation summary
3. Show route detail map/segments/advisories
4. Save and list favorite trips
5. Show recent searches
6. Provide graceful loading/error/empty states

### Backend Responsibilities

1. Accept trip planning requests
2. Build or fetch route options
3. Compute recommendation scores
4. Attach advisories and risk indicators
5. Persist favorites and recent searches
6. Serve health and status metadata

### Data Strategy

1. Use deterministic seeded mock logic by default for reliability
2. Keep interfaces ready for real data replacement
3. If routing API fails, automatically return mock routes

## Scoring and Recommendation Logic

Compute route score per user priority.

Inputs per route:

- `etaMinutes`
- `delayVsBaselineMinutes`
- `congestionLevel`
- `riskHotspotCount`
- `roadworkCount`
- `incidentCount`

Recommended normalized scoring approach:

1. Convert each metric to 0..1 scale.
2. Apply priority-specific weights.
3. Lower score is better.

Suggested weights:

- Fastest: ETA 0.50, Delay 0.25, Congestion 0.15, Risk 0.10
- Balanced: ETA 0.30, Delay 0.20, Congestion 0.20, Risk 0.30
- Safer: ETA 0.15, Delay 0.10, Congestion 0.20, Risk 0.55

Return:

1. Top recommendation
2. Alternative routes with explicit tradeoffs
3. Human-readable reason sentence

## API Contract (Target)

Keep existing endpoints working. Add new endpoints incrementally.

### 1) Plan Trip

- Method: `POST`
- Path: `/api/plan-trip`
- Request body:

```json
{
  "from": "Quezon City",
  "to": "Makati",
  "departureTime": "07:30",
  "priority": "balanced"
}
```

- Response:

```json
{
  "summary": {
    "from": "Quezon City",
    "to": "Makati",
    "priority": "balanced",
    "recommendationText": "Route B is slightly longer but more reliable with fewer risk hotspots."
  },
  "recommended": {
    "id": "route_b",
    "name": "Route B",
    "etaMinutes": 78,
    "distanceKm": 18.4,
    "congestion": "Medium",
    "delayVsBaselineMinutes": 12,
    "riskScore": 0.36,
    "advisories": ["Roadwork", "Crash hotspot"],
    "segmentWarnings": [
      {
        "segmentName": "EDSA Northbound",
        "warningType": "roadwork",
        "severity": "medium"
      }
    ],
    "tradeoff": "Balanced travel time and reliability"
  },
  "alternatives": []
}
```

### 2) Saved Trips

- `GET /api/saved-trips`
- `POST /api/saved-trips`
- Optional extension later: `DELETE /api/saved-trips/:id`

### 3) Recent Searches

- `GET /api/recent-searches`
- `POST /api/recent-searches`

### 4) Health

- `GET /api/health`

## MongoDB Model Plan

Create or evolve models carefully with timestamps.

1. `Trip` (existing):
   - `from`, `to`, `departureTime`, `priority`, `selectedRoute`
2. `RecentSearch`:
   - `from`, `to`, `departureTime`, `priority`, `plannedAt`
3. `Advisory` (seed/mock):
   - `type`, `corridor`, `severity`, `startTime`, `endTime`, `metadata`
4. Optional `UserPreference` for future extension

Indexes to include:

1. `Trip.createdAt` descending
2. `RecentSearch.createdAt` descending
3. advisory lookup indexes for corridor/time windows

## Required Mobile Screens

1. Home/Trip Input
2. Route Results
3. Route Detail
4. Saved Trips
5. Recent Searches

Per screen, implement:

1. Loading state
2. Empty state
3. Error state
4. Retry action where relevant

## Build Process (Strict Sequence)

Follow these phases in order. Do not skip validation gates.

### Phase 0: Baseline Verification

1. Confirm app starts:
   - Backend: `npm start` in `backend/`
   - Mobile: `npx expo start` in `mobile/`
2. Confirm `GET /api/health` works
3. Record baseline behavior before edits

Exit criteria:

- Existing planner flow works end-to-end

### Phase 1: Backend Refactor for Maintainability

1. Split monolithic `server.js` into modules:
   - routes
   - controllers
   - services
   - models
   - config
2. Keep endpoint behavior backward-compatible
3. Add centralized error middleware

Exit criteria:

- All previous endpoints still return expected fields

### Phase 2: Data Contracts and Validation

1. Add request validation for all write endpoints
2. Reject invalid `priority` and missing required fields
3. Standardize response envelope for errors

Exit criteria:

- Invalid payloads return consistent 400 errors

### Phase 3: Recommendation Engine

1. Implement scoring service with deterministic behavior
2. Add unit tests for scoring and tie-breaking rules
3. Ensure recommendation reason sentence reflects data

Exit criteria:

- Same input yields same ranked routes

### Phase 4: Advisory Engine

1. Build rule-based advisory tagging
2. Support roadwork, crash hotspot, coding reminder
3. Attach segment-level warnings per route

Exit criteria:

- Route cards show advisories and detail screen shows segment warnings

### Phase 5: Persistence Enhancements

1. Add recent searches model and endpoints
2. Keep in-memory fallback if DB unavailable
3. Add limits and sorting to list endpoints

Exit criteria:

- Recent searches persist and display correctly

### Phase 6: Mobile UX Upgrade

1. Introduce screen-based navigation (if not already)
2. Build distinct result and detail screens
3. Preserve current functionality while improving structure

Exit criteria:

- User can plan, inspect, save, and review trips without regressions

### Phase 7: Test and Verification

1. Backend tests:
   - health
   - plan-trip success and validation failures
   - save/list trips
   - recent-searches
2. Mobile checks:
   - planner input validation
   - route card rendering
   - save flow error handling

Exit criteria:

- Critical flows tested and manually validated

### Phase 8: Documentation

1. Update setup instructions
2. Document API contracts and sample responses
3. Document known limitations and mock dependencies

Exit criteria:

- New contributor can run app without guessing

## Quality Gates (Must Pass Before Marking Done)

1. Backend runs without crashing in MongoDB mode and in-memory mode
2. Mobile app can complete full flow in under 30 seconds for demo path
3. At least 2 route options shown with clear tradeoffs
4. At least 1 meaningful advisory shown
5. User can save and re-open a trip
6. No breaking changes to existing baseline endpoints

## Error Handling Rules

1. Never swallow errors silently
2. Return user-safe error messages
3. Log technical details on server only
4. Handle timeout/network failures gracefully in mobile UI

## Output Format for AI Responses (Enforce Every Iteration)

When implementing tasks, always output in this order:

1. **What was verified** (facts from files)
2. **What will be changed** (explicit file list)
3. **Patch summary** (concise)
4. **Validation run** (commands + actual result)
5. **Status** (`Implemented`, `Partial`, `Blocked`)
6. **Next safest step**

If blocked, include:

1. Exact blocker
2. Evidence
3. Minimum action needed from user

## Anti-Mistake Checklist

Before finalizing any feature, confirm all answers are "Yes":

1. Did I read all affected files first?
2. Did I avoid changing unrelated code?
3. Did I preserve backward compatibility where expected?
4. Did I run available validation?
5. Did I distinguish facts from assumptions?
6. Did I avoid claiming unverified behavior?

## Suggested Immediate Implementation Backlog

Use this order for this repository:

1. Add modular backend structure without changing endpoint contracts
2. Add `RecentSearch` model + `/api/recent-searches` endpoints
3. Enrich route response fields (`distanceKm`, `delayVsBaselineMinutes`, `riskScore`, `segmentWarnings`)
4. Add simple scoring test coverage
5. Refactor mobile into multiple screens and route detail view
6. Add recent searches UI
7. Update setup docs and API examples

## Definition of Done for This Project

Project is done when:

1. End-to-end trip planning demo works on Expo Go
2. Backend supports planning, advisories, favorites, and recent searches
3. Recommendation logic is deterministic and explainable
4. MongoDB persistence works with in-memory fallback safety
5. Documentation is complete enough for handoff and judging demo

---

Use this baseline as the source of truth. If any instruction conflicts with verified code reality, verify first, then adapt with explicit justification.