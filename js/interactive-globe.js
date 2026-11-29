/* ============================================================
   EMINENTT EXPORTS — Ultra-Premium 3D WebGL Transparent Glass Globe
   Built with Three.js & WebGL for Luxury B2B Logistics Hero Section
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('hero-globe-container');
  const canvas = document.getElementById('webgl-globe-canvas');
  const tooltip = document.getElementById('globe-port-tooltip');
  const tooltipPortName = document.getElementById('tooltip-port-name');
  const tooltipCountry = document.getElementById('tooltip-country');
  const tooltipStatusText = document.getElementById('tooltip-status-text');

  if (!container || !canvas || typeof THREE === 'undefined') {
    console.warn('Three.js or Globe container missing.');
    return;
  }

  // --- 1. CONSTANTS & PALETTE ---
  const GLOBE_RADIUS = 100;
  const COLOR_EMERALD = 0x0C3B34;
  const COLOR_GOLD = 0xC8A15A;
  const COLOR_EMERALD_GLOW = 0x2DD4BF;
  const COLOR_WHITE = 0xFFFFFF;

  // --- 2. PORT DATA (15 International Hubs) ---
  const PORTS = [
    { id: 'mundra', name: 'Mundra', country: 'India', lat: 22.84, lon: 69.70, isIndia: true, status: 'Active Trade Route' },
    { id: 'jnpt', name: 'Nhava Sheva (JNPT)', country: 'India', lat: 18.95, lon: 72.95, isIndia: true, status: 'Main Export Gateway' },
    { id: 'chennai', name: 'Chennai', country: 'India', lat: 13.08, lon: 80.27, isIndia: true, status: 'East Coast Terminal' },
    { id: 'rotterdam', name: 'Rotterdam', country: 'Netherlands', lat: 51.92, lon: 4.48, isIndia: false, status: 'Active Trade Route' },
    { id: 'hamburg', name: 'Hamburg', country: 'Germany', lat: 53.55, lon: 9.99, isIndia: false, status: 'Active Trade Route' },
    { id: 'antwerp', name: 'Antwerp', country: 'Belgium', lat: 51.22, lon: 4.40, isIndia: false, status: 'Active Trade Route' },
    { id: 'houston', name: 'Houston', country: 'USA', lat: 29.76, lon: -95.36, isIndia: false, status: 'Active Trade Route' },
    { id: 'newyork', name: 'New York', country: 'USA', lat: 40.71, lon: -74.00, isIndia: false, status: 'Active Trade Route' },
    { id: 'singapore', name: 'Singapore', country: 'Singapore', lat: 1.35, lon: 103.82, isIndia: false, status: 'Active Trade Route' },
    { id: 'shanghai', name: 'Shanghai', country: 'China', lat: 31.23, lon: 121.47, isIndia: false, status: 'Active Trade Route' },
    { id: 'busan', name: 'Busan', country: 'South Korea', lat: 35.18, lon: 129.07, isIndia: false, status: 'Active Trade Route' },
    { id: 'jebel_ali', name: 'Jebel Ali', country: 'UAE', lat: 25.00, lon: 55.06, isIndia: false, status: 'Active Trade Route' },
    { id: 'durban', name: 'Durban', country: 'South Africa', lat: -29.86, lon: 31.02, isIndia: false, status: 'Active Trade Route' },
    { id: 'santos', name: 'Santos', country: 'Brazil', lat: -23.96, lon: -46.33, isIndia: false, status: 'Active Trade Route' },
    { id: 'sydney', name: 'Sydney', country: 'Australia', lat: -33.87, lon: 151.21, isIndia: false, status: 'Active Trade Route' }
  ];

  // Helper: Convert Lat/Lon to 3D Sphere Position
  function latLonToVector3(lat, lon, radius, alt = 0) {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const r = radius + alt;
    const x = -(r * Math.sin(phi) * Math.cos(theta));
    const z = r * Math.sin(phi) * Math.sin(theta);
    const y = r * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  }

  // --- 3. THREE.JS SCENE SETUP ---
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, container.offsetWidth / container.offsetHeight, 1, 2000);
  camera.position.set(0, 20, 310);

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(container.offsetWidth, container.offsetHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0); // 100% Transparent Background

  // --- 4. CONTROLS ---
  let controls;
  if (typeof THREE.OrbitControls !== 'undefined') {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.enablePan = false;
    controls.enableZoom = false; // Turn off zoom in and zoom out
    controls.minDistance = 180;
    controls.maxDistance = 450;
    controls.rotateSpeed = 0.6;
  }

  // --- 5. LIGHTING ---
  const ambientLight = new THREE.AmbientLight(COLOR_WHITE, 0.75);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(COLOR_GOLD, 1.8);
  keyLight.position.set(200, 200, 200);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(COLOR_EMERALD_GLOW, 1.4);
  fillLight.position.set(-200, -100, -150);
  scene.add(fillLight);

  const topSpecularLight = new THREE.PointLight(COLOR_WHITE, 2.0, 500);
  topSpecularLight.position.set(0, 250, 150);
  scene.add(topSpecularLight);

  // Root Globe Group (allows smooth overall auto-rotation)
  const globeGroup = new THREE.Group();
  scene.add(globeGroup);

  // --- 6. SEMI-TRANSPARENT GLASS GLOBE SPHERE ---
  const glassGeometry = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64);
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: COLOR_EMERALD,
    roughness: 0.12,
    metalness: 0.08,
    transmission: 0.85,
    ior: 1.35,
    reflectivity: 0.9,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1
  });
  const glassMesh = new THREE.Mesh(glassGeometry, glassMaterial);
  globeGroup.add(glassMesh);

  // Inner Core Glow Sphere
  const innerCoreGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 0.985, 48, 48);
  const innerCoreMat = new THREE.MeshBasicMaterial({
    color: COLOR_EMERALD,
    transparent: true,
    opacity: 0.3,
    depthWrite: false
  });
  globeGroup.add(new THREE.Mesh(innerCoreGeo, innerCoreMat));

  // Outer Atmosphere Aura Glow
  const atmosGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.035, 48, 48);
  const atmosMat = new THREE.MeshBasicMaterial({
    color: COLOR_EMERALD_GLOW,
    transparent: true,
    opacity: 0.1,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending
  });
  globeGroup.add(new THREE.Mesh(atmosGeo, atmosMat));

  // --- 7. LATITUDE & LONGITUDE GRID LINES (GRATICULE) ---
  const gridGroup = new THREE.Group();
  const gridMat = new THREE.LineBasicMaterial({
    color: COLOR_GOLD,
    transparent: true,
    opacity: 0.18
  });

  // Latitude lines
  for (let lat = -75; lat <= 75; lat += 15) {
    const points = [];
    for (let lon = 0; lon <= 360; lon += 5) {
      points.push(latLonToVector3(lat, lon, GLOBE_RADIUS * 1.002));
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
    gridGroup.add(new THREE.Line(lineGeo, gridMat));
  }

  // Longitude lines
  for (let lon = 0; lon < 360; lon += 15) {
    const points = [];
    for (let lat = -90; lat <= 90; lat += 5) {
      points.push(latLonToVector3(lat, lon, GLOBE_RADIUS * 1.002));
    }
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
    gridGroup.add(new THREE.Line(lineGeo, gridMat));
  }
  globeGroup.add(gridGroup);

  // --- 8. CONTINENTS & COASTLINE OUTLINES ---
  const landOutlinesGroup = new THREE.Group();
  const lineMatGold = new THREE.LineBasicMaterial({ color: COLOR_GOLD, transparent: true, opacity: 0.6, linewidth: 1.5 });
  const lineMatEmerald = new THREE.LineBasicMaterial({ color: COLOR_EMERALD_GLOW, transparent: true, opacity: 0.5 });

  const CONTINENT_POLYGONS = [
    // India Subcontinent
    [[8.0, 77.5], [12.0, 75.0], [15.0, 73.5], [19.0, 72.8], [23.0, 68.5], [28.0, 70.0], [34.0, 75.0], [30.0, 80.0], [27.0, 88.0], [22.0, 89.0], [16.0, 82.0], [13.0, 80.2], [8.0, 77.5]],
    // Europe & Mediterranean
    [[36.0, -9.0], [43.0, -9.0], [48.0, -4.0], [51.0, 2.0], [54.0, 8.0], [58.0, 6.0], [62.0, 5.0], [70.0, 20.0], [60.0, 30.0], [55.0, 38.0], [45.0, 35.0], [40.0, 26.0], [38.0, 23.0], [36.0, 14.0], [38.0, 8.0], [43.0, 6.0], [41.0, 1.0], [36.0, -5.0], [36.0, -9.0]],
    // UK & Ireland
    [[50.0, -5.0], [52.0, -4.0], [58.0, -3.0], [56.0, -1.0], [51.0, 1.0], [50.0, -5.0]],
    // Africa
    [[36.0, -5.0], [37.0, 10.0], [32.0, 25.0], [31.0, 32.0], [12.0, 43.0], [0.0, 42.0], [-15.0, 40.0], [-34.0, 26.0], [-34.0, 18.0], [-22.0, 14.0], [-5.0, 12.0], [5.0, 1.0], [4.0, -8.0], [15.0, -17.0], [28.0, -13.0], [36.0, -5.0]],
    // North America
    [[25.0, -80.0], [30.0, -81.0], [35.0, -75.0], [44.0, -64.0], [50.0, -60.0], [60.0, -64.0], [70.0, -80.0], [70.0, -120.0], [60.0, -140.0], [55.0, -160.0], [55.0, -130.0], [48.0, -124.0], [34.0, -120.0], [23.0, -110.0], [16.0, -95.0], [20.0, -88.0], [25.0, -80.0]],
    // South America
    [[12.0, -72.0], [10.0, -62.0], [0.0, -50.0], [-10.0, -36.0], [-23.0, -43.0], [-35.0, -55.0], [-54.0, -68.0], [-45.0, -75.0], [-30.0, -71.0], [-15.0, -75.0], [0.0, -80.0], [8.0, -77.0], [12.0, -72.0]],
    // Asia (mainland)
    [[70.0, 30.0], [75.0, 80.0], [70.0, 130.0], [60.0, 165.0], [40.0, 140.0], [30.0, 122.0], [22.0, 114.0], [10.0, 104.0], [1.0, 103.0], [15.0, 96.0], [22.0, 89.0], [30.0, 70.0], [40.0, 50.0], [45.0, 35.0], [60.0, 30.0], [70.0, 30.0]],
    // Japan
    [[31.0, 130.0], [35.0, 135.0], [43.0, 145.0], [40.0, 140.0], [34.0, 132.0], [31.0, 130.0]],
    // Australia
    [[-12.0, 130.0], [-15.0, 145.0], [-25.0, 153.0], [-38.0, 145.0], [-35.0, 117.0], [-22.0, 114.0], [-15.0, 125.0], [-12.0, 130.0]]
  ];

  CONTINENT_POLYGONS.forEach((poly, index) => {
    const pts = poly.map(coord => latLonToVector3(coord[0], coord[1], GLOBE_RADIUS * 1.004));
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = index % 2 === 0 ? lineMatGold : lineMatEmerald;
    landOutlinesGroup.add(new THREE.Line(geo, mat));
  });

  globeGroup.add(landOutlinesGroup);

  // --- 9. THIN ELEGANT ORBITAL RINGS ---
  const orbitalGroup = new THREE.Group();

  function createOrbitalRing(radius, tiltX, tiltY, color) {
    const ringGeo = new THREE.RingGeometry(radius, radius + 0.6, 128);
    const ringMat = new THREE.MeshBasicMaterial({
      color: color,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = tiltX;
    ringMesh.rotation.y = tiltY;
    return ringMesh;
  }

  const ring1 = createOrbitalRing(GLOBE_RADIUS * 1.25, Math.PI / 3, Math.PI / 8, COLOR_GOLD);
  const ring2 = createOrbitalRing(GLOBE_RADIUS * 1.40, -Math.PI / 4, Math.PI / 6, COLOR_EMERALD_GLOW);
  orbitalGroup.add(ring1);
  orbitalGroup.add(ring2);
  scene.add(orbitalGroup);

  // --- 10. FLOATING BACKGROUND DUST PARTICLES ---
  const particleCount = 160;
  const particleGeo = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(particleCount * 3);
  const particleColors = new Float32Array(particleCount * 3);

  const cGold = new THREE.Color(COLOR_GOLD);
  const cEmerald = new THREE.Color(COLOR_EMERALD_GLOW);

  for (let i = 0; i < particleCount; i++) {
    const r = GLOBE_RADIUS * (1.15 + Math.random() * 0.9);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);

    particlePositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    particlePositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    particlePositions[i * 3 + 2] = r * Math.cos(phi);

    const clr = Math.random() > 0.4 ? cGold : cEmerald;
    particleColors[i * 3] = clr.r;
    particleColors[i * 3 + 1] = clr.g;
    particleColors[i * 3 + 2] = clr.b;
  }

  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

  const particleMat = new THREE.PointsMaterial({
    size: 2.2,
    vertexColors: true,
    transparent: true,
    opacity: 0.6,
    blending: THREE.AdditiveBlending
  });

  const particleSystem = new THREE.Points(particleGeo, particleMat);
  scene.add(particleSystem);

  // --- 11. PORT MARKERS (15 International Hubs) & PULSE ANIMATIONS ---
  const portMeshes = [];
  const pulseRings = [];

  const portGroup = new THREE.Group();
  globeGroup.add(portGroup);

  PORTS.forEach(port => {
    const pos = latLonToVector3(port.lat, port.lon, GLOBE_RADIUS * 1.008);
    const pGroup = new THREE.Group();
    pGroup.position.copy(pos);
    pGroup.lookAt(pos.clone().multiplyScalar(2));

    // Outer Glow Pulse Ring
    const ringGeo = new THREE.RingGeometry(1.6, 2.8, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: port.isIndia ? COLOR_GOLD : COLOR_EMERALD_GLOW,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    pGroup.add(ringMesh);
    pulseRings.push({ mesh: ringMesh, timeOffset: Math.random() * Math.PI * 2 });

    // Inner Core Solid Dot
    const dotGeo = new THREE.SphereGeometry(port.isIndia ? 1.6 : 1.3, 16, 16);
    const dotMat = new THREE.MeshBasicMaterial({
      color: port.isIndia ? COLOR_GOLD : COLOR_EMERALD_GLOW,
      transparent: true,
      opacity: 0.95
    });
    const dotMesh = new THREE.Mesh(dotGeo, dotMat);
    dotMesh.userData = port;
    pGroup.add(dotMesh);

    dotMesh.userData.groupRef = pGroup;
    portMeshes.push(dotMesh);
    portGroup.add(pGroup);
  });

  // --- 12. SHIPPING ROUTES & ANIMATED PARTICLES ---
  const routeGroup = new THREE.Group();
  globeGroup.add(routeGroup);

  const activeRouteParticles = [];

  function createShippingRoute(startPort, endPort, isHighlight = false) {
    const startVec = latLonToVector3(startPort.lat, startPort.lon, GLOBE_RADIUS * 1.01);
    const endVec = latLonToVector3(endPort.lat, endPort.lon, GLOBE_RADIUS * 1.01);

    const distance = startVec.distanceTo(endVec);
    const midVec = startVec.clone().add(endVec).multiplyScalar(0.5);
    
    const alt = Math.min(distance * 0.25, 45);
    midVec.normalize().multiplyScalar(GLOBE_RADIUS + alt);

    const curve = new THREE.QuadraticBezierCurve3(startVec, midVec, endVec);
    const points = curve.getPoints(60);
    const curveGeo = new THREE.BufferGeometry().setFromPoints(points);

    const lineMat = new THREE.LineBasicMaterial({
      color: isHighlight ? COLOR_GOLD : COLOR_EMERALD_GLOW,
      transparent: true,
      opacity: isHighlight ? 0.85 : 0.4,
      linewidth: isHighlight ? 2 : 1
    });

    const routeLine = new THREE.Line(curveGeo, lineMat);
    routeGroup.add(routeLine);

    // Light particle flowing along the curve
    const pGeo = new THREE.SphereGeometry(isHighlight ? 1.4 : 1.0, 12, 12);
    const pMat = new THREE.MeshBasicMaterial({
      color: isHighlight ? COLOR_WHITE : COLOR_EMERALD_GLOW,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    const pMesh = new THREE.Mesh(pGeo, pMat);
    routeGroup.add(pMesh);

    activeRouteParticles.push({
      mesh: pMesh,
      curve: curve,
      progress: Math.random(),
      speed: 0.004 + Math.random() * 0.003
    });

    return routeLine;
  }

  // Draw default baseline routes between international ports and India ports
  const indiaPort = PORTS.find(p => p.id === 'jnpt');
  PORTS.filter(p => !p.isIndia).forEach(p => {
    createShippingRoute(p, indiaPort, false);
  });

  // --- 13. RAYCASTING, HOVER & CLICK INTERACTIONS ---
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2(-999, -999);
  let hoveredPort = null;
  let autoRotate = true;
  let inactivityTimer = null;

  function resetInactivityTimer() {
    autoRotate = false;
    clearTimeout(inactivityTimer);
    inactivityTimer = setTimeout(() => {
      autoRotate = true;
    }, 3500);
  }

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    resetInactivityTimer();
  });

  canvas.addEventListener('pointerdown', () => {
    resetInactivityTimer();
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(portMeshes);

    if (intersects.length > 0) {
      const selectedPort = intersects[0].object.userData;

      if (selectedPort.groupRef) {
        const pGroup = selectedPort.groupRef;
        pGroup.scale.set(1.8, 1.8, 1.8);
        setTimeout(() => pGroup.scale.set(1, 1, 1), 600);
      }

      const indiaPorts = PORTS.filter(p => p.isIndia);
      indiaPorts.forEach(indPort => {
        createShippingRoute(selectedPort, indPort, true);
      });
    }
  });

  // --- 14. ANIMATION LOOP (60 FPS) ---
  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const delta = clock.getDelta();
    const elapsedTime = clock.getElapsedTime();

    if (autoRotate) {
      globeGroup.rotation.y += 0.0015;
    }

    ring1.rotation.z += 0.002;
    ring2.rotation.z -= 0.0015;

    pulseRings.forEach(item => {
      const scale = 1 + 0.5 * Math.sin(elapsedTime * 3 + item.timeOffset);
      const opacity = 0.8 - 0.4 * Math.sin(elapsedTime * 3 + item.timeOffset);
      item.mesh.scale.set(scale, scale, scale);
      item.mesh.material.opacity = opacity;
    });

    activeRouteParticles.forEach(p => {
      p.progress += p.speed;
      if (p.progress > 1) p.progress = 0;
      const point = p.curve.getPoint(p.progress);
      p.mesh.position.copy(point);
    });

    if (controls) controls.update();

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(portMeshes);

    if (intersects.length > 0) {
      canvas.style.cursor = 'pointer';
      const hitObj = intersects[0].object;
      const port = hitObj.userData;

      if (hoveredPort !== port) {
        hoveredPort = port;
        hitObj.scale.set(1.6, 1.6, 1.6);
      }

      const portVec = new THREE.Vector3();
      hitObj.getWorldPosition(portVec);

      const cameraDir = camera.position.clone().sub(portVec).normalize();
      const dot = portVec.clone().normalize().dot(cameraDir);

      if (dot > 0.1) {
        portVec.project(camera);
        const x = (portVec.x * 0.5 + 0.5) * container.offsetWidth;
        const y = (-portVec.y * 0.5 + 0.5) * container.offsetHeight;

        tooltipPortName.textContent = port.name;
        tooltipCountry.textContent = port.country;
        tooltipStatusText.textContent = port.status || 'Active Trade Route';

        tooltip.style.left = `${x}px`;
        tooltip.style.top = `${y}px`;
        tooltip.classList.add('active');
        tooltip.setAttribute('aria-hidden', 'false');
      } else {
        tooltip.classList.remove('active');
        tooltip.setAttribute('aria-hidden', 'true');
      }

    } else {
      canvas.style.cursor = 'grab';
      if (hoveredPort) {
        portMeshes.forEach(m => m.scale.set(1, 1, 1));
        hoveredPort = null;
      }
      tooltip.classList.remove('active');
      tooltip.setAttribute('aria-hidden', 'true');
    }

    renderer.render(scene, camera);
  }

  function onWindowResize() {
    if (!container) return;
    const w = container.offsetWidth;
    const h = container.offsetHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  window.addEventListener('resize', onWindowResize);

  animate();
});
