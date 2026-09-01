// Author: Marco A.L.V. - Arquitectura de Rendimiento "Costo Cero"
import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { InstancedMesh, Object3D, Color, Vector3, Group } from 'three'
import { supabase } from '../supabase'
import { useGalaxyStore } from '../store'

const STAR_COUNT = 4000;

export function Galaxy() {
  // Referencias para la GPU (Cero renders en React)
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<InstancedMesh>(null);
  const focusTargetRef = useRef<Vector3 | null>(null);
  
  // Memorización de objetos Three.js para evitar fugas de memoria
  const cameraTarget = useMemo(() => new Vector3(), []);
  const dummy = useMemo(() => new Object3D(), []);
  const color = useMemo(() => new Color(), []);
  
  // Estado Global (Zustand)
  const stars = useGalaxyStore((state) => state.stars);
  const setStars = useGalaxyStore((state) => state.setStars);
  const setSelectedStar = useGalaxyStore((state) => state.setSelectedStar);

  // Generación de planetas de costo cero (calculado 1 sola vez)
  const planets = useMemo(() => {
    const colors = ['#ff5733', '#33ff57', '#3357ff'];
    return colors.map((c, i) => {
       const radius = 15 + i * 5; // Órbitas intermedias
       const angle = Math.random() * Math.PI * 2;
       return { 
         pos: [
           Math.cos(angle) * radius, 
           Math.sin(angle) * radius, 
           (Math.random() - 0.5) * 5
         ] as [number, number, number], 
         color: c 
       };
    });
  }, []);

  // Motor Físico y Cinemático (useFrame corre a 60FPS directo en GPU)
  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
   // Rotación continua si la cámara está libre
    if (!focusTargetRef.current) {
      groupRef.current.rotation.y += delta * 0.05;
    } else {
      // Cinemática Lerp GPU pura (Vector Normalizado)
      const target = focusTargetRef.current;
      
      // 1. Calculamos el vector normal (dirección desde el centro de la galaxia hacia el astro)
      const direction = target.clone().normalize();
      
      // 2. Si el objetivo es el centro exacto (El Sol), le damos un eje por defecto para evitar valores nulos
      if (direction.lengthSq() === 0) direction.set(0, 0, 1);
      
      // 3. Nos posicionamos 5 unidades "hacia afuera" del astro en su misma órbita
      const offsetPos = target.clone().add(direction.multiplyScalar(5));
      
      // 4. Aplicamos la rotación global a nuestra nueva posición
      offsetPos.applyEuler(groupRef.current.rotation);
      const worldTarget = target.clone().applyEuler(groupRef.current.rotation);

      state.camera.position.lerp(offsetPos, 0.05);
      cameraTarget.lerp(worldTarget, 0.05);
      state.camera.lookAt(cameraTarget);
    }
  });

  // Conexión Supabase (Fetch Inicial + Realtime)
  useEffect(() => {
    const fetchStars = async () => {
      const { data } = await supabase.from('stars').select('id, x, y, z, color').limit(STAR_COUNT);
      if (data) setStars(data);
    };
    fetchStars();

    const channel = supabase
      .channel('public:stars')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'stars' }, (payload) => {
        setStars(useGalaxyStore.getState().stars.map(star => 
          star.id === payload.new.id ? payload.new : star
        ));
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [setStars]);

  // Actualización de InstancedMesh
  useEffect(() => {
    if (!meshRef.current || stars.length === 0) return;
    
    stars.forEach((star, i) => {
      dummy.position.set(star.x, star.y, star.z);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
      meshRef.current!.setColorAt(i, color.set(star.color));
    });
    
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
    
    // Recalcular física para habilitar el clic preciso
    meshRef.current.computeBoundingSphere();
  }, [stars, dummy, color]);

  // Manejador único de clics sobre estrellas
  const handleStarClick = (e: any) => {
    e.stopPropagation();
    if (e.instanceId !== undefined) {
      const selectedStar = stars[e.instanceId];
      if (selectedStar) {
        setSelectedStar(selectedStar.id);
        focusTargetRef.current = new Vector3(selectedStar.x, selectedStar.y, selectedStar.z);
      }
    }
  };

  return (
    <group ref={groupRef} onPointerMissed={() => { focusTargetRef.current = null; }}>
      
      {/* SOL CENTRAL */}
      <mesh 
        position={[0, 0, 0]} 
        onClick={(e) => { 
          e.stopPropagation(); 
          focusTargetRef.current = new Vector3(0,0,0); 
          // TODO: Lógica Arriendo Sol 
        }}
      >
        <sphereGeometry args={[2, 32, 32]} />
        <meshBasicMaterial color="#ffd700" />
      </mesh>

      {/* PLANETAS */}
      {planets.map((p, i) => (
        <mesh 
          key={i} 
          position={p.pos} 
          onClick={(e) => { 
            e.stopPropagation(); 
            focusTargetRef.current = new Vector3(...p.pos); 
            // TODO: Lógica Arriendo Planetas 
          }}
        >
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color={p.color} />
        </mesh>
      ))}

      {/* ASTROS (InstancedMesh para 4000 nodos en 1 draw call) */}
      <instancedMesh 
        ref={meshRef} 
        args={[null as any, null as any, STAR_COUNT]}
        onClick={handleStarClick}
        onPointerOver={(e) => { document.body.style.cursor = 'pointer'; e.stopPropagation(); }}
        onPointerOut={() => { document.body.style.cursor = 'default'; }}
      >
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </instancedMesh>
    </group>
  );
}