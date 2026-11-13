import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Compass, 
  Sparkles, 
  Layers, 
  ArrowDown, 
  ChevronRight,
  Maximize2,
  Sliders
} from 'lucide-react';
import { SALON_DATA } from '../data/salonData';

export default function Hero3DExperience({ onBookClick, onAcademyClick }) {
  const containerRef = useRef(null);
  const stickyRef = useRef(null);
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const cardRef = useRef(null);

  // States
  const [scrollProgress, setScrollProgress] = useState(0);
  const [videoDuration, setVideoDuration] = useState(9.96);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [scrubMode, setScrubMode] = useState(true); // true = scroll controls video time, false = auto loop
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [activePhase, setActivePhase] = useState(0);

  // Target current time for lerping scrub
  const targetTimeRef = useRef(0);
  const animFrameRef = useRef(null);

  // Three.js Scene Setup
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      60,
      canvas.clientWidth / canvas.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 18;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // 1. Golden Luxury Stardust Particles
    const particleCount = 1400;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);

    const goldPalette = [
      new THREE.Color('#FAF4E8'), // Soft champagne
      new THREE.Color('#F5E6C9'), // Light gold
      new THREE.Color('#DEBA6F'), // Bright gold
      new THREE.Color('#C89B3C'), // Deep rich gold
      new THREE.Color('#E29578'), // Rose gold accent
    ];

    for (let i = 0; i < particleCount; i++) {
      // Cylindrical / spherical cloud around center
      const radius = 8 + Math.random() * 24;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;

      positions[i * 3] = radius * Math.sin(theta) * Math.cos(phi);
      positions[i * 3 + 1] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 2] = radius * Math.cos(theta) * Math.cos(phi);

      const color = goldPalette[Math.floor(Math.random() * goldPalette.length)];
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;

      scales[i] = Math.random() * 0.8 + 0.3;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Particle Shader / Material with soft glow
    const particleMaterial = new THREE.PointsMaterial({
      size: 0.18,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending
    });

    const particles = new THREE.Points(geometry, particleMaterial);
    scene.add(particles);

    // 2. 3D Floating Luxury Torus Knot (Atmospheric ring of beauty)
    const torusGeo = new THREE.TorusGeometry(8.5, 0.08, 16, 100);
    const torusMat = new THREE.MeshBasicMaterial({
      color: 0xC89B3C,
      transparent: true,
      opacity: 0.25,
      wireframe: true
    });
    const ring1 = new THREE.Mesh(torusGeo, torusMat);
    ring1.rotation.x = Math.PI / 3;
    scene.add(ring1);

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(12, 0.05, 16, 120),
      new THREE.MeshBasicMaterial({
        color: 0xDEBA6F,
        transparent: true,
        opacity: 0.18,
        wireframe: true
      })
    );
    ring2.rotation.y = Math.PI / 4;
    scene.add(ring2);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xDEBA6F, 2, 50);
    pointLight.position.set(5, 5, 10);
    scene.add(pointLight);

    // Animation Loop
    let clock = new THREE.Clock();
    let reqId;

    const animate = () => {
      reqId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Subtle rotation
      particles.rotation.y = elapsedTime * 0.04;
      particles.rotation.x = Math.sin(elapsedTime * 0.02) * 0.1;

      ring1.rotation.z = elapsedTime * 0.06;
      ring1.rotation.y = Math.sin(elapsedTime * 0.05) * 0.2 + (Math.PI / 3);

      ring2.rotation.z = -elapsedTime * 0.04;

      // React to mouse movement
      camera.position.x += (mousePos.x * 3 - camera.position.x) * 0.05;
      camera.position.y += (-mousePos.y * 3 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!canvas) return;
      camera.aspect = canvas.clientWidth / canvas.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(reqId);
      window.removeEventListener('resize', handleResize);
      geometry.dispose();
      particleMaterial.dispose();
      torusGeo.dispose();
      torusMat.dispose();
      renderer.dispose();
    };
  }, [mousePos]);

  // Video duration listener
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setVideoDuration(videoRef.current.duration || 9.96);
    }
  };

  // Scroll Sync & Video Scrubbing
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      const rect = containerRef.current.getBoundingClientRect();
      const totalHeight = containerRef.current.offsetHeight - window.innerHeight;
      const progress = Math.min(Math.max(-rect.top / totalHeight, 0), 1);

      setScrollProgress(progress);

      // Determine phase
      if (progress < 0.25) setActivePhase(0);
      else if (progress < 0.55) setActivePhase(1);
      else if (progress < 0.85) setActivePhase(2);
      else setActivePhase(3);

      // In scrub mode, set target video time based on scroll progress
      if (scrubMode && videoRef.current && videoDuration > 0) {
        targetTimeRef.current = progress * videoDuration;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [scrubMode, videoDuration]);

  // Smooth video time lerper for silky scroll scrubbing
  useEffect(() => {
    if (!scrubMode) return;

    let isRunning = true;
    const lerpVideo = () => {
      if (!isRunning) return;

      if (videoRef.current && !videoRef.current.seeking) {
        const cur = videoRef.current.currentTime;
        const target = targetTimeRef.current;
        const diff = target - cur;

        // Smooth spring towards target
        if (Math.abs(diff) > 0.03) {
          videoRef.current.currentTime = cur + diff * 0.15;
          setCurrentTime(videoRef.current.currentTime);
        }
      }

      animFrameRef.current = requestAnimationFrame(lerpVideo);
    };

    animFrameRef.current = requestAnimationFrame(lerpVideo);

    return () => {
      isRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [scrubMode]);

  // Handle Video Time Update during auto-play
  const handleTimeUpdate = () => {
    if (!scrubMode && videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  // Toggle Video Play/Pause (switches to auto mode)
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      setScrubMode(false);
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  // Toggle Mute
  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  // Switch between Scrub on Scroll & Auto-Play Loop
  const toggleScrubMode = () => {
    if (scrubMode) {
      // Switch to auto play
      setScrubMode(false);
      if (videoRef.current) {
        videoRef.current.play();
        setIsPlaying(true);
      }
    } else {
      // Switch to scrub mode
      setScrubMode(true);
      if (videoRef.current) {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  // Jump to specific milestone in transformation video
  const jumpToMilestone = (time) => {
    targetTimeRef.current = time;
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  // Mouse 3D Tilt calculation
  const handleMouseMove = (e) => {
    const { innerWidth, innerHeight } = window;
    const x = (e.clientX / innerWidth) * 2 - 1;
    const y = (e.clientY / innerHeight) * 2 - 1;
    setMousePos({ x, y });
    setTilt({
      rx: -y * 8, // slight 3D rotation on X
      ry: x * 10  // slight 3D rotation on Y
    });
  };

  // Dynamic transforms based on scroll
  // The video container starts slightly rotated, scales up smoothly, and centers
  const dynamicScale = 0.94 + Math.sin(scrollProgress * Math.PI) * 0.08;
  const dynamicRotateY = tilt.ry * (1 - scrollProgress * 0.4);
  const dynamicRotateX = tilt.rx * (1 - scrollProgress * 0.4);

  return (
    <section 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-[300vh] bg-noir-950 text-champagne-100 selection:bg-gold-500/20"
      id="hero-experience"
    >
      {/* Pinned 3D Stage */}
      <div 
        ref={stickyRef} 
        className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between items-center"
      >
        {/* Three.js 3D WebGL Background Canvas */}
        <canvas 
          ref={canvasRef} 
          className="absolute inset-0 w-full h-full pointer-events-none z-0" 
        />

        {/* Ambient Radial Glows */}
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-gold-500/10 rounded-full blur-[140px] pointer-events-none z-0 animate-gold-pulse" />
        <div className="absolute -bottom-32 right-10 w-[500px] h-[400px] bg-roseGold-400/10 rounded-full blur-[130px] pointer-events-none z-0" />

        {/* Top Header / Branding HUD */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-6 pt-6 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-gold-500/40 bg-gold-500/10 text-gold-400 text-xs font-mono">
              3D
            </span>
            <div>
              <p className="text-[10px] tracking-[0.3em] uppercase text-gold-400/80 font-mono">
                Interactive Scroll Cinema
              </p>
              <h2 className="text-sm font-semibold tracking-wider uppercase text-champagne-200">
                Hair Architecture & Bridal Couture
              </h2>
            </div>
          </div>

          {/* Mode Switch Pills */}
          <div className="hidden sm:flex items-center space-x-2 bg-noir-900/80 border border-gold-500/20 backdrop-blur-md px-3 py-1.5 rounded-full text-xs">
            <button
              onClick={toggleScrubMode}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-full transition-all ${
                scrubMode 
                  ? 'bg-gradient-to-r from-gold-500 to-gold-600 text-noir-950 font-semibold shadow-md' 
                  : 'text-champagne-200 hover:text-white'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Scroll Scrub Mode</span>
            </button>
            <button
              onClick={() => {
                if (scrubMode) toggleScrubMode();
                else togglePlay();
              }}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded-full transition-all ${
                !scrubMode 
                  ? 'bg-gradient-to-r from-gold-500 to-gold-600 text-noir-950 font-semibold shadow-md' 
                  : 'text-champagne-200 hover:text-white'
              }`}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>Auto Cinema</span>
            </button>
          </div>

          {/* Quick Book CTA */}
          <button
            onClick={onBookClick}
            className="group relative px-4 py-2 overflow-hidden rounded-full border border-gold-400/50 bg-gold-500/10 hover:bg-gold-500 text-gold-300 hover:text-noir-950 transition-all text-xs tracking-wider uppercase font-semibold flex items-center space-x-2 shadow-lg shadow-gold-500/10"
          >
            <Sparkles className="w-3.5 h-3.5 text-gold-400 group-hover:text-noir-950 transition-colors" />
            <span>Reserve Chair</span>
          </button>
        </div>

        {/* Center 3D Video Experience Stage */}
        <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 my-auto flex flex-col items-center">
          
          {/* Dynamic 3D Floating Overlays / Storyline milestones */}
          <div className="w-full flex justify-between items-center mb-3 text-xs">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-[11px] font-mono tracking-widest text-gold-400 uppercase">
                {activePhase === 0 && "PHASE I • Studio Consultation & Texture Analysis"}
                {activePhase === 1 && "PHASE II • Precision French Layering & Cut"}
                {activePhase === 2 && "PHASE III • Color Chemistry & Gloss Infusion"}
                {activePhase === 3 && "PHASE IV • Haute Couture Transformation Complete"}
              </span>
            </div>

            {/* Timeline milestone quick clicks */}
            <div className="hidden md:flex items-center space-x-2 font-mono text-[10px]">
              <button 
                onClick={() => jumpToMilestone(0.5)}
                className={`px-2 py-0.5 rounded transition ${currentTime < 3.5 ? 'bg-gold-500/30 text-gold-300' : 'text-slate-400 hover:text-white'}`}
              >
                01. Before
              </button>
              <span className="text-gold-500/40">/</span>
              <button 
                onClick={() => jumpToMilestone(4.8)}
                className={`px-2 py-0.5 rounded transition ${currentTime >= 3.5 && currentTime < 7.5 ? 'bg-gold-500/30 text-gold-300' : 'text-slate-400 hover:text-white'}`}
              >
                02. Architecture
              </button>
              <span className="text-gold-500/40">/</span>
              <button 
                onClick={() => jumpToMilestone(8.8)}
                className={`px-2 py-0.5 rounded transition ${currentTime >= 7.5 ? 'bg-gold-500/30 text-gold-300' : 'text-slate-400 hover:text-white'}`}
              >
                03. The Reveal
              </button>
            </div>
          </div>

          {/* 3D Perspective Card Container */}
          <div 
            ref={cardRef}
            style={{
              transform: `perspective(1200px) rotateX(${dynamicRotateX}deg) rotateY(${dynamicRotateY}deg) scale(${dynamicScale})`,
              transition: 'transform 0.15s ease-out',
            }}
            className="relative w-full max-w-5xl rounded-2xl p-[1px] bg-gradient-to-b from-gold-400/50 via-gold-500/10 to-transparent shadow-[0_25px_70px_rgba(0,0,0,0.85)] group"
          >
            {/* Inner Glass Frame */}
            <div className="relative rounded-2xl overflow-hidden bg-noir-900/90 backdrop-blur-xl border border-gold-500/20">
              
              {/* Actual Video Element */}
              <div className="relative aspect-video w-full bg-black flex items-center justify-center overflow-hidden">
                <video
                  ref={videoRef}
                  src="/videos/hero-transformation.mp4"
                  poster="/images/hero-poster.jpg"
                  playsInline
                  muted={isMuted}
                  loop
                  onLoadedMetadata={handleLoadedMetadata}
                  onTimeUpdate={handleTimeUpdate}
                  className="w-full h-full object-cover select-none pointer-events-none"
                />

                {/* Subtle Cinematic Vignette & Grain */}
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-noir-950/80 via-transparent to-noir-950/40" />
                <div className="absolute inset-0 pointer-events-none border border-gold-500/10 rounded-2xl" />

                {/* Floating 3D Title Overlay in Video */}
                <div className="absolute bottom-6 left-6 right-6 flex flex-col md:flex-row md:items-end justify-between gap-4 pointer-events-none z-10">
                  <div className="space-y-1">
                    <span className="inline-block px-2.5 py-0.5 text-[10px] uppercase font-mono tracking-widest text-gold-300 bg-noir-950/70 backdrop-blur-md rounded border border-gold-500/30">
                      Studio Case #408 • Couture Haircraft
                    </span>
                    <h1 className="text-2xl sm:text-4xl md:text-5xl font-display font-bold text-white tracking-wide leading-tight">
                      BHŪMIKA <span className="gold-text-gradient italic font-serif">Atelier</span>
                    </h1>
                    <p className="text-xs sm:text-sm text-champagne-200/90 max-w-md line-clamp-2 drop-shadow-md">
                      Watch the complete hair metamorphosis — sculpted layer by layer with precision European shears and 24K gold gloss infusion.
                    </p>
                  </div>

                  {/* Floating Metric Badges */}
                  <div className="flex items-center space-x-3 pointer-events-auto">
                    <div className="glass-panel px-3.5 py-2 rounded-xl text-center border-gold-500/30">
                      <p className="text-xs font-mono text-gold-400 font-bold">14+ YRS</p>
                      <p className="text-[9px] uppercase tracking-wider text-slate-300">Mastery</p>
                    </div>
                    <div className="glass-panel px-3.5 py-2 rounded-xl text-center border-gold-500/30">
                      <p className="text-xs font-mono text-gold-400 font-bold">4.9 ★</p>
                      <p className="text-[9px] uppercase tracking-wider text-slate-300">1,400+ Brides</p>
                    </div>
                  </div>
                </div>

                {/* Floating Play Overlay if paused & not scrubbing */}
                {!isPlaying && !scrubMode && (
                  <button
                    onClick={togglePlay}
                    className="absolute inset-0 m-auto w-20 h-20 rounded-full bg-gold-500/30 hover:bg-gold-500/50 border border-gold-300/60 backdrop-blur-md flex items-center justify-center text-white transition-all transform hover:scale-110 shadow-2xl z-20 pointer-events-auto"
                  >
                    <Play className="w-8 h-8 ml-1 fill-white" />
                  </button>
                )}
              </div>

              {/* Video Scrubber & HUD Controls */}
              <div className="px-6 py-3 bg-noir-950/90 border-t border-gold-500/20 flex flex-col gap-2">
                
                {/* Scrub Progress Bar */}
                <div className="flex items-center space-x-3">
                  <span className="text-[10px] font-mono text-gold-400 w-10 text-right">
                    {currentTime.toFixed(1)}s
                  </span>
                  
                  <div className="relative flex-1 h-2 bg-noir-800 rounded-full overflow-hidden cursor-pointer group/bar">
                    <div 
                      className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-gold-500 via-gold-400 to-roseGold-400 rounded-full transition-all"
                      style={{ width: `${(currentTime / (videoDuration || 1)) * 100}%` }}
                    />
                  </div>

                  <span className="text-[10px] font-mono text-slate-400 w-10">
                    {(videoDuration || 9.9).toFixed(1)}s
                  </span>
                </div>

                {/* Controller Action Bar */}
                <div className="flex items-center justify-between text-xs pt-1">
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={togglePlay}
                      className="flex items-center space-x-1.5 text-champagne-200 hover:text-gold-400 transition"
                      title={isPlaying ? "Pause Video" : "Play Video"}
                    >
                      {isPlaying ? <Pause className="w-4 h-4 text-gold-400" /> : <Play className="w-4 h-4 text-gold-400" />}
                      <span className="text-[11px] font-mono">{isPlaying ? "Pause" : "Play"}</span>
                    </button>

                    <button
                      onClick={toggleMute}
                      className="flex items-center space-x-1.5 text-champagne-200 hover:text-gold-400 transition"
                      title={isMuted ? "Unmute Audio" : "Mute Audio"}
                    >
                      {isMuted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-gold-400" />}
                      <span className="text-[11px] font-mono">{isMuted ? "Audio Off" : "Audio On"}</span>
                    </button>

                    <span className="hidden sm:inline-block text-[11px] text-slate-400 font-mono">
                      {scrubMode ? "✦ Scrub synced with scroll" : "✦ Loop cinema active"}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <button
                      onClick={onAcademyClick}
                      className="text-xs text-gold-300 hover:text-white flex items-center space-x-1 underline underline-offset-4 font-serif"
                    >
                      <span>Explore Academy</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>

            </div>
          </div>

        </div>

        {/* Bottom Interactive HUD Indicator */}
        <div className="relative z-20 w-full max-w-7xl mx-auto px-6 pb-6 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-3">
            <div className="w-2 h-2 rounded-full bg-gold-400 animate-pulse" />
            <p className="font-mono text-[11px] tracking-wider uppercase text-champagne-300">
              Scroll down to control the 3D hair metamorphosis
            </p>
          </div>

          <div className="flex items-center space-x-2 text-gold-400 font-mono text-[11px]">
            <span>SCROLL DEGREE: {Math.round(scrollProgress * 100)}%</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
          </div>
        </div>

      </div>
    </section>
  );
}
