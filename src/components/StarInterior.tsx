// Author: Marco A.L.V. - Arquitectura "Costo Cero" | Pet Society WebGL
import { Billboard, Text, OrbitControls } from '@react-three/drei'

interface StarInteriorProps {
  color: string;
}

export function StarInterior({ color }: StarInteriorProps) {
  return (
    <>
      <OrbitControls makeDefault enableDamping dampingFactor={0.05} minDistance={12} maxDistance={40} />
      
      <group>
        {/* LA ESTRELLA (Habitación esférica) */}
        <mesh>
          <sphereGeometry args={[10, 64, 64]} />
          {/* Wireframe temporal para dar un look "Grid/Sci-Fi" mientras diseñamos las texturas */}
          <meshBasicMaterial color={color} wireframe transparent opacity={0.3} />
        </mesh>

        {/* NÚCLEO SÓLIDO */}
        <mesh>
          <sphereGeometry args={[9.8, 32, 32]} />
          <meshBasicMaterial color="#050505" />
        </mesh>

        {/* MASCOTA (Placeholder 2.5D Billboard) */}
        <Billboard position={[0, 11, 0]}>
          <Text fontSize={3} outlineWidth={0.1} outlineColor="#000">👾</Text>
        </Billboard>

        {/* STICKERS (Placeholders en distintas coordenadas) */}
        <Billboard position={[7, 7, 5]}>
          <Text fontSize={2}>🍕</Text>
        </Billboard>
        <Billboard position={[-8, 4, -5]}>
          <Text fontSize={2}>🪴</Text>
        </Billboard>
        <Billboard position={[0, 0, 11]}>
          <Text fontSize={2}>📺</Text>
        </Billboard>
      </group>
    </>
  );
}