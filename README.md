# SafeSphere AI – Personal Safety & Emergency Assistant

**Track**: Agents for Good  
**SafeSphere AI** is a personal safety companion built for students, elderly individuals, travelers, children, and women. It coordinates a team of simulated AI agents to handle distress triggers, geocode locations, route through safe streets, identify nearest responders, and advise on crisis protocols in real-time.

---

## 📸 Interface Preview

### 1. Dashboard & Agent Console
The homepage contains a 3-second countdown emergency SOS beacon, active journey tracking, fake call simulators, device sensor monitors, and a real-time console tracing Coordinator Agent actions.
![SafeSphere AI Dashboard](./screenshots/dashboard.png)

### 2. Route Safety Agent & Service Locator
Translates queries via Nominatim geocoding, queries OSRM walking paths, colors routes by security parameters, and displays active CCTV/patrol check-points.
![SafeRoutes Mapping](./screenshots/routing.png)

### 3. AI Safety Advisor Chat
Pre-programmed rule-based agent answering self-defense, medical CPR, natural disaster, and intrusion questions.
![AI Chatbot](./screenshots/chatbot.png)

---

## 🚨 Multi-Agent Architecture

1. **Coordinator Agent**: The brain of the system. Captures user clicks, microphone feeds, or sensor updates, and routes them to sub-agents while outputting active developer logs.
2. **SOS Agent**: Handles emergency distress warnings, SMS/email broadcast simulations, and triggers Web Audio warning sirens.
3. **Route Safety Agent**: Scores paths (Green = Low Risk, Red = High Risk) based on light metrics, pedestrian activity, and safety nodes.
4. **Location Agent**: Plots nearest hospitals, police precincts, pharmacies, shelters, and fire stations on an interactive Leaflet map.
5. **Safety Advisor Agent**: Formulates immediate advice and de-escalation actions inside the AI chat interface.

---

## 🛠️ Key Features

- **Distress Beacon (SOS)**: Large interactive circular trigger with a cancel-able countdown and automatic local-storage contact broadcasts.
- **Web Audio Tones**: Generates dual-tone alarm warning sirens and realistic telephone ringbacks synthetically in the browser.
- **Accurate Address Mapping**: Integrates free **OpenStreetMap Nominatim Geocoding** and **OSRM Routing** APIs.
- **Voice-Activated Dispatch**: Continuously monitors audio streams via the **Web Speech API** for phrases like *"help me"* and *"I need assistance"*.
- **Accident / Fall Sensors**: Simulates accelerometer shock readings (`G-force > 25.0`) to trigger auto-emergency cascades.
- **Multilingual Support**: Instantaneous translations between English, Hindi, Spanish, and French.

---

## 🤖 CI/CD Automation Workflow

This repository includes a GitHub Actions workflow in `.github/workflows/deploy.yml` that handles automated compilation and deployments:
- **Triggers**: On every `push` to the `main` branch.
- **Actions**: Installs Node packages, builds production bundles via Vite, and uploads the compiled folder directly to **GitHub Pages**.

---

## 🚀 Local Installation & Quickstart

To run this application locally:

### 1. Clone the repository
```bash
git clone <your-repository-url>
cd capstone
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run in Development Mode
```bash
npm run dev
```

Open `http://localhost:5173` in your browser.
