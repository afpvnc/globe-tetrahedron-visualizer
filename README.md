# 🌍 Inscribed Regular Tetrahedron Visualizer
### *A High-Fidelity 3D Globe Geometric Instrument*

An interactive, premium 3D Earth visualization tool built in pure Vanilla JS and Three.js. It allows users to place a starting vertex on a 3D Earth, preview its valid geometric boundary, and snap a second vertex onto it to dynamically construct a mathematically perfect inscribed regular tetrahedron floating through the core of the Earth.

---

## 💎 Features & Visual Excellence

### 1. 🌌 Volumetric Nebula Backdrop Corona
- Features a screen-space `#globe-glow` backdrop radial gradient. Blends sky blue, purple, and cosmic magenta/pink with a high-def CSS blur to emulate a smoky firework aura.
- **Proportional Zoom Scaling:** The glow size is recalculated dynamically inside the render loop based on the camera distance (`scaledSize = 0.86 * canvasHeight * (3.2 / cameraDistance)`). The corona remains perfectly in proportion as you zoom.

### 2. 🩻 Translucent X-Ray View & Smooth Line Shading
- **X-Ray Opacity Slider:** Smoothly transition the globe's opacity from $100\%$ (solid Earth) down to $10\%$ (transparent ghostly projection). It drops to $35\%$ automatically once vertex A is placed, so the limit circle and the tetrahedron are visible, unless you have already moved the slider.
- **Continuous Edge Fading:** To prevent lines from abruptly clipping or popping, each of the 6 edges is subdivided into **15 segments**.
- **LERP-to-Grey Interpolation:** The shader-like logic computes the dot product of each segment's midpoint and the camera direction vector ($\mathbf{m}_{\text{midpoint}} \cdot \mathbf{v}_{\text{cam\_dir}}$). Front segments are solid black (or white in dark theme); back segments are smoothly color-interpolated into the background color (shades of grey) and faded in alpha, yielding a beautiful, physically intuitive depth gradient.

### 3. 🗺️ Calibrated Coordinate System (Gulf of Guinea 0,0)
- Fully aligned 3D raycasting and sphere coordinate projection mapping. Longitudinal and latitudinal math matches standard Three.js UV texture coordinate space. 
- Visiting or clicking **`0.0° N, 0.0° E`** centers perfectly on the **Gulf of Guinea** off West Africa, rather than drifting into the Indian Ocean.

### 4. 🏙️ Nearest City Proximity Database
- Includes a pre-compiled dataset of 90 major global cities. 
- Calculates the great-circle distance (km) using dot products to display the closest city for all four vertices (A, B, C, D) in a glassmorphic bottom HUD.

### 5. 🔍 All-Land Systematic Finder & Dynamic Granularity
- Checks points about 110 km ($1^\circ$) apart across the whole globe, rotating the shape in $2^\circ$ steps, to discover tetrahedron alignments where **all four vertices reside on solid ground** (using map pixel data, about 20 km per pixel at the equator).
- **Dynamic Granularity Selector:** Choose how different two results must be via a dropdown menu ($3^\circ, 5^\circ, 8^\circ, 12^\circ, 18^\circ,$ and $25^\circ$). Two results count as duplicates only when all four vertices match within that angle.
- **Responsive Non-Blocking UX:** Runs one latitude row at a time on an async timeout queue to keep the browser responsive, updating a progress bar in real-time.

---

## 📐 Mathematical Formulation

### 1. Limit Circle Radius (Arc radius $\approx 109.4712^\circ$)
The mutual angular distance between any two vertices of an inscribed regular tetrahedron is:
$$\theta = \arccos(-1/3) \approx 109.4712^\circ$$
Thus, for any placed point $A$, the remaining vertices must lie on a plane perpendicular to $A$ at distance $d = -1/3$. The intersection is a circle of radius $r = \frac{\sqrt{8}}{3} \approx 0.942809$.

### 2. Magnetic Snapping
To snap a hovered coordinate $\mathbf{q}$ to the closest point on $A$'s limit circle:
1. Compute the orthogonal projection: $\mathbf{w} = \mathbf{q} - \mathbf{a}(\mathbf{a} \cdot \mathbf{q})$
2. Normalize and scale by radius: $\mathbf{u}_{\text{snapped}} = \frac{\sqrt{8}}{3} \frac{\mathbf{w}}{\|\mathbf{w}\|}$
3. Snapped coordinate: $\mathbf{b}_{\text{snapped}} = -\frac{1}{3}\mathbf{a} + \mathbf{u}_{\text{snapped}}$

### 3. Generating C and D
Using Rodrigues' rotation formula, the vector from the circle's center to B is rotated by $120^\circ$ and $240^\circ$ around $A$:
$$\mathbf{u}_{120} = -0.5\mathbf{u} + \frac{\sqrt{3}}{2}(\mathbf{a} \times \mathbf{u})$$
$$\mathbf{u}_{240} = -0.5\mathbf{u} - \frac{\sqrt{3}}{2}(\mathbf{a} \times \mathbf{u})$$
$$\mathbf{c} = -\frac{1}{3}\mathbf{a} + \mathbf{u}_{120}, \quad \mathbf{d} = -\frac{1}{3}\mathbf{a} + \mathbf{u}_{240}$$

---

## 🚀 Quickstart

### Prerequisites
Make sure you have Node.js installed to run the static local server.

### 1. Clone & Setup
```bash
# Clone the repository
git clone https://github.com/afpvnc/globe-tetrahedron-visualizer.git
cd globe-tetrahedron-visualizer

# Install http-server globally or use npx
npm install -g http-server
```

### 2. Run Locally
```bash
# Spin up static server
http-server ./ -p 8085 -c-1
```
Open **`http://localhost:8085`** in your browser to view and explore!

### 3. Run the Tests
```bash
# Checks the geometry in math.js (Node 20 or later, nothing to install)
npm test
```

---

## 📁 Directory Structure
```
├── index.html       # UI Layout and Glassmorphic Overlay Panels
├── style.css        # Palette, typography, transitions, and #globe-glow
├── math.js          # Polar/Cartesian conversions & tetrahedron rotation math
├── app.js           # 3D Loop, Raycasting, Events & Land-Only Finder logic
├── test/            # Geometry tests for math.js
└── world-map.jpg    # Solid grey land and white water visual texture map
```

---

## 🛡️ License
[MIT License](LICENSE). Created by [afpvnc](https://github.com/afpvnc).
