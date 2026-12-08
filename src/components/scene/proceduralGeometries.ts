import * as THREE from 'three';

/**
 * Creates a gently bulged CRT glass surface with smooth spherical curvature.
 */
export function createCurvedScreenGeometry(
  width: number,
  height: number,
  bulgeDepth = 0.085,
  segsX = 28,
  segsY = 22,
): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(width, height, segsX, segsY);
  const pos = geo.attributes.position;
  const halfW = width / 2;
  const halfH = height / 2;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const nx = x / halfW;
    const ny = y / halfH;
    const dome = Math.max(0, 1 - nx * nx * 0.72) * Math.max(0, 1 - ny * ny * 0.72);
    const z = dome * bulgeDepth;
    pos.setZ(i, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a plump, softly beveled 4-point sparkle star geometry.
 */
export function createFourPointStarGeometry(
  outerRadius = 0.24,
  innerControl = 0.045,
  depth = 0.06,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, outerRadius);
  shape.quadraticCurveTo(innerControl, innerControl, outerRadius, 0);
  shape.quadraticCurveTo(innerControl, -innerControl, 0, -outerRadius);
  shape.quadraticCurveTo(-innerControl, -innerControl, -outerRadius, 0);
  shape.quadraticCurveTo(-innerControl, innerControl, 0, outerRadius);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 1,
    bevelSize: outerRadius * 0.14,
    bevelThickness: depth * 0.65,
    curveSegments: 16,
  });

  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a thick-walled glossy ceramic mug using LatheGeometry with a smooth rounded lip.
 */
export function createMugLatheGeometry(): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.28, 0.0),
    new THREE.Vector2(0.32, 0.04),
    new THREE.Vector2(0.335, 0.14),
    new THREE.Vector2(0.34, 0.52),
    new THREE.Vector2(0.342, 0.64),
    new THREE.Vector2(0.325, 0.685),
    new THREE.Vector2(0.295, 0.69),
    new THREE.Vector2(0.272, 0.655),
    new THREE.Vector2(0.268, 0.14),
    new THREE.Vector2(0.23, 0.09),
    new THREE.Vector2(0.0, 0.09),
  ];
  const geo = new THREE.LatheGeometry(pts, 36);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a plump organic scalloped blob silhouette for the peeking magenta character behind the monitor.
 */
export function createPurpleBlobGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const lobes = 7;
  const baseRadius = 1.05;
  const amp = 0.24;
  const samples = 96;

  for (let i = 0; i <= samples; i++) {
    const theta = (i / samples) * Math.PI * 2;
    const r =
      baseRadius +
      amp * Math.cos(theta * lobes + 0.35) +
      0.08 * Math.sin(theta * 3 - 0.5);
    const x = Math.cos(theta) * r * 1.18;
    const y = Math.sin(theta) * r * 0.94;
    if (i === 0) {
      shape.moveTo(x, y);
    } else {
      shape.lineTo(x, y);
    }
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelSegments: 8,
    steps: 1,
    bevelSize: 0.22,
    bevelThickness: 0.24,
    curveSegments: 24,
  });

  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a soft radial contact shadow texture for grounding the floating platform.
 */
export function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
    grad.addColorStop(0, 'rgba(54, 42, 114, 0.32)');
    grad.addColorStop(0.55, 'rgba(72, 54, 134, 0.14)');
    grad.addColorStop(1, 'rgba(72, 54, 134, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
