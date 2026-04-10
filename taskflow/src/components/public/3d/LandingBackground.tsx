'use client'

import React, { Suspense, useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, Environment, Float, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { useTheme } from 'next-themes'
import { useScroll, useTransform, useSpring } from 'framer-motion'
import { MeshoptDecoder } from 'meshoptimizer'
import { cn } from '@/lib/utils'

// Custom Shader for the Purple-Blue-Cyan Gradient
const HolographicGradientMaterial = {
  uniforms: {
    uTime: { value: 0 },
    uColorPurple: { value: new THREE.Color('#a855f7') },
    uColorBlue: { value: new THREE.Color('#3b82f6') },
    uColorCyan: { value: new THREE.Color('#06b6d4') },
    uOpacity: { value: 1.0 },
    uBrightness: { value: 1.0 }
  },
  vertexShader: `
    varying vec2 vUv;
    varying vec3 vPosition;
    void main() {
      vUv = uv;
      vPosition = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform float uTime;
    uniform vec3 uColorPurple;
    uniform vec3 uColorBlue;
    uniform vec3 uColorCyan;
    uniform float uOpacity;
    uniform float uBrightness;
    varying vec3 vPosition;
    
    void main() {
      // Create a vertical gradient based on local Y-position
      float h = vPosition.y / 3.2; 
      float t = h * 0.5 + 0.5; // Map from -1..1 to 0..1
      
      vec3 color;
      if (t < 0.5) {
        color = mix(uColorPurple, uColorBlue, t * 2.0);
      } else {
        color = mix(uColorBlue, uColorCyan, (t - 0.5) * 2.0);
      }
      
      // Subtle pulse
      float pulse = 0.8 + 0.2 * sin(uTime * 1.5);
      
      gl_FragColor = vec4(color * uBrightness * pulse, uOpacity);
    }
  `
}

function ProceduralHolographicModel({ isDark }: { isDark: boolean }) {
  const group = useRef<THREE.Group>(null)
  const innerRef = useRef<THREE.Mesh>(null)
  const outerRef = useRef<THREE.Mesh>(null)
  
  // Initialize the custom shader material
  const shaderMaterial = useMemo(() => new THREE.ShaderMaterial({
    ...HolographicGradientMaterial,
    transparent: true,
    wireframe: true,
    side: THREE.DoubleSide
  }), [])

  // Scroll Interactivity
  const { scrollYProgress } = useScroll()
  const scrollRef = useRef(0)
  
  useFrame(() => {
    scrollRef.current = scrollYProgress.get()
  })

  // State refs for smooth interpolation
  const currentRotation = useRef(0.5)
  const currentOpacity = useRef(1)
  const timerRef = useRef(0)

  useFrame((state, delta) => {
    if (!group.current || !innerRef.current || !outerRef.current) return
    
    timerRef.current += delta
    
    // Interpolation Targets
    const scroll = scrollRef.current
    const targetRotation = THREE.MathUtils.mapLinear(Math.min(scroll, 0.5), 0, 0.5, 0.5, Math.PI)
    const targetOpacity = THREE.MathUtils.mapLinear(Math.max(0, scroll - 0.4), 0, 0.2, 1, 0)
    
    // Smooth Lerping
    currentRotation.current = THREE.MathUtils.lerp(currentRotation.current, targetRotation, 0.1)
    currentOpacity.current = THREE.MathUtils.lerp(currentOpacity.current, Math.max(0, targetOpacity), 0.1)
    
    // Visibility toggle for performance
    group.current.visible = currentOpacity.current > 0.01
    if (!group.current.visible) return

    // Counter-rotating layers for "Windy" complexity
    innerRef.current.rotation.y += delta * 0.2
    innerRef.current.rotation.x += delta * 0.1
    outerRef.current.rotation.y -= delta * 0.15
    outerRef.current.rotation.z += delta * 0.05

    // Float Animation (Manual)
    const floatY = Math.sin(timerRef.current * 0.8) * 0.15
    const floatRotation = Math.cos(timerRef.current * 0.5) * 0.05
    group.current.position.y = floatY
    group.current.rotation.z = floatRotation

    // Mouse Parallax (Interactive)
    const targetX = state.mouse.x * 0.3
    const targetY = state.mouse.y * 0.15
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, targetY + floatRotation, 0.05)
    group.current.rotation.y = currentRotation.current + targetX
    
    // Update Shader Uniforms
    if (shaderMaterial) {
      shaderMaterial.uniforms.uTime.value = timerRef.current
      shaderMaterial.uniforms.uOpacity.value = 0.45 * currentOpacity.current // "Clear but not crystal clear"
      shaderMaterial.uniforms.uBrightness.value = isDark ? 1.2 : 0.5 
    }
  })
  
  return (
    <group ref={group}>
      {/* Outer Sphere - High Detail */}
      <mesh ref={outerRef} material={shaderMaterial} scale={2}>
        <icosahedronGeometry args={[3.2, 8]} />
      </mesh>
      
      {/* Inner Sphere - Low Detail for texture */}
      <mesh ref={innerRef} material={shaderMaterial} scale={1.8}>
        <icosahedronGeometry args={[2.8, 3]} />
      </mesh>
    </group>
  )
}

export function LandingBackground() {
  const { theme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  
  React.useEffect(() => {
    setMounted(true)
  }, [])

  const isDark = theme === 'dark'

  // Standard safe background for hydration
  if (!mounted) {
    return (
      <div className="fixed inset-0 -z-10 bg-background" />
    )
  }

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
      {/* Aurora Breathing Light Layer */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className={cn(
          "absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full blur-[120px] mix-blend-screen animate-aurora-1 transition-colors duration-1000",
          isDark ? "bg-purple-600/20" : "bg-purple-400/5"
        )} />
        <div className={cn(
          "absolute top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full blur-[140px] mix-blend-screen animate-aurora-2 transition-colors duration-1000",
          isDark ? "bg-blue-600/20" : "bg-blue-400/5"
        )} />
        <div className={cn(
          "absolute -bottom-[10%] left-[20%] w-[50%] h-[50%] rounded-full blur-[100px] mix-blend-screen animate-aurora-3 transition-colors duration-1000",
          isDark ? "bg-cyan-600/20" : "bg-cyan-400/5"
        )} />
      </div>

      {/* Soft Clear Dimming Layer - Reduced for Clarity */}
      <div className={cn(
        "absolute inset-0 z-10 transition-all duration-1000 backdrop-blur-[4px]",
        isDark ? 'bg-background/40 md:bg-background/20' : 'bg-background/10 md:bg-background/5'
      )} />
      
      <Canvas
        dpr={[1, 1.5]}
        gl={{ 
          antialias: true, 
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
          depth: true
        }}
        camera={{ position: [0, 0, 10], fov: 45 }}
        performance={{ min: 0.5 }}
      >
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[0, 0, 10]} />
          
          <ambientLight intensity={isDark ? 0.8 : 3} />
          <pointLight position={[10, 10, 10]} intensity={3.5} color={isDark ? '#00ffff' : '#000000'} />
          
          <ProceduralHolographicModel isDark={isDark} />
          
          <Environment preset={isDark ? "night" : "park"} />
        </Suspense>
      </Canvas>
    </div>
  )
}
