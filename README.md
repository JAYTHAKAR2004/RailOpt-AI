# RailOpt AI — Intelligent Railway Maintenance & Block Scheduling System

[![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-TypeScript-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-Frontend-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Status](https://img.shields.io/badge/Status-Active_Prototype-F59E0B)](#safety-and-limitations)

**RailOpt AI** is an AI-powered railway operations decision-support platform designed to improve railway maintenance planning, track-block scheduling, conflict detection, and delay mitigation.

> **Important Disclaimer:** All network topologies, station coordinates, train schedules, and maintenance scenarios in this repository are **synthetic demonstration data**. RailOpt AI is a decision-support prototype and is **not** connected to or representative of official Indian Railways infrastructure, live signalling, or operational block authorization systems.

---

## Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Proposed Solution](#proposed-solution)
- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Architecture Component Explanation](#architecture-component-explanation)
- [Technology Stack](#technology-stack)
- [Project Directory Structure](#project-directory-structure)
- [Railway Network Simulation](#railway-network-simulation)
- [Optimization Approach](#optimization-approach)
- [Machine Learning Approach](#machine-learning-approach)
- [API Documentation](#api-documentation)
- [Installation and Setup](#installation-and-setup)
- [Running the Backend](#running-the-backend)
- [Running the Frontend](#running-the-frontend)
- [Testing](#testing)
- [Example API Endpoints](#example-api-endpoints)
- [Future Enhancements](#future-enhancements)
- [Safety and Limitations](#safety-and-limitations)
- [Contribution Guidelines](#contribution-guidelines)
- [License](#license)

---

## Overview

RailOpt AI combines network modeling, discrete-event simulation, constraint optimization, and predictive analytics into a unified operations control interface.

The platform is designed to integrate:
- Railway network and asset modeling (stations, track sections, trains, maintenance teams)
- Train movement simulation and track occupancy monitoring
- Maintenance request lifecycle management and block scheduling
- Constraint-based schedule optimization to minimize priority train delays
- Machine learning-based maintenance duration, delay, and track failure risk prediction
- Interactive geographical network visualization and operational analytics

The initial backend prototype is designed around a compact synthetic corridor (5 stations, 6 track sections, 15 simulated trains, 4 maintenance teams), while the React frontend ships with an expanded 10-station / 11-track synthetic demonstration dataset so every control-room view can be explored independently before full backend integration.

---

## Problem Statement

Railway networks must balance high-density passenger and freight traffic against essential preventive and corrective track maintenance. In practice:
- **Scheduling conflicts:** Maintenance possession windows frequently overlap with high-priority express or freight slots, causing cascading delays.
- **Fragmented visibility:** Track occupancy, caution orders, maintenance team availability, and train positions are often tracked across disconnected tools.
- **Reactive planning:** Maintenance durations and delay propagation are hard to estimate manually without simulation and historical pattern modeling.

---

## Proposed Solution

RailOpt AI provides a centralized decision-support workbench where planners and controllers can:
1. Inspect network topology, track capacities, and active restrictions on an interactive map.
2. Track train movements, priorities, and projected delays in real time.
3. Submit, prioritize, and schedule maintenance requests with team allocation.
4. Detect block-versus-train overlaps on a unified scheduling timeline.
5. Run constraint-based optimization (planned backend solver) to shift maintenance windows into low-impact slots and compare before-versus-after metrics.
6. Review predictive risk indicators (with clear provenance tags distinguishing simulated baselines from trained-model inference).

---

## Key Features

### Implemented in Repository
- **Backend Domain Models (`backend/app/models/railway.py`):** Pydantic v2 models for `Station`, `TrackSection` (with positive distance/capacity and source != destination validation), `Train` (`express`, `superfast`, `passenger`, `freight`, priority 1–5), and `MaintenanceTeam`.
- **Network Registry (`backend/app/simulation/network.py`):** `RailwayNetwork` class supporting station/track/train/team registration, duplicate and missing-endpoint checks, lookups, and `get_network_summary()`.
- **FastAPI Entrypoint (`backend/app/main.py`):** Configured with `CORSMiddleware` for Vite (`http://localhost:5173`), `/`, `/health`, and `/api/v1/health`.
- **Enterprise Control-Room Frontend (`frontend/`):** Complete React + TypeScript + Vite + Tailwind CSS application with 10 interactive views, Axios service layer (`http://localhost:8000` with automatic demonstration-data fallback), Recharts analytics, React Leaflet map, CSV/JSON report export, modals, confirmation dialogs, and toast notifications.

### Planned / Under Development
- **Discrete-Event Train Simulation (SimPy):** Time-stepped train movement and track reservation engine in the backend.
- **Constraint Optimization Solver (Google OR-Tools):** Backend `/api/v1/optimization/*` endpoints to compute optimal maintenance windows.
- **Machine Learning Inference (Scikit-learn):** Trained models for maintenance duration, train delay, and track degradation risk.
- **Persistence & Streaming:** PostgreSQL, Redis, Apache Kafka, and containerized deployment via Docker/Nginx.

---

## System Architecture

```mermaid
flowchart TB
  subgraph L1["Layer 1: User Interface (React + TypeScript + Vite — Implemented with Demo Fallback)"]
    UI_Dash["Overview Dashboard"]
    UI_Net["Railway Network Map (React Leaflet)"]
    UI_Trains["Train Operations"]
    UI_Tracks["Track Monitoring"]
    UI_Maint["Maintenance Management"]
    UI_Sched["Block Scheduling"]
    UI_Opt["Optimization Center"]
    UI_AI["AI Predictions & Analytics (Recharts)"]
  end

  subgraph L2["Layer 2: API Gateway & Backend (FastAPI + Uvicorn)"]
    GW_App["FastAPI App & CORS Middleware (Implemented)"]
    GW_Router["API v1 Router /api/v1 (Implemented)"]
    GW_Health["Health Endpoint /health (Implemented)"]
    GW_Net["Network, Stations & Tracks API (Planned)"]
    GW_Train["Train Management API (Planned)"]
    GW_Maint["Maintenance & Scheduling API (Planned)"]
    GW_Opt["Optimization & Analytics API (Planned)"]
  end

  subgraph L3["Layer 3: Core Processing"]
    Core_Net["RailwayNetwork Registry (Implemented)"]
    Core_Sim["Train Movement Simulation — SimPy (Planned)"]
    Core_Occ["Track Occupancy Engine (Planned)"]
    Core_Sched["Maintenance Scheduling Engine (Planned)"]
    Core_Opt["Constraint Solver — Google OR-Tools (Planned)"]
    Core_ML["ML Prediction Engine — Scikit-learn (Planned)"]
  end

  subgraph L4["Layer 4: Data & Messaging (Planned)"]
    DB_PG[("PostgreSQL Database")]
    Cache_Redis[("Redis Cache")]
    Stream_Kafka["Apache Kafka Event Stream"]
  end

  subgraph L5["Layer 5: Infrastructure (Planned)"]
    Infra_Nginx["Nginx Reverse Proxy"]
    Infra_Docker["Docker & Docker Compose"]
  end

  UI_Dash & UI_Net & UI_Trains & UI_Tracks & UI_Maint & UI_Sched & UI_Opt & UI_AI -->|Axios REST JSON| Infra_Nginx
  Infra_Nginx --> GW_App
  GW_App --> GW_Router
  GW_Router --> GW_Health & GW_Net & GW_Train & GW_Maint & GW_Opt

  GW_Net --> Core_Net
  GW_Train --> Core_Sim
  Core_Sim --> Core_Occ
  GW_Maint --> Core_Sched
  GW_Opt --> Core_Opt
  GW_Opt --> Core_ML

  Core_Net & Core_Sched & Core_Opt --> DB_PG
  Core_Occ & Core_ML --> Cache_Redis
  Core_Sim & Core_Occ --> Stream_Kafka
  Infra_Docker -.->|Container Orchestration| GW_App & DB_PG & Cache_Redis & Stream_Kafka
```

> **Implementation Note:** Components labeled **Implemented** exist in the current codebase (`frontend/`, `backend/app/main.py`, `backend/app/api/v1/`, `backend/app/models/railway.py`, `backend/app/simulation/network.py`). Components labeled **Planned** represent the target system architecture and are currently represented in the frontend via cleanly separated demonstration data in `frontend/src/data/`.

---

## Architecture Component Explanation

### Layer 1: User Interface
Modular React + TypeScript SPA organized into `pages/`, `components/`, `services/`, `hooks/`, `types/`, and `data/`. Communicates exclusively through typed Axios services in `frontend/src/services/` and falls back to synthetic demonstration data when the backend is offline or an endpoint is not yet implemented.

### Layer 2: API Gateway / Backend
FastAPI application (`backend/app/main.py`) configured with `CORSMiddleware`, versioned routing under `/api/v1`, Pydantic validation, and OpenAPI docs (`/docs`, `/redoc`).

### Layer 3: Core Processing
Houses the domain registry (`RailwayNetwork`) and planned computation engines for SimPy train simulation, track occupancy tracking, maintenance conflict detection, OR-Tools constraint optimization, and Scikit-learn predictive models.

### Layer 4 & Layer 5: Data, Messaging & Infrastructure
Planned persistence (PostgreSQL), low-latency telemetry caching (Redis), asynchronous event streaming (Apache Kafka), and containerized deployment (Docker, Docker Compose, Nginx).

### Architecture Design Principles
- **Modular architecture & separation of concerns:** Domain models, simulation logic, API routes, frontend services, and mock datasets live in dedicated modules.
- **RESTful API design:** Versioned `/api/v1` endpoints with strict Pydantic schemas (`extra="forbid"`).
- **Simulation-driven decision support:** Operational changes are evaluated against simulated capacity and priority rules before recommendation.
- **Constraint-based optimization:** Hard safety/capacity rules and soft delay-minimization objectives are separated from UI presentation.
- **Future extensibility:** Event-driven streaming and containerized services can be introduced incrementally behind the existing API contracts.

---

## Technology Stack

### Currently Implemented
| Layer | Technologies |
|---|---|
| **Backend** | Python 3.12, FastAPI, Pydantic, Pydantic Settings, Uvicorn |
| **Backend Packages Installed** | `simpy`, `numpy`, `pandas` (listed in `requirements.txt` for simulation/data work) |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React, Recharts, React Leaflet, Leaflet, Axios |
| **Testing** | Pytest (`backend/tests/`) |

### Planned / Target Stack
| Layer | Technologies |
|---|---|
| **Optimization** | Google OR-Tools |
| **Machine Learning** | Scikit-learn |
| **Data & Messaging** | PostgreSQL, Redis, Apache Kafka |
| **Infrastructure** | Docker, Docker Compose, Nginx |

---

## Project Directory Structure

```text
RailOpt AI/
├── .gitignore
├── README.md
├── requirements.txt
├── backend/
│   ├── requirements.txt
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                        # FastAPI app, CORS, /, /health, /api/v1
│   │   ├── api/
│   │   │   └── v1/
│   │   │       ├── router.py              # API v1 router
│   │   │       └── endpoints/
│   │   │           └── health.py          # /health endpoint handler
│   │   ├── core/
│   │   │   └── config.py                  # Pydantic BaseSettings configuration
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   └── railway.py                 # Station, TrackSection, Train, MaintenanceTeam
│   │   └── simulation/
│   │       ├── __init__.py
│   │       └── network.py                 # RailwayNetwork registry & summary
│   └── tests/
│       ├── __init__.py
│       ├── test_railway_models.py         # Pydantic model validation tests
│       └── test_railway_network.py        # RailwayNetwork unit tests
└── frontend/
    ├── index.html
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts
    └── src/
        ├── App.tsx                        # React Router routes for all 10 sections
        ├── main.tsx
        ├── index.css                      # Tailwind v4 + dark OCC theme + Leaflet styles
        ├── types/                         # TypeScript domain & operations interfaces
        ├── data/                          # Separated synthetic demonstration datasets
        ├── services/                      # Axios client + 8 modular API services
        ├── hooks/                         # useAsyncData, useApiHealth, NotificationContext
        ├── components/
        │   ├── common/                    # DataTable, KpiCard, StatusBadge, Modal, ConfirmDialog
        │   ├── layout/                    # AppLayout, Sidebar, Topbar
        │   └── maps/                      # RailwayNetworkMap (React Leaflet)
        └── pages/                         # All 10 operational views
```

---

## Railway Network Simulation

The implemented core in `backend/app/models/railway.py` and `backend/app/simulation/network.py` defines:
- **`Station`:** `station_id`, `name`, `city`.
- **`TrackSection`:** `track_id`, `source_station`, `destination_station`, `distance_km (> 0)`, `capacity (>= 1)`, validated so source and destination stations cannot be identical.
- **`Train`:** `train_id`, `train_name`, `train_type` (`express`, `superfast`, `passenger`, `freight`), `priority` (`1–5`), `average_speed (> 0)`.
- **`MaintenanceTeam`:** `team_id`, `team_name`, `specialization`, `available`.
- **`RailwayNetwork`:** Enforces station existence before track registration, prevents duplicate IDs, and provides `get_network_summary()`.

**Planned Simulation Extension:** Connecting `SimPy` discrete-event processes to simulate train traversal times, track slot reservations, caution-order speed reductions, and maintenance possession blocks.

---

## Optimization Approach

*(Planned backend solver — demonstrated in the frontend Optimization Center)*

The optimization engine is designed to formulate maintenance block scheduling as a constrained scheduling problem using **Google OR-Tools**:
- **Objective:** Minimize weighted train delay across priority tiers (`P1` Superfast/Express prioritized over `P4–P5` Passenger/Freight) while completing required maintenance within the planning horizon.
- **Constraints:**
  - Track capacity ceilings and single-line possession exclusivity
  - Non-overlapping maintenance team assignments with inter-corridor travel buffers
  - Preferred maintenance time windows and priority-train zero-block windows

---

## Machine Learning Approach

*(Planned backend models — clearly marked as **Simulated Prediction** in the frontend AI Predictions view)*

Target predictive capabilities using **Scikit-learn**:
- **Maintenance Duration Prediction:** Regression model estimating actual block duration from maintenance type, track geometry, and historical crew performance.
- **Train Delay Forecasting:** Predicting corridor delay propagation during active speed restrictions or blocks.
- **Track Failure Risk Scoring:** Classification/risk scoring (`0–100`) to prioritize preventive maintenance before asset degradation causes unplanned outages.

---

## API Documentation

### Currently Implemented Endpoints
- `GET /` — API welcome metadata (`message`, `docs`, `health`)
- `GET /health` — Service health status (`status`, `service`, `version`)
- `GET /api/v1/health` — Versioned health check via `api_router`
- `GET /docs` — Interactive Swagger UI
- `GET /redoc` — ReDoc API reference

### Planned Endpoints (Wired in `frontend/src/services/`)
- `GET /api/v1/network/summary`, `GET /api/v1/network/overview`
- `GET /api/v1/stations`, `GET /api/v1/stations/{station_id}`
- `GET /api/v1/tracks`, `GET /api/v1/tracks/{track_id}`
- `GET /api/v1/trains`, `GET /api/v1/trains/{train_id}`
- `GET /api/v1/maintenance/teams`, `GET /api/v1/maintenance/requests`, `POST /api/v1/maintenance/requests`, `PATCH /api/v1/maintenance/requests/{request_id}`
- `GET /api/v1/scheduling`
- `GET /api/v1/optimization/latest`, `POST /api/v1/optimization/run`
- `GET /api/v1/analytics/overview`, `GET /api/v1/analytics/predictions`

---

## Installation and Setup

Run the following commands in **Windows PowerShell**:

### 1. Clone the Repository
```powershell
git clone https://github.com/JAYTHAKAR2004/RailOpt-AI.git
cd RailOpt-AI
```

### 2. Backend Setup (Python Virtual Environment)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r ..\requirements.txt
```

### 3. Frontend Setup (Node.js & npm)
```powershell
cd ..\frontend
npm install
```

---

## Running the Backend

From the `backend/` directory with `.venv` activated:

```powershell
python -m uvicorn app.main:app --reload
```

- API base URL: `http://127.0.0.1:8000`
- Swagger docs: `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/health`

---

## Running the Frontend

From the `frontend/` directory:

```powershell
npm run dev
```

- Frontend URL: `http://localhost:5173`
- Production build check:

```powershell
npm run build
```

> If the FastAPI backend is not running or an endpoint is not yet implemented, the frontend automatically operates in **Demo Mode** using synthetic data in `frontend/src/data/`.

---

## Testing

Run the backend test suite from the `backend/` directory:

```powershell
pytest -v
```

Current test coverage includes:
- `backend/tests/test_railway_models.py` — Pydantic validation for `Station`, `TrackSection`, `Train`, and `MaintenanceTeam`
- `backend/tests/test_railway_network.py` — `RailwayNetwork` registration, duplicate checks, missing station guards, and summary generation

---

## Example API Endpoints

### Check Backend Health (Implemented)
```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8000/health" -Method Get
```

Example response:
```json
{
  "status": "healthy",
  "service": "RailOpt AI Backend",
  "version": "1.0.0"
}
```

### Check Versioned Health (Implemented)
```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:8000/api/v1/health" -Method Get
```

---

## Future Enhancements

- Implement SimPy-based discrete-event train movement and occupancy simulation endpoints in `backend/app/simulation/`.
- Add FastAPI CRUD endpoints for stations, tracks, trains, maintenance requests, and block schedules.
- Integrate Google OR-Tools solver for automated conflict-free maintenance window allocation.
- Train and serve Scikit-learn models for delay and maintenance duration forecasting.
- Add PostgreSQL persistence, Redis caching, Kafka event streaming, and Docker Compose deployment manifests.

---

## Safety and Limitations

- **Decision-Support Prototype Only:** RailOpt AI is **not** a railway signalling system, interlocking controller, or operational block authorization tool.
- **Synthetic Data:** All stations, tracks, trains, schedules, and predictions in this repository are synthetic demonstration datasets and must not be used for real-world railway dispatching.
- **Simulated AI & Optimization Outputs:** Until backend OR-Tools and Scikit-learn services are implemented, optimization results and AI predictions displayed in the UI are demonstration/simulated baselines.

---

## Contribution Guidelines

1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Keep backend domain/simulation logic modular and add `pytest` unit tests under `backend/tests/`.
3. Keep frontend changes type-safe (`npm run build` must pass with zero TypeScript errors).
4. Submit a pull request clearly describing your changes and verification steps.

---

## License

License not yet specified in the repository (a `LICENSE` file has not been added yet).
