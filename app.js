import { 
    latLonToCartesian, 
    cartesianToLatLon, 
    snapToLimitCircle, 
    calculateVerticesCD, 
    getAngularDistance,
    getOrthonormalBasis,
    RC
} from './math.js';

let worldMapImageData = null;
let originalWorldImageData = null;

// Curated list of major global cities across all continents for proximity search
const CITIES = [
    { name: "Tokyo", country: "Japan", lat: 35.6762, lon: 139.6503 },
    { name: "New York", country: "USA", lat: 40.7128, lon: -74.0060 },
    { name: "London", country: "UK", lat: 51.5074, lon: -0.1278 },
    { name: "Paris", country: "France", lat: 48.8566, lon: 2.3522 },
    { name: "Cairo", country: "Egypt", lat: 30.0444, lon: 31.2357 },
    { name: "Moscow", country: "Russia", lat: 55.7558, lon: 37.6173 },
    { name: "Beijing", country: "China", lat: 39.9042, lon: 116.4074 },
    { name: "Mumbai", country: "India", lat: 19.0760, lon: 72.8777 },
    { name: "Sydney", country: "Australia", lat: -33.8688, lon: 151.2093 },
    { name: "Cape Town", country: "South Africa", lat: -33.9249, lon: 18.4241 },
    { name: "Rio de Janeiro", country: "Brazil", lat: -22.9068, lon: -43.1729 },
    { name: "Buenos Aires", country: "Argentina", lat: -34.6037, lon: -58.3816 },
    { name: "Nairobi", country: "Kenya", lat: -1.2921, lon: 36.8219 },
    { name: "Singapore", country: "Singapore", lat: 1.3521, lon: 103.8198 },
    { name: "Dubai", country: "UAE", lat: 25.2048, lon: 55.2708 },
    { name: "Reykjavik", country: "Iceland", lat: 64.1466, lon: -21.9426 },
    { name: "Anchorage", country: "Alaska, USA", lat: 61.2181, lon: -149.9003 },
    { name: "Honolulu", country: "Hawaii, USA", lat: 21.3069, lon: -157.8583 },
    { name: "Nuuk", country: "Greenland", lat: 64.1743, lon: -51.7373 },
    { name: "Casablanca", country: "Morocco", lat: 33.5731, lon: -7.5898 },
    { name: "Lagos", country: "Nigeria", lat: 6.5244, lon: 3.3792 },
    { name: "Ushuaia", country: "Argentina", lat: -54.8019, lon: -68.3030 },
    { name: "Vladivostok", country: "Russia", lat: 43.1198, lon: 131.8869 },
    { name: "Perth", country: "Australia", lat: -31.9505, lon: 115.8605 },
    { name: "Auckland", country: "New Zealand", lat: -36.8485, lon: 174.7633 },
    { name: "Los Angeles", country: "USA", lat: 34.0522, lon: -118.2437 },
    { name: "Vancouver", country: "Canada", lat: 49.2827, lon: -123.1207 },
    { name: "Manaus", country: "Brazil", lat: -3.1190, lon: -60.0217 },
    { name: "Santiago", country: "Chile", lat: -33.4489, lon: -70.6693 },
    { name: "Lima", country: "Peru", lat: -12.0464, lon: -77.0428 },
    { name: "Mexico City", country: "Mexico", lat: 19.4326, lon: -99.1332 },
    { name: "Bangkok", country: "Thailand", lat: 13.7563, lon: 100.5018 },
    { name: "Jakarta", country: "Indonesia", lat: -6.2088, lon: 106.8456 },
    { name: "Manila", country: "Philippines", lat: 14.5995, lon: 120.9842 },
    { name: "Delhi", country: "India", lat: 28.6139, lon: 77.2090 },
    { name: "Istanbul", country: "Turkey", lat: 41.0082, lon: 28.9784 },
    { name: "Riyadh", country: "Saudi Arabia", lat: 24.7136, lon: 46.6753 },
    { name: "Tehran", country: "Iran", lat: 35.6892, lon: 51.3890 },
    { name: "South Pole Station", country: "Antarctica", lat: -90.0000, lon: 0.0000 },
    { name: "Longyearbyen", country: "Svalbard", lat: 78.2232, lon: 15.6469 },
    { name: "Punta Arenas", country: "Chile", lat: -53.1638, lon: -70.9171 },
    { name: "Stockholm", country: "Sweden", lat: 59.3293, lon: 18.0686 },
    { name: "Oslo", country: "Norway", lat: 59.9139, lon: 10.7522 },
    { name: "Helsinki", country: "Finland", lat: 60.1699, lon: 24.9384 },
    { name: "Saint Petersburg", country: "Russia", lat: 59.9343, lon: 30.3351 },
    { name: "Astana", country: "Kazakhstan", lat: 51.1694, lon: 71.4491 },
    { name: "Ulaanbaatar", country: "Mongolia", lat: 47.8864, lon: 106.9057 },
    { name: "Irkutsk", country: "Siberia, Russia", lat: 52.2870, lon: 104.3050 },
    { name: "Yakutsk", country: "Siberia, Russia", lat: 62.0355, lon: 129.6755 },
    { name: "Anadyr", country: "Siberia, Russia", lat: 64.7330, lon: 177.5167 },
    { name: "Tromso", country: "Norway", lat: 69.6492, lon: 18.9553 },
    { name: "Antananarivo", country: "Madagascar", lat: -18.8792, lon: 47.5079 },
    { name: "Mahe", country: "Seychelles", lat: -4.6191, lon: 55.4513 },
    { name: "Male", country: "Maldives", lat: 4.1755, lon: 73.5093 },
    { name: "Mauritius", country: "Port Louis", lat: -20.1609, lon: 57.5012 },
    { name: "Colombo", country: "Sri Lanka", lat: 6.9271, lon: 79.8612 },
    { name: "Easter Island", country: "Chile", lat: -27.1127, lon: -109.3497 },
    { name: "Papeete", country: "Tahiti", lat: -17.5350, lon: -149.5696 },
    { name: "Stanley", country: "Falkland Islands", lat: -51.6973, lon: -57.8517 },
    { name: "Saint Helena", country: "UK", lat: -15.9650, lon: -5.7089 },
    { name: "Ponta Delgada", country: "Azores, Portugal", lat: 37.7412, lon: -25.6756 },
    { name: "Canary Islands", country: "Spain", lat: 28.1235, lon: -15.4363 },
    { name: "Dakar", country: "Senegal", lat: 14.7167, lon: -17.4677 },
    { name: "Addis Ababa", country: "Ethiopia", lat: 9.0300, lon: 38.7400 },
    { name: "Khartoum", country: "Sudan", lat: 15.5007, lon: 32.5599 },
    { name: "Kigali", country: "Rwanda", lat: -1.9441, lon: 30.0619 },
    { name: "Kinshasa", country: "DR Congo", lat: -4.4419, lon: 15.2663 },
    { name: "Luanda", country: "Angola", lat: -8.8390, lon: 13.2894 },
    { name: "Windhoek", country: "Namibia", lat: -22.5609, lon: 17.0658 },
    { name: "Harare", country: "Zimbabwe", lat: -17.8252, lon: 31.0530 },
    { name: "Maputo", country: "Mozambique", lat: -25.9692, lon: 32.5732 },
    { name: "Alice Springs", country: "Australia", lat: -23.6980, lon: 133.8807 },
    { name: "Darwin", country: "Australia", lat: -12.4634, lon: 130.8456 },
    { name: "Hobart", country: "Tasmania, Australia", lat: -42.8821, lon: 147.3272 },
    { name: "Port Moresby", country: "Papua New Guinea", lat: -9.4438, lon: 147.1803 },
    { name: "Suva", country: "Fiji", lat: -18.1248, lon: 178.4501 },
    { name: "Noumea", country: "New Caledonia", lat: -22.2735, lon: 166.4538 },
    { name: "McMurdo Station", country: "Antarctica", lat: -77.8460, lon: 166.6605 },
    { name: "Denver", country: "USA", lat: 39.7392, lon: -104.9903 },
    { name: "Chicago", country: "USA", lat: 41.8781, lon: -87.6298 },
    { name: "Miami", country: "USA", lat: 25.7617, lon: -80.1918 },
    { name: "Bogota", country: "Colombia", lat: 4.7110, lon: -74.0721 },
    { name: "Caracas", country: "Venezuela", lat: 10.4806, lon: -66.9036 },
    { name: "Quito", country: "Ecuador", lat: -0.1807, lon: -78.4678 },
    { name: "La Paz", country: "Bolivia", lat: -16.4897, lon: -68.1193 },
    { name: "Asuncion", country: "Paraguay", lat: -25.2637, lon: -57.5759 },
    { name: "Montevideo", country: "Uruguay", lat: -34.9011, lon: -56.1645 },
    { name: "Brasilia", country: "Brazil", lat: -15.7938, lon: -47.8828 },
    { name: "Whitehorse", country: "Yukon, Canada", lat: 60.7212, lon: -135.0568 },
    { name: "Yellowknife", country: "NWT, Canada", lat: 62.4540, lon: -114.3718 }
];

// Application State Machine
const STATE = {
    WAITING_A: 0,       // Waiting for Point A to be placed
    A_PLACED: 1,        // Point A placed, waiting for Point B (hovering circle)
    COMPLETE: 2         // Both points placed, tetrahedron locked and fully rendered
};

let currentState = STATE.WAITING_A;

// Core 3D Variables
let scene, camera, renderer, controls;
let globeMesh, fallbackTextureCanvas;
let canvasHeight = 0;
let pointAMarker, pointBMarker, pointCMarker, pointDMarker;
let limitCircleLine = null;
let tetrahedronMesh = null;
let tetrahedronWireframe = null;

// Hover State Variables
let hoverMarker = null;
let isHoveringCircle = false;

// Rotation & Interaction Variables
let isAutoRotating = true;
let isTransitioningTheme = false;
const CAMERA_MOVE_MS = 1200;
let cameraMove = null; // { from, to, startTime } while the camera is gliding to a point

// Globe opacity (%) applied once Vertex A is placed. The limit circle is mostly on the far
// side of the globe and the tetrahedron is inside it, so an opaque globe hides both.
const REVEAL_OPACITY = 35;
let hasUserSetOpacity = false; // once the slider is moved, leave it alone until reset

// Geometric Vertices
let vertexA = null; // {x, y, z}
let vertexB = null; // {x, y, z}
let vertexC = null; // {x, y, z}
let vertexD = null; // {x, y, z}

// DOM Elements
const elements = {
    themeBtn: document.getElementById('btn-theme'),
    step1: document.getElementById('step-1'),
    step2: document.getElementById('step-2'),
    step3: document.getElementById('step-3'),
    inputLat: document.getElementById('input-lat'),
    inputLon: document.getElementById('input-lon'),
    btnSubmitA: document.getElementById('btn-submit-a'),
    btnReset: document.getElementById('btn-reset'),
    btnRotate: document.getElementById('btn-rotate'),
    lblRotate: document.getElementById('lbl-rotate'),
    badgeA: document.getElementById('badge-a'),
    badgeB: document.getElementById('badge-b'),
    badgeC: document.getElementById('badge-c'),
    badgeD: document.getElementById('badge-d'),
    cardA: document.getElementById('card-a'),
    cardB: document.getElementById('card-b'),
    cardC: document.getElementById('card-c'),
    cardD: document.getElementById('card-d'),
    valALat: document.getElementById('val-a-lat'),
    valALon: document.getElementById('val-a-lon'),
    valAX: document.getElementById('val-a-x'),
    valAY: document.getElementById('val-a-y'),
    valAZ: document.getElementById('val-a-z'),
    valBLat: document.getElementById('val-b-lat'),
    valBLon: document.getElementById('val-b-lon'),
    valBX: document.getElementById('val-b-x'),
    valBY: document.getElementById('val-b-y'),
    valBZ: document.getElementById('val-b-z'),
    valCLat: document.getElementById('val-c-lat'),
    valCLon: document.getElementById('val-c-lon'),
    valCX: document.getElementById('val-c-x'),
    valCY: document.getElementById('val-c-y'),
    valCZ: document.getElementById('val-c-z'),
    valDLat: document.getElementById('val-d-lat'),
    valDLon: document.getElementById('val-d-lon'),
    valDX: document.getElementById('val-d-x'),
    valDY: document.getElementById('val-d-y'),
    valDZ: document.getElementById('val-d-z'),
    hudAngleCheck: document.getElementById('hud-angle-check'),
    hudEdgeVal: document.getElementById('hud-edge-val'),
    tooltip: document.getElementById('snap-tooltip'),
    globeGlow: document.getElementById('globe-glow'),
    hudCities: document.getElementById('hud-cities'),
    hudCitiesVal: document.getElementById('hud-cities-val'),
    badgeFinder: document.getElementById('badge-finder'),
    btnFindLand: document.getElementById('btn-find-land'),
    finderProgress: document.getElementById('finder-progress'),
    finderStats: document.getElementById('finder-stats'),
    finderResultsContainer: document.getElementById('finder-results-container'),
    finderResultsList: document.getElementById('finder-results-list'),
    inputOpacity: document.getElementById('input-opacity'),
    valOpacityBadge: document.getElementById('val-opacity-badge'),
    selectGranularity: document.getElementById('select-granularity')
};

// Initialize App
init();

function init() {
    setupScene();
    setupGlobe();
    setupMarkers();
    setupEventListeners();
    animate();
}

// 1. Setup Three.js 3D Scene
function setupScene() {
    const container = document.getElementById('canvas-container');
    canvasHeight = container.clientHeight;
    
    // Scene
    scene = new THREE.Scene();
    scene.background = null; // Transparent background to show the CSS gradient glow behind the canvas
    
    // Camera
    camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 3.2);
    
    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);
    
    // Orbit Controls
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 1.8;
    controls.maxDistance = 6.0;
    controls.autoRotate = isAutoRotating;
    controls.autoRotateSpeed = 0.35;
    controls.addEventListener('start', () => { cameraMove = null; }); // dragging or zooming takes over
    controls.enablePan = false; // Disable pan so the globe is always perfectly centered on the background glow
    
    // Smooth 3D lighting layout
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
    dirLight.position.set(5, 3, 5);
    scene.add(dirLight);
}

// 2. Setup Globe and Process Land/Water Texture
function setupGlobe() {
    // We create a canvas texture dynamically to enforce exact colors
    fallbackTextureCanvas = document.createElement('canvas');
    fallbackTextureCanvas.width = 2048;
    fallbackTextureCanvas.height = 1024;
    
    // Create the globe mesh with a lighting-responsive, matte opaque material
    const geometry = new THREE.SphereGeometry(1, 64, 64);
    const texture = new THREE.CanvasTexture(fallbackTextureCanvas);
    const material = new THREE.MeshStandardMaterial({ 
        map: texture,
        transparent: false, // Opaque to entirely hide the background glow behind the globe
        roughness: 0.85,    // High roughness for a calm, soft satin/matte finish with no harsh sun reflections
        metalness: 0.05     // Minimal metalness for non-shiny tactile appearance
    });
    
    globeMesh = new THREE.Mesh(geometry, material);
    scene.add(globeMesh);
    
    // Render the beautiful procedural grid background onto canvas immediately
    drawProceduralGlobe(fallbackTextureCanvas);
    texture.needsUpdate = true;
    
    // Load local high-resolution specular map
    const worldImg = new Image();
    worldImg.onload = () => {
        // Redraw canvas combining the world map and our custom theme palette
        applyImageToCanvasTexture(worldImg);
        texture.needsUpdate = true;
    };
    worldImg.onerror = () => {
        console.warn("Could not load local map texture. Falling back to architectural grid globe.");
    };
    worldImg.src = './world-map.jpg';
}

/**
 * Draws an elegant, minimalist coordinate grid directly onto the globe canvas texture
 */
function drawProceduralGlobe(canvas) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    
    // Draw solid opaque water background
    const waterColor = isDark ? '#0f1114' : '#ffffff';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)';
    
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = waterColor;
    ctx.fillRect(0, 0, w, h);
    
    // Draw latitude/longitude grid lines
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1.5;
    
    // Meridians (Vertical lines)
    const meridianCount = 24;
    for (let i = 0; i <= meridianCount; i++) {
        const x = (i / meridianCount) * w;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
    }
    
    // Parallels (Horizontal lines)
    const parallelCount = 12;
    for (let i = 0; i <= parallelCount; i++) {
        const y = (i / parallelCount) * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
    }
}

/**
 * Renders the loaded world map into our custom colors: gray land, white water
 */
function applyImageToCanvasTexture(img) {
    try {
        const canvas = fallbackTextureCanvas;
        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;
        
        // Draw base map image
        ctx.drawImage(img, 0, 0, w, h);
        
        const imgData = ctx.getImageData(0, 0, w, h);
        
        // Save the original raw image data if we haven't already
        if (!originalWorldImageData) {
            originalWorldImageData = new ImageData(
                new Uint8ClampedArray(imgData.data),
                imgData.width,
                imgData.height
            );
        }
        worldMapImageData = imgData;
        
        const data = imgData.data;
        
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        
        // Define beautiful architectural color palettes for solid land and solid water
        // Land is solid grey with high contrast against the bright background glow.
        const landColor = isDark ? [55, 59, 68] : [138, 142, 148]; // Highly visible matte grey land
        const waterColor = isDark ? [15, 17, 20] : [255, 255, 255]; // Dark charcoal water in dark mode, pure white in light mode
        
        // Process pixels using robust intensity threshold (Land < 100, Water >= 100)
        // Everything is made fully opaque to hide the behind-the-globe background glow
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i+1];
            const b = data[i+2];
            
            const intensity = (r + g + b) / 3;
            
            if (intensity > 100) {
                // Water
                data[i] = waterColor[0];
                data[i+1] = waterColor[1];
                data[i+2] = waterColor[2];
                data[i+3] = 255;
            } else {
                // Land: solid opaque grey
                data[i] = landColor[0];
                data[i+1] = landColor[1];
                data[i+2] = landColor[2];
                data[i+3] = 255;
            }
        }
        
        ctx.putImageData(imgData, 0, 0);
        
        // Draw subtle grid overlay over the globe
        const gridColor = isDark ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.04)';
        ctx.strokeStyle = gridColor;
        ctx.lineWidth = 1;
        
        // Simple light grids
        for (let x = 0; x < w; x += w / 12) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for (let y = 0; y < h; y += h / 6) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
    } catch (err) {
        console.error("Error processing map image. Gracefully falling back to high-end grid globe style:", err);
        drawProceduralGlobe(fallbackTextureCanvas);
    }
}

// 3. Setup Vertex Markers
function setupMarkers() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const markerColor = isDark ? 0xffffff : 0x000000;
    
    // Interactive hover marker
    const hoverGeom = new THREE.RingGeometry(0.012, 0.024, 32);
    const hoverMat = new THREE.MeshBasicMaterial({ 
        color: markerColor, 
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.6
    });
    hoverMarker = new THREE.Mesh(hoverGeom, hoverMat);
    hoverMarker.visible = false;
    scene.add(hoverMarker);
    
    // Function to create a sleek sphere-ring marker for vertices
    const createMarkerMesh = (colorHex) => {
        const group = new THREE.Group();
        
        // Inner core
        const coreGeom = new THREE.SphereGeometry(0.025, 32, 32);
        const coreMat = new THREE.MeshBasicMaterial({ 
            color: colorHex,
            transparent: true,
            opacity: 1.0
        });
        const coreMesh = new THREE.Mesh(coreGeom, coreMat);
        group.add(coreMesh);
        group.coreMesh = coreMesh;
        
        // Outer glow/ring
        const ringGeom = new THREE.RingGeometry(0.035, 0.045, 32);
        const ringMat = new THREE.MeshBasicMaterial({ 
            color: colorHex, 
            side: THREE.DoubleSide, 
            transparent: true, 
            opacity: 0.25 
        });
        const ringMesh = new THREE.Mesh(ringGeom, ringMat);
        group.add(ringMesh);
        group.ringMesh = ringMesh;
        
        group.visible = false;
        return group;
    };
    
    pointAMarker = createMarkerMesh(markerColor);
    pointBMarker = createMarkerMesh(0x27ae60); // Green for B
    pointCMarker = createMarkerMesh(markerColor); // Same as main
    pointDMarker = createMarkerMesh(markerColor);
    
    scene.add(pointAMarker);
    scene.add(pointBMarker);
    scene.add(pointCMarker);
    scene.add(pointDMarker);
}

// 4. Input & Event Listeners
function setupEventListeners() {
    window.addEventListener('resize', onWindowResize);
    
    // Canvas Click & Hover Interactivity with Drag-Vs-Click Distinction
    const canvasContainer = document.getElementById('canvas-container');
    
    let pointerStartX = 0;
    let pointerStartY = 0;
    let pointerStartTime = 0;
    
    canvasContainer.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary) {
            pointerStartTime = 0; // second finger down: this is a pinch, not a tap
            return;
        }
        pointerStartX = e.clientX;
        pointerStartY = e.clientY;
        pointerStartTime = Date.now();
    });
    
    canvasContainer.addEventListener('pointerup', (e) => {
        if (!e.isPrimary) return;
        const dx = e.clientX - pointerStartX;
        const dy = e.clientY - pointerStartY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const elapsed = Date.now() - pointerStartTime;
        
        // If pointer moved less than 6px and click was relatively fast, count as click
        if (dist < 6 && elapsed < 350) {
            onGlobeClick(e);
        }
    });
    
    canvasContainer.addEventListener('mousemove', onGlobeMouseMove);
    canvasContainer.addEventListener('mouseleave', () => {
        elements.tooltip.style.display = 'none';
        hoverMarker.visible = false;
        document.body.style.cursor = 'default';
    });
    
    // UI Panels Controls
    elements.btnSubmitA.addEventListener('click', applyManualCoordinatesA);
    elements.btnReset.addEventListener('click', resetSystem);
    elements.btnRotate.addEventListener('click', toggleRotation);
    elements.themeBtn.addEventListener('click', toggleTheme);
    elements.btnFindLand.addEventListener('click', searchAllLandTetrahedrons);
    elements.inputOpacity.addEventListener('input', () => {
        hasUserSetOpacity = true;
        updateGlobeOpacity();
    });
    
    // Enter key support on coordinate fields
    elements.inputLat.addEventListener('keypress', (e) => { if(e.key === 'Enter') applyManualCoordinatesA(); });
    elements.inputLon.addEventListener('keypress', (e) => { if(e.key === 'Enter') applyManualCoordinatesA(); });
}

function onWindowResize() {
    const container = document.getElementById('canvas-container');
    canvasHeight = container.clientHeight;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

// 5. Interactive Geometric State Machine Transitions
function setSystemState(newState) {
    currentState = newState;
    
    // UI Visual Progression
    elements.step1.classList.remove('active', 'completed');
    elements.step2.classList.remove('active', 'completed');
    elements.step3.classList.remove('active', 'completed');
    
    elements.cardA.classList.remove('active-point');
    elements.cardB.classList.remove('active-point');
    elements.cardC.classList.remove('active-point');
    elements.cardD.classList.remove('active-point');
    
    if (currentState === STATE.WAITING_A) {
        elements.step1.classList.add('active');
        elements.cardA.classList.add('active-point');
        elements.badgeA.textContent = 'PENDING';
        elements.badgeB.textContent = 'NOT SET';
        elements.hudAngleCheck.style.display = 'none';
        elements.hudCities.style.display = 'none';
        
        // Hide elements
        pointAMarker.visible = false;
        pointBMarker.visible = false;
        pointCMarker.visible = false;
        pointDMarker.visible = false;
        hoverMarker.visible = false;
        
        if (limitCircleLine) { scene.remove(limitCircleLine); limitCircleLine = null; }
        if (tetrahedronMesh) { scene.remove(tetrahedronMesh); tetrahedronMesh = null; }
        if (tetrahedronWireframe) { scene.remove(tetrahedronWireframe); tetrahedronWireframe = null; }
        
        vertexA = vertexB = vertexC = vertexD = null;
        clearCoordinatesUI();
    } 
    else if (currentState === STATE.A_PLACED) {
        elements.step1.classList.add('completed');
        elements.step2.classList.add('active');
        elements.cardB.classList.add('active-point');
        elements.badgeA.textContent = 'LOCKED';
        elements.badgeB.textContent = 'CHOOSE ON CIRCLE';
        
        pointAMarker.visible = true;
        pointBMarker.visible = false;
        pointCMarker.visible = false;
        pointDMarker.visible = false;
        
        if (tetrahedronMesh) { scene.remove(tetrahedronMesh); tetrahedronMesh = null; }
        if (tetrahedronWireframe) { scene.remove(tetrahedronWireframe); tetrahedronWireframe = null; }
        
        drawLimitCircle();
        revealGlobeInterior();
    } 
    else if (currentState === STATE.COMPLETE) {
        elements.step1.classList.add('completed');
        elements.step2.classList.add('completed');
        elements.step3.classList.add('completed');
        elements.badgeA.textContent = 'LOCKED';
        elements.badgeB.textContent = 'LOCKED';
        elements.badgeC.textContent = 'GENERATED';
        elements.badgeD.textContent = 'GENERATED';
        
        pointAMarker.visible = true;
        pointBMarker.visible = true;
        pointCMarker.visible = true;
        pointDMarker.visible = true;
        hoverMarker.visible = false;
        
        elements.hudAngleCheck.style.display = 'flex';
        
        buildTetrahedron();
        updateClosestCitiesHUD();
        
        revealGlobeInterior();
    }
}

// 6. 3D Raycasting Interactivity
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

function getIntersectionPoint(e) {
    const container = document.getElementById('canvas-container');
    const rect = container.getBoundingClientRect();
    
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    mouse.x = (x / rect.width) * 2 - 1;
    mouse.y = -(y / rect.height) * 2 + 1;
    
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(globeMesh);
    
    if (intersects.length > 0) {
        // The mesh is made of flat facets that sit just inside the sphere. The tetrahedron
        // math needs a true unit vector, so push the hit point out to the surface.
        return intersects[0].point.normalize(); // Vector3
    }
    return null;
}

function onGlobeMouseMove(e) {
    // Show coordinates tooltip or snap markers depending on state
    const intersectPt = getIntersectionPoint(e);
    
    if (!intersectPt) {
        elements.tooltip.style.display = 'none';
        hoverMarker.visible = false;
        document.body.style.cursor = 'default';
        return;
    }
    
    document.body.style.cursor = 'pointer';
    
    // Spherical polar conversion for tooltip display
    const latLon = cartesianToLatLon(intersectPt.x, intersectPt.y, intersectPt.z);
    elements.tooltip.style.left = `${e.clientX}px`;
    elements.tooltip.style.top = `${e.clientY}px`;
    elements.tooltip.style.display = 'block';
    
    if (currentState === STATE.WAITING_A) {
        elements.tooltip.innerHTML = `Lat: ${latLon.lat.toFixed(2)}°<br>Lon: ${lonNormalize(latLon.lon).toFixed(2)}°`;
        hoverMarker.visible = false;
    } 
    else if (currentState === STATE.A_PLACED && vertexA) {
        // SNAPPING UX: Snap projected cursor point on globe to closest point on limit circle
        const snapped = snapToLimitCircle(vertexA, intersectPt);
        
        // Orient ring marker to face outward from the sphere surface
        hoverMarker.position.copy(snapped).multiplyScalar(1.01); // Float slightly above sphere
        hoverMarker.lookAt(snapped.x * 2, snapped.y * 2, snapped.z * 2);
        hoverMarker.visible = true;
        
        // Calculate distance from actual cursor to snapped point to determine "magnetic pull"
        const dist = intersectPt.distanceTo(snapped);
        const snappedLatLon = cartesianToLatLon(snapped.x, snapped.y, snapped.z);
        
        if (dist < 0.15) {
            elements.tooltip.innerHTML = `<span style="color:#27ae60;font-weight:600">MAGNET SNAP</span><br>Lat: ${snappedLatLon.lat.toFixed(2)}°<br>Lon: ${lonNormalize(snappedLatLon.lon).toFixed(2)}°`;
            elements.tooltip.style.borderColor = '#27ae60';
        } else {
            elements.tooltip.innerHTML = `Nearest circle point:<br>Lat: ${snappedLatLon.lat.toFixed(2)}°<br>Lon: ${lonNormalize(snappedLatLon.lon).toFixed(2)}°`;
            elements.tooltip.style.borderColor = 'var(--panel-border)';
        }
    } else {
        elements.tooltip.innerHTML = `Lat: ${latLon.lat.toFixed(2)}°<br>Lon: ${lonNormalize(latLon.lon).toFixed(2)}°`;
        hoverMarker.visible = false;
    }
}

function onGlobeClick(e) {
    const intersectPt = getIntersectionPoint(e);
    if (!intersectPt) return;
    
    if (currentState === STATE.WAITING_A) {
        isAutoRotating = false; // Pause auto rotate on interaction
        controls.autoRotate = false;
        elements.lblRotate.textContent = 'Enable Rotation';
        
        vertexA = { x: intersectPt.x, y: intersectPt.y, z: intersectPt.z };
        placeMarker(pointAMarker, vertexA);
        updatePointUI('a', vertexA);
        setSystemState(STATE.A_PLACED);
    } 
    else if (currentState === STATE.A_PLACED) {
        // Snap from the click itself, not the last hover: touch screens never hover
        vertexB = snapToLimitCircle(vertexA, intersectPt);
        placeMarker(pointBMarker, vertexB);
        updatePointUI('b', vertexB);
        
        // Math reconstruction: Calculate C and D
        const cd = calculateVerticesCD(vertexA, vertexB);
        vertexC = cd.C;
        vertexD = cd.D;
        
        placeMarker(pointCMarker, vertexC);
        updatePointUI('c', vertexC);
        
        placeMarker(pointDMarker, vertexD);
        updatePointUI('d', vertexD);
        
        // Check edge distance consistency
        const distAB = getAngularDistance(vertexA, vertexB);
        const distBC = getAngularDistance(vertexB, vertexC);
        console.log("Validation: Angular Distance A-B", distAB, "B-C", distBC);
        
        setSystemState(STATE.COMPLETE);
    }
    else if (currentState === STATE.COMPLETE) {
        // If system is complete, clicking the globe resets the visualizer and initiates a new Point A placement
        resetSystem();
        isAutoRotating = false;
        controls.autoRotate = false;
        elements.lblRotate.textContent = 'Enable Rotation';
        
        vertexA = { x: intersectPt.x, y: intersectPt.y, z: intersectPt.z };
        placeMarker(pointAMarker, vertexA);
        updatePointUI('a', vertexA);
        setSystemState(STATE.A_PLACED);
    }
}

// 7. Manual Inputs handler
function applyManualCoordinatesA() {
    const lat = parseFloat(elements.inputLat.value);
    const lon = parseFloat(elements.inputLon.value);
    
    if (isNaN(lat) || lat < -90 || lat > 90 || isNaN(lon) || lon < -180 || lon > 180) {
        alert("Please enter valid decimal coordinates (Lat: -90 to 90, Lon: -180 to 180)");
        return;
    }
    
    // Move to state 0 if we were in complete, then transition
    if (currentState !== STATE.WAITING_A) {
        resetSystem();
    }
    
    isAutoRotating = false;
    controls.autoRotate = false;
    elements.lblRotate.textContent = 'Enable Rotation';
    
    const cart = latLonToCartesian(lat, lon);
    vertexA = cart;
    placeMarker(pointAMarker, vertexA);
    updatePointUI('a', vertexA);
    setSystemState(STATE.A_PLACED);
    
    // Rotate camera to smoothly focus on selected Point A
    smoothFocusCameraOnPoint(vertexA);
}

// Focus helper: glide the camera round the globe until it faces point p
function smoothFocusCameraOnPoint(p) {
    const from = new THREE.Spherical().setFromVector3(camera.position);
    const to = new THREE.Spherical().setFromVector3(new THREE.Vector3(p.x, p.y, p.z));
    to.radius = 3.2;
    to.makeSafe(); // keep off the exact poles, where "up" is undefined
    
    // Turn whichever way round is shorter
    const turn = to.theta - from.theta;
    to.theta = from.theta + Math.atan2(Math.sin(turn), Math.cos(turn));
    
    cameraMove = { from, to, startTime: performance.now() };
}

// Advance the camera glide, if there is one. Called every frame.
function updateCameraMove() {
    if (!cameraMove) return;
    const { from, to, startTime } = cameraMove;
    const t = Math.min(1, (performance.now() - startTime) / CAMERA_MOVE_MS);
    const eased = 1 - (1 - t) ** 3;
    
    camera.position.setFromSphericalCoords(
        THREE.MathUtils.lerp(from.radius, to.radius, eased),
        THREE.MathUtils.lerp(from.phi, to.phi, eased),
        THREE.MathUtils.lerp(from.theta, to.theta, eased)
    );
    if (t === 1) cameraMove = null;
}

// Helper to place marker
function placeMarker(markerGroup, p) {
    markerGroup.position.set(p.x, p.y, p.z).multiplyScalar(1.008); // Floating on surface
    
    // Orient the rings flat against the surface of the sphere
    const normal = new THREE.Vector3(p.x, p.y, p.z).normalize();
    const target = new THREE.Vector3(p.x * 2, p.y * 2, p.z * 2);
    markerGroup.lookAt(target);
    markerGroup.visible = true;
}

// 8. Visualizing Limit Circle
function drawLimitCircle() {
    if (limitCircleLine) { scene.remove(limitCircleLine); }
    
    const pts = [];
    const basis = getOrthonormalBasis(vertexA);
    
    // Draw smooth 120-segment circle
    const segments = 120;
    for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        
        // u = e1 * cos(theta) + e2 * sin(theta)
        const u = {
            x: (basis.e1.x * Math.cos(theta) + basis.e2.x * Math.sin(theta)) * RC,
            y: (basis.e1.y * Math.cos(theta) + basis.e2.y * Math.sin(theta)) * RC,
            z: (basis.e1.z * Math.cos(theta) + basis.e2.z * Math.sin(theta)) * RC
        };
        
        // Point is -A/3 + u. Float slightly above the sphere surface (multiply by 1.006) 
        // to prevent z-fighting / clipping with the globe mesh
        pts.push(new THREE.Vector3(
            -vertexA.x / 3 + u.x,
            -vertexA.y / 3 + u.y,
            -vertexA.z / 3 + u.z
        ).multiplyScalar(1.006));
    }
    
    const lineGeom = new THREE.BufferGeometry().setFromPoints(pts);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    
    const lineMat = new THREE.LineBasicMaterial({
        color: 0x27ae60, // Elegant green to contrast
        linewidth: 2,
        transparent: true,
        opacity: 0.85
    });
    
    limitCircleLine = new THREE.Line(lineGeom, lineMat);
    scene.add(limitCircleLine);
}

// 9. Build and Render full 3D Glassmorphic Tetrahedron
function buildTetrahedron() {
    if (tetrahedronMesh) { scene.remove(tetrahedronMesh); }
    if (tetrahedronWireframe) { scene.remove(tetrahedronWireframe); }
    
    const pA = new THREE.Vector3(vertexA.x, vertexA.y, vertexA.z);
    const pB = new THREE.Vector3(vertexB.x, vertexB.y, vertexB.z);
    const pC = new THREE.Vector3(vertexC.x, vertexC.y, vertexC.z);
    const pD = new THREE.Vector3(vertexD.x, vertexD.y, vertexD.z);
    
    // Draw Mesh Faces
    const faceGeometry = new THREE.BufferGeometry();
    const vertices = new Float32Array([
        // Face ABC
        pA.x, pA.y, pA.z, pB.x, pB.y, pB.z, pC.x, pC.y, pC.z,
        // Face ACD
        pA.x, pA.y, pA.z, pC.x, pC.y, pC.z, pD.x, pD.y, pD.z,
        // Face ADB
        pA.x, pA.y, pA.z, pD.x, pD.y, pD.z, pB.x, pB.y, pB.z,
        // Face BDC
        pB.x, pB.y, pB.z, pD.x, pD.y, pD.z, pC.x, pC.y, pC.z,
    ]);
    
    faceGeometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    faceGeometry.computeVertexNormals();
    
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    
    const faceMaterial = new THREE.MeshBasicMaterial({
        color: isDark ? 0xffffff : 0x000000,
        transparent: true,
        opacity: isDark ? 0.08 : 0.04,
        side: THREE.DoubleSide,
        depthWrite: false
    });
    
    tetrahedronMesh = new THREE.Mesh(faceGeometry, faceMaterial);
    scene.add(tetrahedronMesh);
    
    // Draw Wireframe Edges (Group of small segments to allow smooth line fading along their length)
    tetrahedronWireframe = new THREE.Group();
    
    const edges = [
        [pA, pB],
        [pA, pC],
        [pA, pD],
        [pB, pC],
        [pC, pD],
        [pD, pB]
    ];
    
    const segmentsPerEdge = 15;
    edges.forEach(([p1, p2]) => {
        for (let j = 0; j < segmentsPerEdge; j++) {
            const tStart = j / segmentsPerEdge;
            const tEnd = (j + 1) / segmentsPerEdge;
            
            const start = new THREE.Vector3().lerpVectors(p1, p2, tStart);
            const end = new THREE.Vector3().lerpVectors(p1, p2, tEnd);
            
            const geom = new THREE.BufferGeometry().setFromPoints([start, end]);
            const mat = new THREE.LineBasicMaterial({
                color: isDark ? 0xffffff : 0x000000,
                linewidth: 1.5,
                transparent: true,
                opacity: 0.6,
                depthWrite: false
            });
            
            const line = new THREE.Line(geom, mat);
            line.userData = {
                midpoint: new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5)
            };
            
            tetrahedronWireframe.add(line);
        }
    });
    
    scene.add(tetrahedronWireframe);
}

// 10. Update UI Panel with Precise Coordinates
function updatePointUI(pointKey, p) {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const activeColor = isDark ? '#ffffff' : '#000000';
    
    const badge = document.getElementById(`badge-${pointKey}`);
    const card = document.getElementById(`card-${pointKey}`);
    
    card.style.borderColor = activeColor;
    
    if (pointKey === 'a' || pointKey === 'b') {
        badge.textContent = 'SET';
        badge.style.background = '#27ae60';
        badge.style.color = '#ffffff';
    }
    
    const latLon = cartesianToLatLon(p.x, p.y, p.z);
    
    document.getElementById(`val-${pointKey}-lat`).textContent = latLon.lat.toFixed(4) + '°';
    document.getElementById(`val-${pointKey}-lon`).textContent = lonNormalize(latLon.lon).toFixed(4) + '°';
    document.getElementById(`val-${pointKey}-x`).textContent = p.x.toFixed(4);
    document.getElementById(`val-${pointKey}-y`).textContent = p.y.toFixed(4);
    document.getElementById(`val-${pointKey}-z`).textContent = p.z.toFixed(4);
}

function clearCoordinatesUI() {
    const keys = ['a', 'b', 'c', 'd'];
    keys.forEach(key => {
        const card = document.getElementById(`card-${key}`);
        card.style.borderColor = 'var(--panel-border)';
        
        const badge = document.getElementById(`badge-${key}`);
        badge.style.background = 'var(--accent-glow)';
        badge.style.color = 'var(--text-secondary)';
        
        document.getElementById(`val-${key}-lat`).textContent = '—';
        document.getElementById(`val-${key}-lon`).textContent = '—';
        document.getElementById(`val-${key}-x`).textContent = '—';
        document.getElementById(`val-${key}-y`).textContent = '—';
        document.getElementById(`val-${key}-z`).textContent = '—';
    });
}

// Helpers
function lonNormalize(lon) {
    let normalized = lon % 360;
    if (normalized > 180) normalized -= 360;
    if (normalized < -180) normalized += 360;
    return normalized;
}

// Reset System
function resetSystem() {
    setSystemState(STATE.WAITING_A);
    hasUserSetOpacity = false;
    if (elements.inputOpacity) {
        elements.inputOpacity.value = 100;
        updateGlobeOpacity();
    }
}

// Make the globe see-through, unless the user has chosen an opacity themselves
function revealGlobeInterior() {
    if (hasUserSetOpacity) return;
    elements.inputOpacity.value = REVEAL_OPACITY;
    updateGlobeOpacity();
}

// Update Globe Opacity for X-Ray viewing
function updateGlobeOpacity() {
    if (!globeMesh || !globeMesh.material) return;
    const opacityVal = parseInt(elements.inputOpacity.value, 10);
    const opacity = opacityVal / 100;
    
    if (opacity >= 1.0) {
        globeMesh.material.transparent = false;
        globeMesh.material.opacity = 1.0;
        globeMesh.material.depthWrite = true;
    } else {
        globeMesh.material.transparent = true;
        globeMesh.material.opacity = opacity;
        globeMesh.material.depthWrite = false; // Prevents translucent sorting and clipping issues
    }
    globeMesh.material.needsUpdate = true;
    
    if (elements.valOpacityBadge) {
        elements.valOpacityBadge.textContent = `${opacityVal}%`;
    }
}

// Auto Rotation Toggle
function toggleRotation() {
    isAutoRotating = !isAutoRotating;
    controls.autoRotate = isAutoRotating;
    elements.lblRotate.textContent = isAutoRotating ? 'Disable Rotation' : 'Enable Rotation';
}

// 11. Custom Light/Dark Theme Switcher
function toggleTheme() {
    if (isTransitioningTheme) return;
    isTransitioningTheme = true;
    
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    
    // Keep scene.background null for CSS gradient glow behind the canvas
    scene.background = null;
    
    // Regenerate/reprocess globe texture in memory with new styles
    const worldImg = new Image();
    worldImg.onload = () => {
        applyImageToCanvasTexture(worldImg);
        globeMesh.material.map.needsUpdate = true;
        
        // Recolor elements inside the 3D space
        recolorMarkersAndGeometricActors();
        
        isTransitioningTheme = false;
    };
    worldImg.src = './world-map.jpg';
}

function recolorMarkersAndGeometricActors() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const markerColor = isDark ? 0xffffff : 0x000000;
    
    // Rebuild active markers and lines
    pointAMarker.children[0].material.color.setHex(markerColor);
    pointCMarker.children[0].material.color.setHex(markerColor);
    pointDMarker.children[0].material.color.setHex(markerColor);
    hoverMarker.material.color.setHex(markerColor);
    
    if (currentState === STATE.A_PLACED) {
        drawLimitCircle();
    } 
    else if (currentState === STATE.COMPLETE) {
        buildTetrahedron();
    }
}

function getThemeColor(variableName) {
    try {
        const color = getComputedStyle(document.documentElement).getPropertyValue(variableName).trim();
        if (color) return color;
    } catch (e) {
        console.warn("getThemeColor failed:", e);
    }
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (variableName === '--bg-color') return isDark ? '#0b0c0e' : '#f7f7f4';
    if (variableName === '--text-color') return isDark ? '#f1f2f6' : '#1a1b1d';
    return '#000000';
}

// Dynamically fade markers based on camera orientation (facing/back-side) and globe transparency
function adjustMarkerOpacityForDepth(markerGroup, vertexPos) {
    if (!markerGroup || !markerGroup.visible || !vertexPos) return;
    
    // 1. Get vector from center to camera and normalize it
    const camDir = new THREE.Vector3().copy(camera.position).normalize();
    
    // 2. Get vector from center to vertex position and normalize it
    const markerDir = new THREE.Vector3(vertexPos.x, vertexPos.y, vertexPos.z).normalize();
    
    // 3. Dot product represents how much the vertex is facing the camera
    const dot = markerDir.dot(camDir);
    
    // 4. Get the current globe opacity
    let globeOpacity = 1.0;
    if (elements.inputOpacity) {
        globeOpacity = parseInt(elements.inputOpacity.value, 10) / 100;
    }
    
    // 5. Calculate depth fade factor (F) based on camera facing angle
    // Points facing the camera (dot >= 0) have F = 1.0 (fully bright)
    // Points on the back hemisphere (dot < 0) fade down to 0.25 on the exact far side
    let F = 1.0;
    if (dot < 0) {
        F = 1.0 - (1.0 - 0.25) * (-dot);
    }
    
    // 6. Calculate globe occlusion factor
    // Points on the front hemisphere are unaffected by globe opacity (occlusion = 1.0)
    // Points on the back hemisphere are occlusion-scaled by the globe's transparency (1.0 - globeOpacity)
    let occlusion = 1.0;
    if (dot < 0) {
        occlusion = 1.0 - globeOpacity;
    }
    
    // 7. Combine both factors to get the final visibility multiplier
    const factor = F * occlusion;
    
    // 8. Apply opacity to the group's meshes
    if (markerGroup.coreMesh && markerGroup.coreMesh.material) {
        markerGroup.coreMesh.material.opacity = factor;
    }
    if (markerGroup.ringMesh && markerGroup.ringMesh.material) {
        markerGroup.ringMesh.material.opacity = factor * 0.25;
    }
}

// 12. Animation Game Loop
function animate() {
    requestAnimationFrame(animate);
    
    updateCameraMove();
    
    // Update Orbit controls with inertia
    controls.update();
    
    // Make the CSS background glow size proportional to the globe's visual size
    if (elements.globeGlow) {
        const dist = camera.position.length();
        // Base distance is 3.2 where base glow size is 86% of the canvas height for a rich cloud halo
        const scaleFactor = 3.2 / dist;
        const scaledSize = 0.86 * canvasHeight * scaleFactor;
        elements.globeGlow.style.width = `${scaledSize}px`;
        elements.globeGlow.style.height = `${scaledSize}px`;
    }
    
    // Smooth pulse for hovering snaps
    if (hoverMarker && hoverMarker.visible) {
        const pulse = 1.0 + Math.sin(Date.now() * 0.007) * 0.08;
        hoverMarker.scale.set(pulse, pulse, pulse);
    }
    
    // Dynamically adjust vertex marker opacities based on camera orientation and globe transparency
    adjustMarkerOpacityForDepth(pointAMarker, vertexA);
    adjustMarkerOpacityForDepth(pointBMarker, vertexB);
    adjustMarkerOpacityForDepth(pointCMarker, vertexC);
    adjustMarkerOpacityForDepth(pointDMarker, vertexD);
    
    // Dynamically adjust edge line segment colors and opacities based on camera orientation and globe transparency
    if (tetrahedronWireframe && tetrahedronWireframe.children) {
        const camDir = new THREE.Vector3().copy(camera.position).normalize();
        let globeOpacity = 1.0;
        if (elements.inputOpacity) {
            globeOpacity = parseInt(elements.inputOpacity.value, 10) / 100;
        }
        
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const activeColor = isDark ? new THREE.Color('#ffffff') : new THREE.Color('#000000');
        const fadeColor = isDark ? new THREE.Color('#0b0c0e') : new THREE.Color('#f7f7f4');
        
        tetrahedronWireframe.children.forEach(line => {
            if (line.userData && line.userData.midpoint && line.material) {
                const midpoint = line.userData.midpoint;
                const dot = midpoint.dot(camDir);
                
                // depthFactor is 0.0 at the very front surface (dot = 1.0) and 1.0 at the very back surface (dot = -1.0)
                const depthFactor = Math.max(0, Math.min(1, (1.0 - dot) / 2.0));
                
                // Continuous, smooth depth fading (F) from 1.0 (front surface) down to 0.3 (back surface)
                const F = 1.0 - 0.7 * depthFactor;
                
                // Continuous, smooth occlusion scaling based on globe opacity
                const occlusion = 1.0 - globeOpacity * depthFactor;
                
                const t = F * occlusion;
                
                // Interpolate color dynamically between full-theme active color and background-fade color
                line.material.color.copy(activeColor).lerp(fadeColor, 1.0 - t);
                
                // Also apply the opacity scaling for a flawless spatial depth blend
                line.material.opacity = 0.6 * t;
            }
        });
    }
    
    renderer.render(scene, camera);
}

// 13. Land/Water Checking Logic
function checkIsLand(lat, lon) {
    if (!originalWorldImageData) return true; // fallback to true if map not loaded yet
    
    const w = originalWorldImageData.width;
    const h = originalWorldImageData.height;
    
    // Normalize longitude
    let normLon = lonNormalize(lon);
    
    // Map lat/lon to equirectangular coordinates
    let px = Math.floor(((normLon + 180) / 360) * w);
    let py = Math.floor(((90 - lat) / 180) * h);
    
    px = Math.max(0, Math.min(w - 1, px));
    py = Math.max(0, Math.min(h - 1, py));
    
    const idx = (py * w + px) * 4;
    const r = originalWorldImageData.data[idx];
    const g = originalWorldImageData.data[idx+1];
    const b = originalWorldImageData.data[idx+2];
    
    const intensity = (r + g + b) / 3;
    // Original image intensity threshold: <= 100 is land
    return intensity <= 100;
}

// 14. Proximity Search for Nearest Cities
function getDistanceToCity(v, city) {
    const cityCart = latLonToCartesian(city.lat, city.lon);
    const dot = v.x * cityCart.x + v.y * cityCart.y + v.z * cityCart.z;
    const clampedDot = Math.max(-1, Math.min(1, dot));
    const angleRad = Math.acos(clampedDot);
    return angleRad * 6371; // Distance in kilometers (Earth radius is 6371 km)
}

function getClosestCity(v) {
    let closestCity = null;
    let minDistance = Infinity;
    for (const city of CITIES) {
        const dist = getDistanceToCity(v, city);
        if (dist < minDistance) {
            minDistance = dist;
            closestCity = city;
        }
    }
    return { city: closestCity, distance: minDistance };
}

function updateClosestCitiesHUD() {
    if (!vertexA || !vertexB || !vertexC || !vertexD) return;
    
    const cityA = getClosestCity(vertexA);
    const cityB = getClosestCity(vertexB);
    const cityC = getClosestCity(vertexC);
    const cityD = getClosestCity(vertexD);
    
    elements.hudCitiesVal.innerHTML = `
        <span style="color: var(--text-secondary)">A:</span> ${cityA.city.name} <span style="font-size: 0.72rem; color: var(--text-secondary);">(${Math.round(cityA.distance)}km)</span> | 
        <span style="color: var(--text-secondary)">B:</span> ${cityB.city.name} <span style="font-size: 0.72rem; color: var(--text-secondary);">(${Math.round(cityB.distance)}km)</span> | 
        <span style="color: var(--text-secondary)">C:</span> ${cityC.city.name} <span style="font-size: 0.72rem; color: var(--text-secondary);">(${Math.round(cityC.distance)}km)</span> | 
        <span style="color: var(--text-secondary)">D:</span> ${cityD.city.name} <span style="font-size: 0.72rem; color: var(--text-secondary);">(${Math.round(cityD.distance)}km)</span>
    `;
    elements.hudCities.style.display = 'flex';
}

// 15. All-Land Tetrahedron Systematic Finder
function searchAllLandTetrahedrons() {
    if (elements.selectGranularity) {
        elements.selectGranularity.disabled = true;
        elements.selectGranularity.style.opacity = '0.6';
    }
    elements.btnFindLand.disabled = true; // a second click would start a parallel search
    elements.btnFindLand.style.opacity = '0.6';
    
    // Show progress indicators
    elements.finderProgress.style.display = 'block';
    elements.finderResultsContainer.style.display = 'none';
    elements.badgeFinder.textContent = 'SCANNING';
    elements.badgeFinder.style.background = '#e67e22';
    elements.badgeFinder.style.color = '#ffffff';
    elements.finderResultsList.innerHTML = '';
    
    const results = [];
    
    // Sample Vertex A at points about 1 degree (~110 km) apart everywhere on the globe.
    // Longitude steps widen towards the poles so the spacing stays even.
    // Each latitude row runs in its own timeout to keep the UI responsive.
    const gridStep = 1;
    const latStart = -90 + gridStep / 2;
    const latEnd = 90;
    
    const thetaSteps = 60; // sampling limit circle every 2 degrees for B
    
    let lats = [];
    for (let lat = latStart; lat < latEnd; lat += gridStep) {
        lats.push(lat);
    }
    
    let currentLatIndex = 0;
    
    function processChunk() {
        if (currentLatIndex >= lats.length) {
            finishSearch(results);
            return;
        }
        
        const lat = lats[currentLatIndex];
        
        const lonCount = Math.max(1, Math.round((360 / gridStep) * Math.cos(lat * Math.PI / 180)));
        
        for (let i = 0; i < lonCount; i++) {
            const lon = -180 + (i / lonCount) * 360;
            if (checkIsLand(lat, lon)) {
                const A = latLonToCartesian(lat, lon);
                const basis = getOrthonormalBasis(A);
                
                // Sweep angle theta representing candidates for B on A's limit circle.
                // We only need to scan [0, 120) degrees since the equilateral triangle vertices are symmetric.
                for (let t = 0; t < thetaSteps; t++) {
                    const theta = (t / thetaSteps) * (Math.PI * 2 / 3);
                    
                    const u = {
                        x: (basis.e1.x * Math.cos(theta) + basis.e2.x * Math.sin(theta)) * RC,
                        y: (basis.e1.y * Math.cos(theta) + basis.e2.y * Math.sin(theta)) * RC,
                        z: (basis.e1.z * Math.cos(theta) + basis.e2.z * Math.sin(theta)) * RC
                    };
                    
                    const B = {
                        x: -A.x / 3 + u.x,
                        y: -A.y / 3 + u.y,
                        z: -A.z / 3 + u.z
                    };
                    
                    const latLonB = cartesianToLatLon(B.x, B.y, B.z);
                    if (checkIsLand(latLonB.lat, latLonB.lon)) {
                        // Calculate C & D
                        const cd = calculateVerticesCD(A, B);
                        const latLonC = cartesianToLatLon(cd.C.x, cd.C.y, cd.C.z);
                        
                        if (checkIsLand(latLonC.lat, latLonC.lon)) {
                            const latLonD = cartesianToLatLon(cd.D.x, cd.D.y, cd.D.z);
                            
                            if (checkIsLand(latLonD.lat, latLonD.lon)) {
                                // Found valid configuration!
                                const config = {
                                    A: { x: A.x, y: A.y, z: A.z, lat, lon },
                                    B: { x: B.x, y: B.y, z: B.z, lat: latLonB.lat, lon: latLonB.lon },
                                    C: { x: cd.C.x, y: cd.C.y, z: cd.C.z, lat: latLonC.lat, lon: latLonC.lon },
                                    D: { x: cd.D.x, y: cd.D.y, z: cd.D.z, lat: latLonD.lat, lon: latLonD.lon }
                                };
                                
                                if (!isSimilarResult(config, results)) {
                                    config.cities = [A, B, cd.C, cd.D].map(getClosestCity);
                                    results.push(config);
                                }
                            }
                        }
                    }
                }
            }
        }
        
        currentLatIndex++;
        const percent = Math.round((currentLatIndex / lats.length) * 100);
        elements.finderStats.textContent = `${percent}% (Found ${results.length})`;
        
        setTimeout(processChunk, 0); // yield so the page can render
    }
    
    processChunk();
}

function isSimilarResult(newConfig, existingResults) {
    // Get duplicate rejection threshold dynamically from UI (defaults to 5 degrees)
    let degThreshold = 5;
    if (elements.selectGranularity) {
        degThreshold = parseFloat(elements.selectGranularity.value);
    }
    
    // Similar means all four vertices line up with a result we already have. Sharing just
    // one vertex is not enough: the shape can still be turned a different way around it.
    const vertices = (config) => [config.A, config.B, config.C, config.D];
    return existingResults.some(res =>
        vertices(newConfig).every(p =>
            vertices(res).some(q => getAngularDistance(p, q) < degThreshold)
        )
    );
}

function finishSearch(results) {
    if (elements.selectGranularity) {
        elements.selectGranularity.disabled = false;
        elements.selectGranularity.style.opacity = '1.0';
    }
    elements.btnFindLand.disabled = false;
    elements.btnFindLand.style.opacity = '';
    
    elements.finderProgress.style.display = 'none';
    elements.badgeFinder.textContent = `${results.length} FOUND`;
    elements.badgeFinder.style.background = '#27ae60';
    elements.badgeFinder.style.color = '#ffffff';
    
    if (results.length === 0) {
        elements.finderResultsList.innerHTML = '<li style="color: var(--text-secondary); text-align: center; padding: 12px; font-size: 0.72rem;">No unique land configurations discovered on current grid.</li>';
        elements.finderResultsContainer.style.display = 'block';
        return;
    }
    
    elements.finderResultsContainer.style.display = 'block';
    
    results.forEach((res, idx) => {
        const li = document.createElement('li');
        li.className = 'finder-result-item';
        li.style.cursor = 'pointer';
        li.style.padding = '8px 10px';
        li.style.borderBottom = '1px solid var(--panel-border)';
        li.style.borderRadius = '6px';
        li.style.transition = 'all 0.2s ease';
        li.style.marginBottom = '4px';
        
        const labelA = `${res.cities[0].city.name} (${res.cities[0].city.country})`;
        const labelB = `${res.cities[1].city.name} (${res.cities[1].city.country})`;
        const labelC = `${res.cities[2].city.name} (${res.cities[2].city.country})`;
        const labelD = `${res.cities[3].city.name} (${res.cities[3].city.country})`;
        
        li.innerHTML = `
            <div style="font-weight: 600; color: var(--text-color); margin-bottom: 2px;">#${idx + 1}: ${res.cities[0].city.name} ➔ ${res.cities[1].city.name}</div>
            <div style="color: var(--text-secondary); font-size: 0.65rem; line-height: 1.3;">➔ ${res.cities[2].city.name} ➔ ${res.cities[3].city.name}</div>
        `;
        
        li.addEventListener('mouseenter', () => {
            li.style.background = 'var(--accent-glow)';
        });
        li.addEventListener('mouseleave', () => {
            if (!li.classList.contains('active-item')) {
                li.style.background = 'transparent';
            }
        });
        
        li.addEventListener('click', () => {
            isAutoRotating = false;
            controls.autoRotate = false;
            elements.lblRotate.textContent = 'Enable Rotation';
            
            // Drop any limit circle left over from a manually placed Vertex A
            if (limitCircleLine) { scene.remove(limitCircleLine); limitCircleLine = null; }
            
            vertexA = res.A;
            vertexB = res.B;
            vertexC = res.C;
            vertexD = res.D;
            
            placeMarker(pointAMarker, vertexA);
            placeMarker(pointBMarker, vertexB);
            placeMarker(pointCMarker, vertexC);
            placeMarker(pointDMarker, vertexD);
            
            updatePointUI('a', vertexA);
            updatePointUI('b', vertexB);
            updatePointUI('c', vertexC);
            updatePointUI('d', vertexD);
            
            setSystemState(STATE.COMPLETE);
            
            // Reorient the cameras focus target nicely
            smoothFocusCameraOnPoint(vertexA);
            
            // Manage item active visual feedback
            document.querySelectorAll('.finder-result-item').forEach(item => {
                item.style.background = 'transparent';
                item.style.borderColor = 'transparent';
                item.classList.remove('active-item');
            });
            li.classList.add('active-item');
            li.style.background = 'var(--accent-glow)';
        });
        
        elements.finderResultsList.appendChild(li);
    });
}
