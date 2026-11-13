import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * AmbientCanvas3D
 * Subtle, luxury Three.js ambient layer:
 * - Floating warm champagne-gold dust particles on the PERIPHERY and BACKGROUND
 * - Central "Face Sanctuary" zone: strictly NO particles directly on the model's face
 * - Subtle vertical ambient drift (particles do not sweep across the center)
 * - Hardware accelerated, capped pixel ratio, stops rendering when offscreen
 */
export default function AmbientCanvas3D({ className = "" }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Respect user's reduced-motion preference
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.z = 20;

    // 2. Renderer with low overhead
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    container.appendChild(renderer.domElement);

    // 3. Champagne Gold Dust Particles - Flank & Periphery Only
    const particleCount = window.innerWidth < 768 ? 40 : 90;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const initialPositions = new Float32Array(particleCount * 3);
    const scales = new Float32Array(particleCount);
    const floatOffsets = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      // Determine side: left flank (50%) or right flank (50%)
      const isLeft = Math.random() < 0.5;
      
      // X position strictly outside central face sanctuary (|x| between 5.5 and 18)
      const xDistance = 5.5 + Math.random() * 12.5;
      const x = isLeft ? -xDistance : xDistance;
      
      // Y position spread across viewport height
      const y = (Math.random() - 0.5) * 22;
      
      // Z position with subtle depth
      const z = (Math.random() - 0.5) * 12;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      initialPositions[i * 3] = x;
      initialPositions[i * 3 + 1] = y;
      initialPositions[i * 3 + 2] = z;

      scales[i] = Math.random() * 0.7 + 0.3;
      floatOffsets[i] = Math.random() * Math.PI * 2;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

    // Particle Shader / Material with soft golden glow
    const material = new THREE.PointsMaterial({
      color: 0xC6A477, // Champagne gold
      size: 0.24,
      transparent: true,
      opacity: 0.40,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // Mouse parallax tracking
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const handleMouseMove = (e) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 1.5;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 1.5;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Visibility observer to save power when scrolled away
    let isVisible = true;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        isVisible = entry.isIntersecting;
      });
    }, { threshold: 0.05 });
    observer.observe(container);

    // Animation Loop - Gentle vertical drift in place (no center rotation)
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      if (!isVisible) return;

      const elapsed = clock.getElapsedTime();

      // Smooth camera parallax
      mouseX += (targetMouseX - mouseX) * 0.04;
      mouseY += (targetMouseY - mouseY) * 0.04;

      camera.position.x = mouseX * 0.8;
      camera.position.y = -mouseY * 0.6;
      camera.lookAt(0, 0, 0);

      // Float particles gently up and down in their flank positions
      const posAttr = geometry.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        const offset = floatOffsets[i];
        // Vertical ambient drift
        const initY = initialPositions[i * 3 + 1];
        const newY = initY + Math.sin(elapsed * 0.6 + offset) * 0.8;
        posAttr.setY(i, newY);

        // Very subtle lateral shimmer that never crosses into the center
        const initX = initialPositions[i * 3];
        const lateralSway = Math.cos(elapsed * 0.4 + offset) * 0.25;
        // Keep strictly on outside of |x| = 5.2
        if (initX > 0) {
          posAttr.setX(i, Math.max(5.2, initX + lateralSway));
        } else {
          posAttr.setX(i, Math.min(-5.2, initX + lateralSway));
        }
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      observer.disconnect();

      if (container && renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={mountRef} 
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{
        // Radial mask that creates a smooth clear sanctuary over the central 40% where the face is
        maskImage: 'radial-gradient(ellipse 46% 56% at 50% 36%, transparent 0%, transparent 60%, black 100%)',
        WebkitMaskImage: 'radial-gradient(ellipse 46% 56% at 50% 36%, transparent 0%, transparent 60%, black 100%)'
      }}
      aria-hidden="true"
    />
  );
}
