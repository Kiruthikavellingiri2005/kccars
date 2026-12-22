import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  Camera,
  Lightbulb,
  LightbulbOff,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  MoveHorizontal,
} from 'lucide-react';
import {
  PAINT_SWATCHES,
  buildCarModel,
  buildStudioEnvironment,
  buildTurntableStage,
  inferInitialPaintHex,
} from './car3dBuilder';

const CAMERA_PRESETS = [
  { id: 'hero', label: '3/4 View', pos: [4.6, 2.05, 4.9], target: [0, 0.65, 0] },
  { id: 'front', label: 'Front', pos: [0, 1.35, 6.2], target: [0, 0.65, 0] },
  { id: 'side', label: 'Side', pos: [6.4, 1.45, 0], target: [0, 0.65, 0] },
  { id: 'rear', label: 'Rear', pos: [0, 1.45, -6.2], target: [0, 0.65, 0] },
  { id: 'top', label: 'Top', pos: [0.01, 7.6, 1.8], target: [0, 0.5, 0] },
];

export default function Car360Viewer({ car }) {
  const containerRef = useRef(null);
  const canvasWrapRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);
  const carRigRef = useRef(null);
  const targetAnimRef = useRef(null);

  const [autoRotate, setAutoRotate] = useState(true);
  const [lightsOn, setLightsOn] = useState(true);
  const [angleDeg, setAngleDeg] = useState(42);
  const [activePreset, setActivePreset] = useState('hero');
  const [selectedPaint, setSelectedPaint] = useState(() => inferInitialPaintHex(car.colour));
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [hintVisible, setHintVisible] = useState(true);

  const isBmw = String(car.brand || '').toLowerCase().includes('bmw');
  const isSuv = String(car.bodyType || '').toLowerCase().includes('suv');

  useEffect(() => {
    setSelectedPaint(inferInitialPaintHex(car.colour));
  }, [car.id, car.colour]);

  useEffect(() => {
    const mount = canvasWrapRef.current;
    if (!mount) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return undefined;
    }

    const width = mount.clientWidth || 640;
    const height = mount.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.cursor = 'grab';

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#07070b');
    scene.fog = new THREE.Fog('#07070b', 10, 24);
    scene.environment = buildStudioEnvironment(renderer);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(4.6, 2.05, 4.9);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.065;
    controls.enablePan = false;
    controls.minDistance = 3.2;
    controls.maxDistance = 10.5;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minPolarAngle = 0.16;
    controls.target.set(0, 0.65, 0);
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.15;
    controlsRef.current = controls;

    // Studio Lighting Rig
    const hemi = new THREE.HemisphereLight('#d6dcef', '#1b090c', 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
    keyLight.position.set(5, 8, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    scene.add(keyLight);

    const crimsonRim = new THREE.DirectionalLight('#ff2e43', 1.9);
    crimsonRim.position.set(-6, 3.2, -5);
    scene.add(crimsonRim);

    const fillLight = new THREE.DirectionalLight('#c4d4ff', 0.95);
    fillLight.position.set(-5, 2.5, 4);
    scene.add(fillLight);

    // Stage + Vehicle
    const stage = buildTurntableStage();
    scene.add(stage);

    const rig = buildCarModel({ isBmw, isSuv, paintHex: inferInitialPaintHex(car.colour) });
    carRigRef.current = rig;
    scene.add(rig.carGroup);

    const onStartDrag = () => {
      setHintVisible(false);
      targetAnimRef.current = null;
      renderer.domElement.style.cursor = 'grabbing';
    };
    const onEndDrag = () => {
      renderer.domElement.style.cursor = 'grab';
    };
    controls.addEventListener('start', onStartDrag);
    controls.addEventListener('end', onEndDrag);

    const handleResize = () => {
      if (!mount) return;
      const w = mount.clientWidth || 640;
      const h = mount.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mount);

    let rafId = 0;
    let lastDeg = -1;
    const animate = () => {
      rafId = requestAnimationFrame(animate);

      if (targetAnimRef.current) {
        camera.position.lerp(targetAnimRef.current.pos, 0.085);
        controls.target.lerp(targetAnimRef.current.target, 0.085);
        if (camera.position.distanceTo(targetAnimRef.current.pos) < 0.04) {
          targetAnimRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      const rawDeg = Math.round(
        ((Math.atan2(camera.position.x, camera.position.z) * 180) / Math.PI + 360) % 360
      );
      if (rawDeg !== lastDeg) {
        lastDeg = rawDeg;
        setAngleDeg(rawDeg);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onStartDrag);
      controls.removeEventListener('end', onEndDrag);
      controls.dispose();
      renderer.dispose();
      if (scene.environment) scene.environment.dispose();
    };
  }, [car.id, car.colour, isBmw, isSuv]);

  // Sync Auto-Rotate toggle
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Sync live paint color swatch
  useEffect(() => {
    if (carRigRef.current?.paintMat) {
      carRigRef.current.paintMat.color.set(selectedPaint);
    }
  }, [selectedPaint]);

  // Sync headlights / taillights toggle
  useEffect(() => {
    const rig = carRigRef.current;
    if (!rig) return;
    rig.headlightMat.emissiveIntensity = lightsOn ? 3.4 : 0.05;
    rig.drlMat.emissiveIntensity = lightsOn ? 3.8 : 0.05;
    rig.taillightMat.emissiveIntensity = lightsOn ? 3.6 : 0.12;
    rig.lights.forEach((l) => {
      l.intensity = lightsOn ? 8 : 0;
    });
  }, [lightsOn]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const applyPreset = (preset) => {
    setActivePreset(preset.id);
    setHintVisible(false);
    targetAnimRef.current = {
      pos: new THREE.Vector3(...preset.pos),
      target: new THREE.Vector3(...preset.target),
    };
  };

  const handleToggleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  if (webglError) {
    return (
      <div className="detail-image-frame" style={{ padding: '2rem', textAlign: 'center' }}>
        <img src={car.image} alt={car.name} style={{ borderRadius: 12, marginBottom: '1rem' }} />
        <p className="text-muted" style={{ margin: 0 }}>
          3D WebGL view is unavailable on this browser. Showing high-resolution studio photo.
        </p>
      </div>
    );
  }

  return (
    <div className={`viewer-360-shell ${isFullscreen ? 'is-fullscreen' : ''}`} ref={containerRef}>
      {/* Top Status Overlay */}
      <div className="viewer-360-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', flexWrap: 'wrap' }}>
          <span className="badge badge-red">
            <span className="pulse-dot" /> 360° 3D {isBmw ? 'BMW M-Sport' : isSuv ? 'SUV' : 'Sedan'} Studio
          </span>
          <span className="badge mono">{angleDeg}°</span>
        </div>

        <div className="viewer-360-actions">
          <button
            type="button"
            className={`viewer-icon-btn ${autoRotate ? 'active' : ''}`}
            onClick={() => setAutoRotate((v) => !v)}
            title={autoRotate ? 'Pause Auto-Rotate' : 'Start Auto-Rotate'}
            aria-label="Toggle auto rotate"
          >
            {autoRotate ? <Pause size={15} /> : <Play size={15} />}
          </button>
          <button
            type="button"
            className={`viewer-icon-btn ${lightsOn ? 'active' : ''}`}
            onClick={() => setLightsOn((v) => !v)}
            title="Toggle Headlights"
            aria-label="Toggle headlights"
          >
            {lightsOn ? <Lightbulb size={15} /> : <LightbulbOff size={15} />}
          </button>
          <button
            type="button"
            className="viewer-icon-btn"
            onClick={() => applyPreset(CAMERA_PRESETS[0])}
            title="Reset 360 View"
            aria-label="Reset camera view"
          >
            <RotateCcw size={15} />
          </button>
          <button
            type="button"
            className="viewer-icon-btn"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen 360 View'}
            aria-label="Toggle fullscreen"
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>
      </div>

      {/* Three.js Canvas Mount */}
      <div className="viewer-360-canvas" ref={canvasWrapRef} />

      {/* Drag Hint Pill */}
      {hintVisible && (
        <div className="viewer-360-hint">
          <MoveHorizontal size={15} className="accent-red" />
          <span>Drag or swipe to spin 360° · Pinch / scroll to zoom</span>
        </div>
      )}

      {/* Bottom Controls Bar */}
      <div className="viewer-360-bottombar">
        <div className="viewer-presets">
          <Camera size={14} className="accent-red" style={{ flexShrink: 0 }} />
          {CAMERA_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`viewer-preset-btn ${activePreset === p.id ? 'active' : ''}`}
              onClick={() => applyPreset(p)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="viewer-swatches" aria-label="Exterior paint finish">
          {PAINT_SWATCHES.map((sw) => (
            <button
              key={sw.hex}
              type="button"
              className={`paint-swatch ${selectedPaint === sw.hex ? 'active' : ''}`}
              style={{ backgroundColor: sw.hex }}
              title={sw.name}
              aria-label={`Paint colour ${sw.name}`}
              onClick={() => setSelectedPaint(sw.hex)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
