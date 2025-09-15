import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ThreeBackgroundProps {
  className?: string;
}

export const ThreeBackground = ({ className = '' }: ThreeBackgroundProps) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const animationIdRef = useRef<number>();

  useEffect(() => {
    if (!mountRef.current) return;

    // Enhanced scene setup with volumetric fog
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x000000, 0.001);
    sceneRef.current = scene;

    // Professional camera setup with film-like parameters
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      3000
    );
    camera.position.set(0, 0, 150);

    // Ultra-high quality renderer with HDR
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
      logarithmicDepthBuffer: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.8;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    rendererRef.current = renderer;

    mountRef.current.appendChild(renderer.domElement);

    // Procedural Nebula System with Advanced Shaders
    const nebulaGeometry = new THREE.PlaneGeometry(800, 800, 128, 128);
    const nebulaMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        mouse: { value: new THREE.Vector2(0.5, 0.5) },
        intensity: { value: 1.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vPosition;
        varying vec3 vNormal;
        
        void main() {
          vUv = uv;
          vPosition = position;
          vNormal = normal;
          
          // Add some vertex displacement for organic feel
          vec3 pos = position;
          pos.z += sin(pos.x * 0.01 + time * 0.5) * 5.0;
          pos.z += cos(pos.y * 0.01 + time * 0.3) * 3.0;
          
          gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        uniform vec2 resolution;
        uniform vec2 mouse;
        uniform float intensity;
        varying vec2 vUv;
        varying vec3 vPosition;
        varying vec3 vNormal;
        
        // Advanced noise functions
        vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
        vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
        vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
        
        float snoise(vec3 v) {
          const vec2 C = vec2(1.0/6.0, 1.0/3.0);
          const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
          vec3 i = floor(v + dot(v, C.yyy));
          vec3 x0 = v - i + dot(i, C.xxx);
          vec3 g = step(x0.yzx, x0.xyz);
          vec3 l = 1.0 - g;
          vec3 i1 = min(g.xyz, l.zxy);
          vec3 i2 = max(g.xyz, l.zxy);
          vec3 x1 = x0 - i1 + C.xxx;
          vec3 x2 = x0 - i2 + C.yyy;
          vec3 x3 = x0 - D.yyy;
          i = mod289(i);
          vec4 p = permute(permute(permute(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)) + i.x + vec4(0.0, i1.x, i2.x, 1.0));
          float n_ = 0.142857142857;
          vec3 ns = n_ * D.wyz - D.xzx;
          vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
          vec4 x_ = floor(j * ns.z);
          vec4 y_ = floor(j - 7.0 * x_);
          vec4 x = x_ *ns.x + ns.yyyy;
          vec4 y = y_ *ns.x + ns.yyyy;
          vec4 h = 1.0 - abs(x) - abs(y);
          vec4 b0 = vec4(x.xy, y.xy);
          vec4 b1 = vec4(x.zw, y.zw);
          vec4 s0 = floor(b0)*2.0 + 1.0;
          vec4 s1 = floor(b1)*2.0 + 1.0;
          vec4 sh = -step(h, vec4(0.0));
          vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
          vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
          vec3 p0 = vec3(a0.xy, h.x);
          vec3 p1 = vec3(a0.zw, h.y);
          vec3 p2 = vec3(a1.xy, h.z);
          vec3 p3 = vec3(a1.zw, h.w);
          vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2, p2), dot(p3,p3)));
          p0 *= norm.x;
          p1 *= norm.y;
          p2 *= norm.z;
          p3 *= norm.w;
          vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
          m = m * m;
          return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
        }
        
        // Fractal Brownian Motion
        float fbm(vec3 p) {
          float value = 0.0;
          float amplitude = 0.5;
          float frequency = 1.0;
          
          for(int i = 0; i < 6; i++) {
            value += amplitude * snoise(p * frequency);
            frequency *= 2.0;
            amplitude *= 0.5;
          }
          
          return value;
        }
        
        void main() {
          vec2 uv = vUv * 2.0 - 1.0;
          vec3 pos = vPosition * 0.005;
          
          // Multi-octave nebula noise with time animation
          float n1 = fbm(vec3(pos.xy * 1.5, time * 0.05));
          float n2 = fbm(vec3(pos.xy * 3.0, time * 0.1));
          float n3 = fbm(vec3(pos.xy * 6.0, time * 0.15));
          float n4 = fbm(vec3(pos.xy * 12.0, time * 0.2));
          
          float combinedNoise = n1 * 0.5 + n2 * 0.3 + n3 * 0.15 + n4 * 0.05;
          
          // Advanced color palette - cosmic colors
          vec3 color1 = vec3(0.2, 0.1, 0.8);   // Deep purple
          vec3 color2 = vec3(0.8, 0.2, 0.6);   // Magenta
          vec3 color3 = vec3(0.1, 0.8, 0.9);   // Cyan
          vec3 color4 = vec3(0.9, 0.7, 0.2);   // Gold
          vec3 color5 = vec3(0.9, 0.4, 0.1);   // Orange
          vec3 color6 = vec3(0.1, 0.9, 0.3);   // Green
          
          // Complex color mixing with multiple sine waves
          float colorMix1 = sin(combinedNoise * 3.0 + time * 0.7) * 0.5 + 0.5;
          float colorMix2 = cos(combinedNoise * 2.0 + time * 0.5) * 0.5 + 0.5;
          float colorMix3 = sin(combinedNoise * 4.0 + time * 0.9) * 0.5 + 0.5;
          
          vec3 finalColor = mix(color1, color2, colorMix1);
          finalColor = mix(finalColor, color3, colorMix2 * 0.7);
          finalColor = mix(finalColor, color4, colorMix3 * 0.5);
          finalColor = mix(finalColor, color5, sin(combinedNoise * 5.0 + time) * 0.3 + 0.7);
          finalColor = mix(finalColor, color6, cos(combinedNoise * 1.5 + time * 0.3) * 0.2 + 0.8);
          
          // Distance-based opacity with smooth falloff
          float dist = length(uv);
          float alpha = smoothstep(2.0, 0.0, dist) * (abs(combinedNoise) * 0.7 + 0.3);
          
          // Mouse interaction creates energy waves
          vec2 mouseInfluence = mouse - vUv;
          float mouseDistance = length(mouseInfluence);
          float mouseEffect = exp(-mouseDistance * 8.0) * sin(time * 10.0 - mouseDistance * 20.0);
          finalColor += mouseEffect * vec3(1.0, 0.8, 0.9) * 0.8;
          alpha += mouseEffect * 0.3;
          
          // Add energy hotspots
          float hotspot1 = exp(-length(uv - vec2(sin(time * 0.3), cos(time * 0.2))) * 15.0);
          float hotspot2 = exp(-length(uv - vec2(cos(time * 0.5), sin(time * 0.4))) * 12.0);
          finalColor += hotspot1 * vec3(1.0, 0.5, 0.8) * 2.0;
          finalColor += hotspot2 * vec3(0.5, 1.0, 0.8) * 1.5;
          
          gl_FragColor = vec4(finalColor * intensity, alpha * 0.8);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });

    const nebula = new THREE.Mesh(nebulaGeometry, nebulaMaterial);
    nebula.position.z = -300;
    scene.add(nebula);

    // Advanced Cosmic Dust Particle System
    const cosmicDustGeometry = new THREE.BufferGeometry();
    const dustCount = 35000;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustColors = new Float32Array(dustCount * 3);
    const dustSizes = new Float32Array(dustCount);
    const dustVelocities = new Float32Array(dustCount * 3);
    const dustLifetimes = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      const i3 = i * 3;
      
      // Create cosmic dust in multiple layers
      const layer = Math.floor(Math.random() * 3);
      const radius = 200 + layer * 150 + Math.random() * 100;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      dustPositions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      dustPositions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      dustPositions[i3 + 2] = radius * Math.cos(phi);
      
      // Complex velocity patterns
      const speed = 0.05 + Math.random() * 0.1;
      dustVelocities[i3] = (Math.random() - 0.5) * speed;
      dustVelocities[i3 + 1] = (Math.random() - 0.5) * speed;
      dustVelocities[i3 + 2] = (Math.random() - 0.5) * speed;
      
      // Dynamic color variations
      const colorChoice = Math.random();
      if (colorChoice < 0.2) {
        dustColors[i3] = 0.9; dustColors[i3 + 1] = 0.3; dustColors[i3 + 2] = 1.0; // Purple
      } else if (colorChoice < 0.4) {
        dustColors[i3] = 0.3; dustColors[i3 + 1] = 0.9; dustColors[i3 + 2] = 1.0; // Cyan
      } else if (colorChoice < 0.6) {
        dustColors[i3] = 1.0; dustColors[i3 + 1] = 0.5; dustColors[i3 + 2] = 0.7; // Pink
      } else if (colorChoice < 0.8) {
        dustColors[i3] = 1.0; dustColors[i3 + 1] = 0.8; dustColors[i3 + 2] = 0.2; // Gold
      } else {
        dustColors[i3] = 0.2; dustColors[i3 + 1] = 1.0; dustColors[i3 + 2] = 0.4; // Green
      }
      
      dustSizes[i] = Math.random() * 4 + 1;
      dustLifetimes[i] = Math.random() * 100;
    }

    cosmicDustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    cosmicDustGeometry.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
    cosmicDustGeometry.setAttribute('size', new THREE.BufferAttribute(dustSizes, 1));
    cosmicDustGeometry.setAttribute('velocity', new THREE.BufferAttribute(dustVelocities, 3));
    cosmicDustGeometry.setAttribute('lifetime', new THREE.BufferAttribute(dustLifetimes, 1));

    const cosmicDustMaterial = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        pixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
        cameraPosition: { value: camera.position }
      },
      vertexShader: `
        uniform float time;
        uniform float pixelRatio;
        uniform vec3 cameraPosition;
        attribute float size;
        attribute vec3 velocity;
        attribute float lifetime;
        varying vec3 vColor;
        varying float vAlpha;
        varying float vIntensity;
        
        void main() {
          vColor = color;
          
          // Advanced animated position with turbulence
          vec3 animatedPosition = position;
          animatedPosition += velocity * time * 20.0;
          
          // Add turbulence
          float turbulence = sin(time * 0.1 + length(position) * 0.01) * 10.0;
          animatedPosition.x += sin(time * 0.5 + position.y * 0.01) * turbulence;
          animatedPosition.y += cos(time * 0.3 + position.z * 0.01) * turbulence;
          animatedPosition.z += sin(time * 0.7 + position.x * 0.01) * turbulence;
          
          // Boundary wrapping with smooth transitions
          animatedPosition.x = mod(animatedPosition.x + 500.0, 1000.0) - 500.0;
          animatedPosition.y = mod(animatedPosition.y + 500.0, 1000.0) - 500.0;
          animatedPosition.z = mod(animatedPosition.z + 500.0, 1000.0) - 500.0;
          
          vec4 mvPosition = modelViewMatrix * vec4(animatedPosition, 1.0);
          
          float distanceToCamera = length(mvPosition.xyz);
          vAlpha = smoothstep(800.0, 100.0, distanceToCamera);
          
          // Pulsing effect based on lifetime
          float pulse = sin(time * 3.0 + lifetime) * 0.3 + 0.7;
          vIntensity = pulse * vAlpha;
          
          gl_PointSize = size * pixelRatio * (400.0 / -mvPosition.z) * vIntensity;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        varying float vIntensity;
        
        void main() {
          vec2 center = gl_PointCoord - vec2(0.5);
          float strength = 1.0 - length(center) * 2.0;
          strength = pow(max(strength, 0.0), 2.0);
          
          // Add sparkle effect
          float sparkle = sin(gl_PointCoord.x * 20.0) * sin(gl_PointCoord.y * 20.0);
          strength += sparkle * 0.3;
          
          vec3 finalColor = vColor * strength * vIntensity;
          float finalAlpha = strength * vAlpha * 0.9;
          
          gl_FragColor = vec4(finalColor, finalAlpha);
        }
      `,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      vertexColors: true
    });

    const cosmicDust = new THREE.Points(cosmicDustGeometry, cosmicDustMaterial);
    scene.add(cosmicDust);
    // Floating Energy Orbs with Advanced Physics
    const orbs: THREE.Mesh[] = [];
    const orbData: Array<{
      velocity: THREE.Vector3;
      rotationSpeed: THREE.Vector3;
      pulsePhase: number;
      originalScale: number;
      energyField: number;
      trajectory: THREE.Vector3[];
      currentWaypoint: number;
    }> = [];

    for (let i = 0; i < 25; i++) {
      const orbGeometry = new THREE.SphereGeometry(3 + Math.random() * 4, 64, 64);
      const orbMaterial = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color().setHSL(Math.random(), 0.9, 0.7),
        transparent: true,
        opacity: 0.9,
        roughness: 0.05,
        metalness: 0.95,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        transmission: 0.4,
        thickness: 3.0,
        ior: 1.8,
        emissive: new THREE.Color().setHSL(Math.random(), 0.7, 0.3),
        emissiveIntensity: 2.0
      });

      const orb = new THREE.Mesh(orbGeometry, orbMaterial);
      
      // Create orbital paths
      const radius = 120 + Math.random() * 180;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      
      orb.position.x = radius * Math.sin(phi) * Math.cos(theta);
      orb.position.y = radius * Math.sin(phi) * Math.sin(theta);
      orb.position.z = radius * Math.cos(phi);
      
      const scale = 0.7 + Math.random() * 1.8;
      orb.scale.setScalar(scale);
      
      orb.castShadow = true;
      orb.receiveShadow = true;
      
      scene.add(orb);
      orbs.push(orb);
      
      // Create trajectory waypoints for complex movement
      const trajectory: THREE.Vector3[] = [];
      for (let j = 0; j < 8; j++) {
        const waypointRadius = 80 + Math.random() * 200;
        const waypointTheta = (j / 8) * Math.PI * 2 + Math.random() * 0.5;
        const waypointPhi = Math.random() * Math.PI;
        
        trajectory.push(new THREE.Vector3(
          waypointRadius * Math.sin(waypointPhi) * Math.cos(waypointTheta),
          waypointRadius * Math.sin(waypointPhi) * Math.sin(waypointTheta),
          waypointRadius * Math.cos(waypointPhi)
        ));
      }
      
      orbData.push({
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 0.03,
          (Math.random() - 0.5) * 0.03,
          (Math.random() - 0.5) * 0.03
        ),
        rotationSpeed: new THREE.Vector3(
          Math.random() * 0.03,
          Math.random() * 0.03,
          Math.random() * 0.03
        ),
        pulsePhase: Math.random() * Math.PI * 2,
        originalScale: scale,
        energyField: Math.random() * 10 + 5,
        trajectory,
        currentWaypoint: 0
      });
    }

    // Professional Cinematic Lighting System
    const ambientLight = new THREE.AmbientLight(0x2c1810, 0.3);
    scene.add(ambientLight);

    // Key light with volumetric shadows
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(100, 100, 100);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 8192;
    keyLight.shadow.mapSize.height = 8192;
    keyLight.shadow.camera.near = 0.1;
    keyLight.shadow.camera.far = 1000;
    keyLight.shadow.camera.left = -300;
    keyLight.shadow.camera.right = 300;
    keyLight.shadow.camera.top = 300;
    keyLight.shadow.camera.bottom = -300;
    keyLight.shadow.bias = -0.00005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    // Dynamic colored accent lights
    const accentLights = [
      { color: 0x8b5cf6, position: new THREE.Vector3(-150, 100, 50), intensity: 3 },
      { color: 0x06b6d4, position: new THREE.Vector3(150, -100, 50), intensity: 3 },
      { color: 0xf59e0b, position: new THREE.Vector3(50, 150, -100), intensity: 2.5 },
      { color: 0xef4444, position: new THREE.Vector3(-50, -150, 100), intensity: 2.5 },
      { color: 0x10b981, position: new THREE.Vector3(100, 50, -150), intensity: 2 },
      { color: 0xf97316, position: new THREE.Vector3(-100, -50, 150), intensity: 2 }
    ];

    const lights: THREE.PointLight[] = [];
    accentLights.forEach(lightConfig => {
      const light = new THREE.PointLight(lightConfig.color, lightConfig.intensity, 400, 2);
      light.position.copy(lightConfig.position);
      light.castShadow = true;
      light.shadow.mapSize.width = 2048;
      light.shadow.mapSize.height = 2048;
      light.shadow.camera.near = 0.1;
      light.shadow.camera.far = 400;
      scene.add(light);
      lights.push(light);
    });

    // Mouse interaction system
    const mouse = new THREE.Vector2();
    const raycaster = new THREE.Raycaster();

    const onMouseMove = (event: MouseEvent) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

      // Update nebula material mouse uniform for interactive effects
      if (nebulaMaterial.uniforms) {
        nebulaMaterial.uniforms.mouse.value.set(
          event.clientX / window.innerWidth,
          1.0 - event.clientY / window.innerHeight
        );
      }

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(orbs);

      // Reset all orbs
      orbs.forEach((orb, index) => {
        if (orb.material instanceof THREE.MeshPhysicalMaterial) {
          const hue = (index * 0.1) % 1;
          orb.material.emissive.setHSL(hue, 0.7, 0.3);
          orb.material.emissiveIntensity = 2.0;
          const originalScale = orbData[index].originalScale;
          orb.scale.setScalar(originalScale);
        }
      });

      // Enhanced highlight for intersected orbs
      intersects.forEach((intersect: THREE.Intersection) => {
        if (intersect.object instanceof THREE.Mesh && 
            intersect.object.material instanceof THREE.MeshPhysicalMaterial) {
          intersect.object.material.emissive.setHSL(Math.random(), 1.0, 0.8);
          intersect.object.material.emissiveIntensity = 5.0;
          const index = orbs.indexOf(intersect.object);
          if (index !== -1) {
            const scale = orbData[index].originalScale * 2.0;
            intersect.object.scale.setScalar(scale);
          }
        }
      });
    };

    window.addEventListener('mousemove', onMouseMove);

    // Advanced animation system
    const clock = new THREE.Clock();
    
    const animate = () => {
      animationIdRef.current = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Update shader uniforms
      if (nebulaMaterial.uniforms) {
        nebulaMaterial.uniforms.time.value = elapsedTime;
        nebulaMaterial.uniforms.intensity.value = 1.0 + Math.sin(elapsedTime * 0.5) * 0.3;
      }
      if (cosmicDustMaterial.uniforms) {
        cosmicDustMaterial.uniforms.time.value = elapsedTime;
        cosmicDustMaterial.uniforms.cameraPosition.value.copy(camera.position);
      }

      // Advanced orb animation with trajectory following
      orbs.forEach((orb, index) => {
        const data = orbData[index];
        
        // Follow trajectory waypoints
        const nextWaypoint = data.trajectory[(data.currentWaypoint + 1) % data.trajectory.length];
        
        const direction = new THREE.Vector3().subVectors(nextWaypoint, orb.position);
        const distance = direction.length();
        
        if (distance < 10) {
          data.currentWaypoint = (data.currentWaypoint + 1) % data.trajectory.length;
        }
        
        direction.normalize().multiplyScalar(0.5);
        orb.position.add(direction);
        
        // Complex rotation with multiple axes
        orb.rotation.x += data.rotationSpeed.x * (1 + Math.sin(elapsedTime * 0.3) * 0.5);
        orb.rotation.y += data.rotationSpeed.y * (1 + Math.cos(elapsedTime * 0.4) * 0.5);
        orb.rotation.z += data.rotationSpeed.z * (1 + Math.sin(elapsedTime * 0.2) * 0.5);
        
        // Advanced pulsing with energy field
        const energyPulse = Math.sin(elapsedTime * 3 + data.pulsePhase) * 0.3 + 1;
        const energyField = Math.sin(elapsedTime * 2 + data.energyField) * 0.2 + 1;
        orb.scale.setScalar(data.originalScale * energyPulse * energyField);
        
        // Dynamic color cycling with energy states
        if (orb.material instanceof THREE.MeshPhysicalMaterial) {
          const hue = (elapsedTime * 0.1 + index * 0.1) % 1;
          const saturation = 0.8 + Math.sin(elapsedTime * 2 + index) * 0.2;
          const lightness = 0.6 + Math.cos(elapsedTime * 1.5 + index) * 0.2;
          
          orb.material.color.setHSL(hue, saturation, lightness);
          orb.material.emissive.setHSL(hue, saturation * 0.8, lightness * 0.5);
          orb.material.emissiveIntensity = 2.0 + Math.sin(elapsedTime * 4 + index) * 1.0;
        }
      });

      // Dynamic light animation with complex patterns
      lights.forEach((light, index) => {
        const time = elapsedTime + index * Math.PI * 0.3;
        const basePos = accentLights[index].position;
        
        // Complex orbital motion
        light.position.x = basePos.x + Math.sin(time * 0.4) * 60 + Math.cos(time * 0.7) * 30;
        light.position.y = basePos.y + Math.cos(time * 0.5) * 50 + Math.sin(time * 0.9) * 25;
        light.position.z = basePos.z + Math.sin(time * 0.3) * 40 + Math.cos(time * 0.6) * 35;
        
        // Dynamic intensity with energy waves
        const baseIntensity = accentLights[index].intensity;
        light.intensity = baseIntensity + Math.sin(time * 3) * 1.5 + Math.cos(time * 5) * 0.8;
        
        // Color temperature variation
        const tempVariation = Math.sin(time * 2) * 0.1;
        const originalColor = new THREE.Color(accentLights[index].color);
        const hsl = { h: 0, s: 0, l: 0 };
        originalColor.getHSL(hsl);
        light.color.setHSL(
          hsl.h,
          hsl.s + tempVariation,
          hsl.l + tempVariation * 0.5
        );
      });

      // Cinematic camera movement
      const cameraRadius = 150 + Math.sin(elapsedTime * 0.1) * 30;
      camera.position.x = Math.sin(elapsedTime * 0.03) * cameraRadius * 0.3;
      camera.position.y = Math.cos(elapsedTime * 0.02) * cameraRadius * 0.2;
      camera.position.z = cameraRadius + Math.sin(elapsedTime * 0.05) * 50;
      camera.lookAt(
        Math.sin(elapsedTime * 0.01) * 20,
        Math.cos(elapsedTime * 0.015) * 15,
        0
      );

      renderer.render(scene, camera);
    };

    animate();

    // Enhanced resize handling
    const handleResize = () => {
      if (!camera || !renderer) return;
      
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      
      if (nebulaMaterial.uniforms) {
        nebulaMaterial.uniforms.resolution.value.set(window.innerWidth, window.innerHeight);
      }
    };

    window.addEventListener('resize', handleResize);

    // Comprehensive cleanup
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', handleResize);
      
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      
      // Dispose of all resources
      scene.traverse((object: THREE.Object3D) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          if (object.material instanceof THREE.Material) {
            object.material.dispose();
          }
        }
      });
      
      nebulaGeometry.dispose();
      nebulaMaterial.dispose();
      cosmicDustGeometry.dispose();
      cosmicDustMaterial.dispose();
      
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={mountRef} 
      className={`fixed inset-0 pointer-events-none z-0 ${className}`}
      style={{ 
        background: 'radial-gradient(ellipse at center, rgba(20, 0, 40, 0.4) 0%, rgba(0, 0, 0, 0.95) 70%)'
      }}
    />
  );
};

export default ThreeBackground;
