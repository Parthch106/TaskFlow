import { useGLTF, useTexture, Float } from '@react-three/drei'
import { MeshoptDecoder } from 'meshoptimizer'

export function WindyDayModel() {
  const { scene } = useGLTF('/assets/3d/windy-day/scene-opt.glb', false, true, (loader) => {
    loader.setMeshoptDecoder(MeshoptDecoder)
  })
  
  return (
    <primitive 
      object={scene} 
      scale={2} 
      position={[0, -1, 0]} 
    />
  )
}

export function CyberSphere() {
  const texture = useTexture('/assets/images/cyber-sphere.jpg')
  
  return (
    <mesh>
      <sphereGeometry args={[2.5, 64, 64]} />
      <meshStandardMaterial 
        map={texture}
        emissive="#000000"
        roughness={0.2}
        metalness={0.8}
      />
    </mesh>
  )
}
