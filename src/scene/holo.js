import * as THREE from 'three';

/**
 * Generates a glowing 3D point-cloud 'K' monogram (for Kaushal)
 * hovering above the desk's hologram emitter.
 */
export function createHoloMonogram() {
  const points = [];
  const sizes = [];
  const seeds = [];

  const addSegment = (x0, y0, x1, y1, steps, thick = 0.012) => {
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bx = THREE.MathUtils.lerp(x0, x1, t);
      const by = THREE.MathUtils.lerp(y0, y1, t);
      for (let j = 0; j < 4; j++) {
        const ox = (Math.random() - 0.5) * thick;
        const oy = (Math.random() - 0.5) * thick;
        const oz = (Math.random() - 0.5) * 0.022;
        points.push(bx + ox, by + oy, oz);
        sizes.push(3.5 + Math.random() * 2.5);
        seeds.push(Math.random());
      }
    }
  };

  // Vertical stem of 'K'
  addSegment(-0.042, -0.068, -0.042, 0.068, 28, 0.014);
  // Upper diagonal arm
  addSegment(-0.036, 0.0, 0.046, 0.068, 24, 0.013);
  // Lower diagonal leg
  addSegment(-0.022, 0.012, 0.048, -0.068, 24, 0.013);

  // Outer subtle orbit ring particles
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const rad = 0.082;
    points.push(Math.cos(a) * rad, -0.072, Math.sin(a) * rad);
    sizes.push(2.4);
    seeds.push(Math.random());
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));
  geometry.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uScale: { value: 420 },
      uPulse: { value: 0 },
      uOpacity: { value: 1 }
    },
    vertexShader: `
      attribute float aSize;
      attribute float aSeed;
      uniform float uTime;
      uniform float uScale;
      uniform float uPulse;
      varying float vGlow;
      void main() {
        vec3 p = position;
        p.x += sin(uTime * 1.4 + aSeed * 30.0) * 0.0012;
        float scan = smoothstep(0.95, 1.0, sin(uTime * 0.45 + p.y * 4.0));
        p.x += scan * 0.002 * (aSeed - 0.5);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = aSize * 2.1 * uScale / max(0.3, -mv.z) * (1.0 + uPulse * 0.55);
        vGlow = 0.85 + 0.15 * sin(uTime * 1.8 + aSeed * 50.0) + uPulse;
      }
    `,
    fragmentShader: `
      varying float vGlow;
      uniform float uOpacity;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float dotAlpha = smoothstep(0.5, 0.25, d);
        gl_FragColor = vec4(vec3(0.52, 0.84, 1.0) * vGlow, dotAlpha * uOpacity);
      }
    `
  });

  const mesh = new THREE.Points(geometry, material);
  mesh.name = 'holoP';
  mesh.userData.propName = 'holoP';
  return mesh;
}
