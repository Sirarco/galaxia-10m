// Author: Marco A.L.V. - Arquitectura "Costo Cero" | Pet Society WebGL
import { Billboard, Text, OrbitControls } from '@react-three/drei'
import { useGalaxyStore } from '../store'
import type { ThreeEvent } from '@react-three/fiber' // MODIFICACIÓN: Importación estricta de tipo (Tree-shaking optimizado)

interface StarInteriorProps {
  color: string;
}

export function StarInterior({ color }: StarInteriorProps) {
  const isEditing = useGalaxyStore((state) => state.isEditing);
  const activeBrush = useGalaxyStore((state) => state.activeBrush);
  const placedItems = useGalaxyStore((state) => state.placedItems);
  const addPlacedItem = useGalaxyStore((state) => state.addPlacedItem);
  const removePlacedItem = useGalaxyStore((state) => state.removePlacedItem);

  // Motor de estampado: Obtiene la coordenada 3D exacta del toque sobre la esfera
  const handleSurfaceClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!isEditing) return;

    // Generamos un ID único rápido para el ítem
    const newItemId = Math.random().toString(36).substring(2, 9);
    addPlacedItem({
      id: newItemId,
      emoji: activeBrush,
      position: [e.point.x, e.point.y, e.point.z]
    });
  };

  return (
    <>
      {/* Si estamos editando, bloqueamos la rotación de cámara para no arrastrar sin querer */}
      <OrbitControls makeDefault enableDamping dampingFactor={0.05} minDistance={12} maxDistance={40} enabled={!isEditing} />
      
      <group>
        {/* LA ESTRELLA (Superficie interactiva) */}
        <mesh onClick={handleSurfaceClick}>
          <sphereGeometry args={[10, 64, 64]} />
          <meshBasicMaterial color={color} wireframe transparent opacity={0.2} />
        </mesh>

        {/* NÚCLEO SÓLIDO */}
        <mesh>
          <sphereGeometry args={[9.8, 32, 32]} />
          <meshBasicMaterial color="#050505" />
        </mesh>

        {/* RENDERIZADOR DE INVENTARIO COLOCADO */}
        {placedItems.map((item) => (
          <Billboard key={item.id} position={item.position}>
            <Text 
              fontSize={activeBrush === '👾' && item.emoji === '👾' ? 3 : 2} 
              outlineWidth={0.1} 
              outlineColor="#000"
              onClick={(e) => {
                // Borrar ítem si hacemos clic sobre él estando en modo edición
                if (isEditing) {
                  e.stopPropagation();
                  removePlacedItem(item.id);
                }
              }}
              onPointerOver={(e) => { if(isEditing) { document.body.style.cursor = 'no-drop'; e.stopPropagation(); } }}
              onPointerOut={() => { document.body.style.cursor = 'default'; }}
            >
              {item.emoji}
            </Text>
          </Billboard>
        ))}
      </group>
    </>
  );
}