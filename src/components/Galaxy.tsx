// src/components/Galaxy.tsx

// ... código anterior (imports de React)
import { useRef, useMemo, useEffect } from 'react'
// import * as THREE from 'three'
import { InstancedMesh, Object3D, Color } from 'three'
// ELIMINADA LA LÍNEA: import { ThreeEvent } from '@react-three/fiber'
import { supabase } from '../supabase'
import { useGalaxyStore } from '../store'

const STAR_COUNT = 4000;

export function Galaxy() {
// ... código anterior (refs y hooks)
  const meshRef = useRef<InstancedMesh>(null)
  const dummy = useMemo(() => new Object3D(), [])
  const color = useMemo(() => new Color(), [])
  
  const stars = useGalaxyStore((state) => state.stars)
  const setStars = useGalaxyStore((state) => state.setStars)
  const setSelectedStar = useGalaxyStore((state) => state.setSelectedStar)

  useEffect(() => {
    const fetchStars = async () => {
      const { data } = await supabase.from('stars').select('id, x, y, z, color').limit(STAR_COUNT);
      if (data) setStars(data);
    }
    fetchStars();

    const channel = supabase
      .channel('public:stars')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'stars' }, (payload) => {
        setStars(useGalaxyStore.getState().stars.map(star => 
          star.id === payload.new.id ? payload.new : star
        ));
      })
      .subscribe();

    return () => { supabase.removeChannel(channel) };
  }, [setStars]);

 useEffect(() => {
    if (!meshRef.current || stars.length === 0) return;
    
    stars.forEach((star, i) => {
      dummy.position.set(star.x, star.y, star.z)
      dummy.updateMatrix()
      meshRef.current!.setMatrixAt(i, dummy.matrix)
      meshRef.current!.setColorAt(i, color.set(star.color))
    })
    
    meshRef.current.instanceMatrix.needsUpdate = true
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true
    
    // <-- INYECCIÓN QUIRÚRGICA: Recalcular física para habilitar el clic
    meshRef.current.computeBoundingSphere()
  }, [stars, dummy, color])

  const handleStarClick = (e: any) => {
    e.stopPropagation();
    if (e.instanceId !== undefined) {
      const selectedId = stars[e.instanceId]?.id;
      setSelectedStar(selectedId);
    }
  };

 // ... código anterior (handleStarClick)

  return (
    // REEMPLAZAR ESTA ETIQUETA DE APERTURA EXACTAMENTE ASÍ:
    <instancedMesh 
      ref={meshRef} 
      args={[null as any, null as any, STAR_COUNT]}
      onClick={handleStarClick}
      onPointerOver={(e) => { document.body.style.cursor = 'pointer'; e.stopPropagation(); }}
      onPointerOut={() => { document.body.style.cursor = 'default'; }}
    >
      {/* NO MODIFICAR ESTO */}
      <sphereGeometry args={[0.5, 16, 16]} />
      <meshBasicMaterial color="#ffffff" />
    </instancedMesh>
  )
}