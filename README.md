# Interactive Particle Command Console

An elegant, formal, and hardware-accelerated dashboard to simulate atmospheric particles. Designed with the **Elegant Dark** theme, the application supports real-time adjustments for snowflake falls and balloon float ascents, featuring synthesized, coordinate-bound sound effects built directly with the browser's Web Audio API.

## 🔗 Live Application Links
Explore the live deployed builds of the application:
*   [**🚀 Launch Live App (Production Build)**](https://ais-pre-hw3qmmgspuht6jkk6ly4k5-819364098157.us-east1.run.app)
*   [**🛠️ Access Development Build**](https://ais-dev-hw3qmmgspuht6jkk6ly4k5-819364098157.us-east1.run.app)

---

## ✨ Features

### 🌌 Elegant Dark Design Theme
*   **Low-Light Command Center Grid:** Styled with deep slate `#0A0B0D` background tones, high-contrast borders, and neon telemetry highlights.
*   **Aesthetic Telemetry:** Embedded real-time simulation variables including dynamic temperature sweeps, velocity gauges, and a real-time system clock.

### ❄️ Snowflake Cryo-Simulation
*   Emits high-fidelity crystalline snowflakes that tumble gracefully from top to bottom.
*   Accompanied by a synthesized winter breeze and sparkling high-frequency crystal tinkles.

### 🎈 Helium Balloon Ascent
*   Launches vibrant, glossy 3D helium balloons that float organically from the bottom up to the top.
*   Accompanied by a pleasant warm ambient hum and cheerful rising pitch launch sweeps.

### ⚙️ Tactical Spawning Controls
*   **Tactile Size Slider:** Instantly toggle particle physical bounds (Small, Medium, Large) dynamically affecting the SVG bounds.
*   **Tactile Spawning Density:** Adjust particle rate cycles (Low, Medium, High density frequencies) to populate the atmosphere to your preference.
*   **Interactive System Reset:** A permanent, red-bordered global **RESET SYSTEM** button that halts all sound oscillation loops and wipes the particle canvas instantly.

---

## 🛠️ Technology Stack
*   **Framework:** React 19 (TypeScript)
*   **Bundler & Dev Server:** Vite 6
*   **Physics & Transitions:** Framer Motion (importing from modern `motion/react`)
*   **Audio Synthesis:** Native HTML5 Web Audio API (Fully synthesized procedurally; no external sound file dependencies or assets required!)
*   **Icons:** Lucide React
*   **Styling:** Tailwind CSS 4

---

## 🚀 Pushing Changes to your GitHub Repository

To synchronize this fully completed build with your GitHub repository:
1. Open the **Settings** menu inside the Google AI Studio interface.
2. Select **Export to GitHub** or **Sync with Repository**.
3. Confirm the export. All files, including this `README.md` with your clickable links, will be instantly committed to your repository.
