/* ==========================================================================
   ECHOSPHERE 3D CANVAS PARTICLE SPHERE & ORBITAL RESONANCE
   Smooth interactive 3D particle sphere echoing the Echosphere cyan arcs logo
   ========================================================================== */

(function () {
  const canvas = document.getElementById('sphere-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height, dpr;
  let isVisible = true;
  let animationId = null;

  // Particle Sphere Settings
  const NUM_SPHERE_POINTS = 380;
  const NUM_RING_POINTS = 160;
  const SPHERE_RADIUS = 165;
  const RING_RADIUS = 210;
  const FOV = 400;

  // State
  let rotX = 0.2;
  let rotY = 0;
  let targetRotX = 0.2;
  let targetRotY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let isHovered = false;

  const spherePoints = [];
  const ringPoints = [];

  // Generate evenly distributed points on a sphere (Fibonacci lattice)
  const phi = Math.PI * (3 - Math.sqrt(5)); // Golden angle
  for (let i = 0; i < NUM_SPHERE_POINTS; i++) {
    const y = 1 - (i / (NUM_SPHERE_POINTS - 1)) * 2; // -1 to 1
    const radiusAtY = Math.sqrt(1 - y * y);
    const theta = phi * i;

    const x = Math.cos(theta) * radiusAtY;
    const z = Math.sin(theta) * radiusAtY;

    spherePoints.push({
      baseX: x * SPHERE_RADIUS,
      baseY: y * SPHERE_RADIUS,
      baseZ: z * SPHERE_RADIUS,
      color: i % 4 === 0 ? '#ffffff' : (i % 2 === 0 ? '#00f0ff' : '#0284c7'),
      size: (Math.random() * 1.5 + 1.2),
      alphaOffset: Math.random() * Math.PI
    });
  }

  // Generate tilted orbital rings echoing the logo's dual cyan arcs
  for (let i = 0; i < NUM_RING_POINTS; i++) {
    const angle = (i / NUM_RING_POINTS) * Math.PI * 2;
    // Primary tilted arc
    const rx = Math.cos(angle) * RING_RADIUS;
    const rz = Math.sin(angle) * (RING_RADIUS * 0.85);
    // Tilt arc around X and Z
    const tiltAngle = 0.55; // ~31 degrees
    const y1 = rz * Math.sin(tiltAngle);
    const z1 = rz * Math.cos(tiltAngle);

    ringPoints.push({
      baseX: rx,
      baseY: y1,
      baseZ: z1,
      color: '#00f0ff',
      size: Math.random() * 1.8 + 1.2,
      ringId: 1
    });

    // Secondary offset outer arc
    if (i % 2 === 0) {
      const rx2 = Math.cos(angle) * (RING_RADIUS * 1.14);
      const rz2 = Math.sin(angle) * (RING_RADIUS * 0.98);
      const y2 = rz2 * Math.sin(tiltAngle + 0.15);
      const z2 = rz2 * Math.cos(tiltAngle + 0.15);

      ringPoints.push({
        baseX: rx2,
        baseY: y2,
        baseZ: z2,
        color: '#38bdf8',
        size: Math.random() * 1.4 + 0.8,
        ringId: 2
      });
    }
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;

    if (width === 0 || height === 0) {
      width = 500;
      height = 500;
    }

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
  }

  // Mouse interactivity
  window.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    const dx = (e.clientX - cx) / (window.innerWidth / 2);
    const dy = (e.clientY - cy) / (window.innerHeight / 2);

    targetRotY = dx * 0.8;
    targetRotX = -dy * 0.8 + 0.2;
  });

  // Animation Loop
  let time = 0;
  function render() {
    if (!isVisible) {
      animationId = requestAnimationFrame(render);
      return;
    }

    time += 0.015;

    // Smooth inertia rotation
    rotX += (targetRotX - rotX) * 0.05;
    rotY += (targetRotY - rotY) * 0.05;

    // Constant planetary spin
    const currentRotY = rotY + time * 0.35;
    const currentRotX = rotX + Math.sin(time * 0.4) * 0.08;

    const cosY = Math.cos(currentRotY);
    const sinY = Math.sin(currentRotY);
    const cosX = Math.cos(currentRotX);
    const sinX = Math.sin(currentRotX);

    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;

    // Transform and project all points
    const projected = [];

    // 1. Sphere Points
    for (let i = 0; i < spherePoints.length; i++) {
      const p = spherePoints[i];

      // Rotate around Y
      let x1 = p.baseX * cosY - p.baseZ * sinY;
      let z1 = p.baseZ * cosY + p.baseX * sinY;

      // Rotate around X
      let y2 = p.baseY * cosX - z1 * sinX;
      let z2 = z1 * cosX + p.baseY * sinX;

      const scale = FOV / (FOV + z2);
      const projX = cx + x1 * scale;
      const projY = cy + y2 * scale;

      const depthAlpha = Math.max(0.12, (z2 + SPHERE_RADIUS) / (SPHERE_RADIUS * 2));
      const pulseAlpha = depthAlpha * (0.7 + 0.3 * Math.sin(time * 2 + p.alphaOffset));

      projected.push({
        x: projX,
        y: projY,
        z: z2,
        scale: scale,
        color: p.color,
        size: p.size * scale,
        alpha: pulseAlpha,
        isRing: false
      });
    }

    // 2. Ring Points (Orbital Arcs)
    for (let i = 0; i < ringPoints.length; i++) {
      const p = ringPoints[i];

      // Add a slight independent orbital velocity to the rings
      const ringAngle = time * 0.15;
      const cosR = Math.cos(ringAngle);
      const sinR = Math.sin(ringAngle);

      let rx = p.baseX * cosR - p.baseZ * sinR;
      let rz = p.baseZ * cosR + p.baseX * sinR;

      // Rotate around Y
      let x1 = rx * cosY - rz * sinY;
      let z1 = rz * cosY + rx * sinY;

      // Rotate around X
      let y2 = p.baseY * cosX - z1 * sinX;
      let z2 = z1 * cosX + p.baseY * sinX;

      const scale = FOV / (FOV + z2);
      const projX = cx + x1 * scale;
      const projY = cy + y2 * scale;

      const depthAlpha = Math.max(0.2, (z2 + RING_RADIUS) / (RING_RADIUS * 2));

      projected.push({
        x: projX,
        y: projY,
        z: z2,
        scale: scale,
        color: p.color,
        size: p.size * scale,
        alpha: depthAlpha,
        isRing: true
      });
    }

    // Sort by depth (Z-buffer painters algorithm)
    projected.sort((a, b) => a.z - b.z);

    // Draw connecting constellation lines between close front-facing points
    ctx.lineWidth = 0.75;
    for (let i = 0; i < projected.length; i += 3) {
      const p1 = projected[i];
      if (p1.z < 0) continue; // Only connect front hemisphere

      for (let j = i + 1; j < Math.min(i + 6, projected.length); j++) {
        const p2 = projected[j];
        const distSq = (p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2;
        if (distSq < 1300) {
          const lineAlpha = (1 - distSq / 1300) * 0.22 * p1.alpha;
          ctx.strokeStyle = `rgba(0, 240, 255, ${lineAlpha})`;
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }

    // Draw Points
    for (let i = 0; i < projected.length; i++) {
      const p = projected[i];

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;

      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.5, p.size), 0, Math.PI * 2);
      ctx.fill();

      // Subtle bloom for front glowing points
      if (p.z > 50 && p.color === '#00f0ff') {
        ctx.globalAlpha = p.alpha * 0.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.8, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    animationId = requestAnimationFrame(render);
  }

  // Intersection Observer for battery & GPU conservation
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      isVisible = entry.isIntersecting;
    });
  }, { threshold: 0.1 });

  observer.observe(canvas);

  window.addEventListener('resize', resize);
  resize();
  render();
})();
