# Sustainability Analytics Dashboard

[![React/Preact](https://img.shields.io/badge/Preact-10.x-673ab8?style=flat&logo=preact&logoColor=white)](https://preactjs.com/)
[![Chart.js](https://img.shields.io/badge/Chart.js-4.x-FF6384?style=flat&logo=chartdotjs&logoColor=white)](https://www.chartjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

A lightweight, high-performance web dashboard built with Preact and `bpmn-js`. It connects to the Camunda execution engine to render real-time sustainability metrics, overlaying data directly onto interactive BPMN process diagrams.

This application is **Part 3 of a 3-Tier Architecture**:
1.  **[Sustainability Extension](https://github.com/FabioBrocs/bpmn-sustainability-engine):** The Camunda Modeler UI plugin.
2.  **[Spring Boot Sustainability Engine](https://github.com/FabioBrocs/bpmn-sustainability-extension):** The Java backend executing the metrics.
3.  **Sustainability Analytics Dashboard (This Repo):** The React frontend.

---

## Features

-   **Interactive BPMN Canvas:** Fetches the deployed XML process automatically. Click on tasks to isolate their specific sustainability data.
-   **Dynamic Overlays:** Process steps containing sustainability definitions spawn interactive "Leaf" badges indicating recorded metrics.
-   **Real-Time Data Visualization:** Renders raw IoT inputs and complex calculated formulas using Chart.js line charts. 
-   **Textual Categorical Mapping:** Translates numeric data dynamically into human-readable text on the Y-Axis (e.g., "Perfect", "Too Hot") based on the central dictionary.
-   **Cross-Comparison:** Hold `Ctrl` (or `Cmd`) while clicking indicators to stack and compare multiple charts simultaneously.
-   **Multi-Dimensional Filtering:** Filter incoming execution data by Target Values (e.g., *Improving Comfort*) or Dimensions (e.g., *Environmental*).

---

## Installation & Usage

### Prerequisites
- Node.js (v16 or higher)
- NPM or Yarn

### Setup

**1. Clone and Install:**
```bash
git clone <this-repository-url>
cd sustainability-analytics-dashboard
npm install
```

**2. Configure the Backend Connection:**
Open `src/services/api.js` and ensure the `BACKEND_URL` points to your running Spring Boot Sustainability Engine:

```javascript
const USE_MOCK_DATA = false; 
const BACKEND_URL = 'http://localhost:8080/api/dashboard';
```
*(Note: You can set `USE_MOCK_DATA = true` to run the dashboard entirely offline using the local mock datasets).*

**3. Run the Development Server:**
```bash
npm start
```
The application will be available at `http://localhost:8080` (or the port defined by your bundler).

---

## The Master Dictionary Dependency

Like the Modeler Extension and the Java Backend, this dashboard relies on the shared `sustainability-dictionary.json` file. 

This file powers the sidebar filters, binds the specific icons to the metrics, and provides the `categoryMapping` utilized by Chart.js to render textual values on the axes. Ensure the dictionary file is placed in the `src/` directory so the bundler can resolve it correctly.

---

## License
MIT License