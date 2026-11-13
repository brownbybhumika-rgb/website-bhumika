import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Sliders, 
  ArrowDown, 
  Maximize2,
  RotateCw,
  Compass,
  Sparkles
} from 'lucide-react';

export default function Hero3DVideo({ onBookClick, onExplorePlan }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);

  // States
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(9.96);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeAngle, setActiveAngle] = useState('perspective'); // 'perspective' | 'front' | 'angled'
  const [cameraState, setCameraState] = useState({ x: 0, y: 0 });

  // Three.js and animation references
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const screenMeshRef = useRef(null);
  const mouseRef = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });
  const animFrameRef = useRef(null);

  // Initialize Three.js 3D Video Screen
  useEffect(() => {
    if (!canvasRef.current || !videoRef.current) return;

    const canvas = canvasRef.current;
    const video = videoRef.current;

    // Start video playback safely
    video.play().then(() => {
      setIsPlaying(true);
    }).catch(() => {
      setIsPlaying(false);
    });

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x070709);
    scene.fog = new THREE.Fog(0x070709, 15, 35);

    const camera = new THREE.PerspectiveCamera(
      42,
      canvas.clientWidth / canvas.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.5, 13);
    cameraRef.current = camera;

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    rendererRef.current = renderer;

    // 3. 3D Curved Video Screen Mesh
    // Subdivided curved plane (16:9 ratio -> 12 wide x 6.75 high)
    const width = 12.4;
    const height = 7.0;
    const geometry = new THREE.PlaneGeometry(width, height, 48, 24);
    
    // Add subtle architectural cylindrical curve
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      // Gentle concave curve on Z axis
      const curveDepth = 0.65;
      const zOffset = -Math.pow(x / (width / 2), 2) * curveDepth;
      pos.setZ(i, zOffset);
    }
    geometry.computeVertexNormals();

    // Video Texture
    const videoTexture = new THREE.VideoTexture(video);
    videoTexture.colorSpace = THREE.SRGBColorSpace;
    videoTexture.minFilter = THREE.LinearFilter;
    videoTexture.magFilter = THREE.LinearFilter;

    // Front Screen Material
    const screenMaterial = new THREE.MeshBasicMaterial({
      map: videoTexture,
      side: THREE.FrontSide
    });

    const screenMesh = new THREE.Mesh(geometry, screenMaterial);
    screenMesh.position.set(0, 0.6, 0);
    scene.add(screenMesh);
    screenMeshRef.current = screenMesh;

    // 4. Sleek 3D Bezel / Backplate Frame
    const frameGeo = new THREE.PlaneGeometry(width + 0.35, height + 0.35, 48, 24);
    const framePos = frameGeo.attributes.position;
    for (let i = 0; i < framePos.count; i++) {
      const x = framePos.getX(i);
      const zOffset = -Math.pow(x / (width / 2), 2) * 0.65 - 0.04;
      framePos.setZ(i, zOffset);
    }
    frameGeo.computeVertexNormals();

    const frameMaterial = new THREE.MeshStandardMaterial({
      color: 0x141418,
      metalness: 0.85,
      roughness: 0.25
    });
    const frameMesh = new THREE.Mesh(frameGeo, frameMaterial);
    frameMesh.position.set(0, 0.6, -0.01);
    scene.add(frameMesh);

    // 5. 3D Architectural Reflective Studio Floor
    const floorGeo = new THREE.PlaneGeometry(60, 60);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x09090c,
      roughness: 0.28,
      metalness: 0.45
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -3.8;
    scene.add(floorMesh);

    // 6. Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    // Soft overhead gallery spot
    const overheadSpot = new THREE.SpotLight(0xfff5ea, 1.8);
    overheadSpot.position.set(0, 10, 8);
    overheadSpot.angle = Math.PI / 4;
    overheadSpot.penumbra = 0.8;
    scene.add(overheadSpot);

    // Subtle edge rim light
    const rimLight = new THREE.PointLight(0xd4af37, 1.0, 25);
    rimLight.position.set(7, 4, 3);
    scene.add(rimLight);

    // 7. Render Loop with Silky Mouse Parallax & Dynamic Camera
    let clock = new THREE.Clock();

    const render = () => {
      animFrameRef.current = requestAnimationFrame(render);

      // Smooth mouse lerping
      const mouse = mouseRef.current;
      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      // 3D Screen subtle tilt based on mouse
      if (screenMeshRef.current) {
        screenMeshRef.current.rotation.y = mouse.x * 0.18;
        screenMeshRef.current.rotation.x = -mouse.y * 0.12;

        frameMesh.rotation.y = screenMeshRef.current.rotation.y;
        frameMesh.rotation.x = screenMeshRef.current.rotation.x;
      }

      renderer.render(scene, camera);
    };

    render();

    // Resize Handler
    const handleResize = () => {
      if (!canvas) return;
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      screenMaterial.dispose();
      frameGeo.dispose();
      frameMaterial.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      renderer.dispose();
    };
  }, []);

  // Scroll Synchronization for 3D Camera Transition
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current || !cameraRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const totalHeight = containerRef.current.offsetHeight - window.innerHeight;
      const progress = Math.min(Math.max(-rect.top / totalHeight, 0), 1);
      setScrollProgress(progress);

      const camera = cameraRef.current;

      // Camera 3D movement according to scroll:
      // Phase 1 (0 to 0.4): Cinematic perspective angle (tilted Y, viewing depth of 3D curved screen)
      // Phase 2 (0.4 to 0.7): Zoom in front and center
      // Phase 3 (0.7 to 1.0): Pan left to frame editorial salon plan
      if (progress < 0.4) {
        const p = progress / 0.4;
        camera.position.x = 2.2 * (1 - p);
        camera.position.y = 0.8 * (1 - p) + 0.3 * p;
        camera.position.z = 13.5 - p * 1.5;
        camera.lookAt(0, 0.4, 0);
      } else if (progress < 0.75) {
        const p = (progress - 0.4) / 0.35;
        camera.position.x = 0;
        camera.position.y = 0.3;
        camera.position.z = 12.0 - p * 0.8;
        camera.lookAt(0, 0.4, 0);
      } else {
        const p = (progress - 0.75) / 0.25;
        camera.position.x = -p * 2.8;
        camera.position.y = 0.3 + p * 0.2;
        camera.position.z = 11.2 + p * 1.0;
        camera.lookAt(0, 0.4, 0);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Mouse move handler for 3D tilt
  const handleMouseMove = (e) => {
    const { innerWidth, innerHeight } = window;
    mouseRef.current.targetX = (e.clientX / innerWidth) * 2 - 1;
    mouseRef.current.targetY = (e.clientY / innerHeight) * 2 - 1;
  };

  // Video Controls
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleSeek = (e) => {
    const target = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = target;
      setCurrentTime(target);
    }
  };

  // Quick preset camera angles
  const setCameraAngle = (angle) => {
    if (!cameraRef.current) return;
    setActiveAngle(angle);
    const camera = cameraRef.current;

    if (angle === 'perspective') {
      camera.position.set(2.5, 0.8, 12.8);
      camera.lookAt(0, 0.4, 0);
    } else if (angle === 'front') {
      camera.position.set(0, 0.4, 11.5);
      camera.lookAt(0, 0.4, 0);
    } else if (angle === 'angled') {
      camera.position.set(-3.2, 0.5, 12.2);
      camera.lookAt(0, 0.4, 0);
    }
  };

  return (
    <section 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-[260vh] bg-noir-950 text-white"
      id="hero-3d"
    >
      {/* Hidden Video Source feeding Three.js VideoTexture */}
      <video
        ref={videoRef}
        src="/videos/hero-transformation.mp4"
        crossOrigin="anonymous"
        loop
        muted={isMuted}
        playsInline
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={() => setDuration(videoRef.current?.duration || 9.96)}
        className="hidden"
      />

      {/* Sticky 3D WebGL Canvas Viewport */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between">
        
        {/* Three.js Canvas */}
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" 
        />

        {/* Minimalist Editorial HUD - Top Bar */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pt-24 sm:pt-28 flex items-center justify-between pointer-events-none">
          <div className="space-y-1">
            <span className="inline-block font-mono text-[10px] tracking-[0.3em] uppercase text-white/50">
              3D Video Installation • Studio Case #01
            </span>
            <h1 className="text-2xl sm:text-4xl md:text-5xl font-display font-light tracking-tight text-white">
              HAUTE COUTURE <span className="italic font-serif text-white/70">METAMORPHOSIS</span>
            </h1>
            <p className="text-xs sm:text-sm text-white/60 font-sans tracking-wide max-w-md">
              Unisex Hair Architecture, French Precision Balancing & Bespoke Bridal Artistry.
            </p>
          </div>

          {/* 3D Camera Angle Presets */}
          <div className="hidden md:flex items-center space-x-1.5 p-1 rounded-full bg-white/[0.04] backdrop-blur-md border border-white/10 pointer-events-auto">
            <button
              onClick={() => setCameraAngle('perspective')}
              className={`px-3 py-1 rounded-full text-[11px] font-mono transition ${
                activeAngle === 'perspective' 
                  ? 'bg-white text-black font-semibold shadow-sm' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Perspective 3D
            </button>
            <button
              onClick={() => setCameraAngle('front')}
              className={`px-3 py-1 rounded-full text-[11px] font-mono transition ${
                activeAngle === 'front' 
                  ? 'bg-white text-black font-semibold shadow-sm' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Cinematic Front
            </button>
            <button
              onClick={() => setCameraAngle('angled')}
              className={`px-3 py-1 rounded-full text-[11px] font-mono transition ${
                activeAngle === 'angled' 
                  ? 'bg-white text-black font-semibold shadow-sm' 
                  : 'text-white/60 hover:text-white'
              }`}
            >
              Architectural
            </button>
          </div>
        </div>

        {/* Bottom Minimal HUD Controls */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Video Scrub & Playback Controller */}
          <div className="w-full sm:w-auto flex items-center space-x-4 px-4 py-2.5 rounded-full bg-white/[0.04] backdrop-blur-xl border border-white/10 text-xs">
            <button
              onClick={togglePlay}
              className="w-7 h-7 rounded-full bg-white text-black flex items-center justify-center hover:bg-white/90 transition"
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5 fill-black" /> : <Play className="w-3.5 h-3.5 ml-0.5 fill-black" />}
            </button>

            <button
              onClick={toggleMute}
              className="text-white/60 hover:text-white transition"
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <span className="font-mono text-[11px] text-white/50 w-10 text-right">
              {currentTime.toFixed(1)}s
            </span>

            {/* Scrubber Range */}
            <input
              type="range"
              min="0"
              max={duration || 10}
              step="0.05"
              value={currentTime}
              onChange={handleSeek}
              className="w-24 sm:w-36 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
            />

            <span className="font-mono text-[11px] text-white/50 w-10">
              {(duration || 9.9).toFixed(1)}s
            </span>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center space-x-3">
            <a
              href="#salon-plan"
              className="px-5 py-2.5 rounded-full border border-white/20 hover:border-white text-white/90 hover:text-white font-mono text-xs uppercase tracking-wider transition"
            >
              Explore Salon Plan
            </a>

            <button
              onClick={onBookClick}
              className="px-6 py-2.5 rounded-full bg-white text-black font-semibold text-xs uppercase tracking-wider hover:bg-white/90 transition shadow-lg"
            >
              Book Appointment
            </button>
          </div>

          {/* Scroll Degree Indicator */}
          <div className="hidden lg:flex items-center space-x-2 text-white/40 font-mono text-[11px]">
            <span>SCROLL FOR ARCHITECTURE</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce text-white/60" />
          </div>

        </div>

      </div>
    </section>
  );
}
