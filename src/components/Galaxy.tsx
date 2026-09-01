// Author: Marco A.L.V. - Arquitectura de Rendimiento "Costo Cero"
import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { InstancedMesh, Object3D, Color, Vector3, Group } from 'three'
import { OrbitControls } from '@react-three/drei' // <-- RECUPERADO: El motor de navegación
import { supabase } from '../supabase'
import { useGalaxyStore } from '../store'

const STAR_COUNT = 4000;

export function Galaxy() {
  const groupRef = useRef<Group>(null);
  const meshRef = useRef<InstancedMesh>(null);
  const focusTargetRef = useRef<Vector3 | null>(null);
  
  // INYECCIÓN CLAVE: Motor de navegación y piloto automático
  const controlsRef = useRef<any>(null);
  const isTravelingRef = useRef(false);
  const centerTarget = useMemo(() => new Vector3(0, 0, 0), []);

  const dummy = useMemo(() => new Object3D(), []);
  const color = useMemo(() => new Color(), []);
  
  const stars = useGalaxyStore((state) => state.stars);
  const setStars = useGalaxyStore((state) => state.setStars);
  const setSelectedStar = useGalaxyStore((state) => state.setSelectedStar);

  const planets = useMemo(() => {
    const colors = ['#ff5733', '#33ff57', '#3357ff'];
    return colors.map((c, i) => {
       const radius = 15 + i * 5;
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

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
    if (!focusTargetRef.current) {
      // 1. Rotación global continua
      groupRef.current.rotation.y += delta * 0.05;
      
      // 2. El objetivo de la cámara vuelve al centro suavemente
      if (controlsRef.current) {
        controlsRef.current.target.lerp(centerTarget, 0.05);
        controlsRef.current.update();
      }
    } else {
      // 1. Cálculos de posición de la estrella seleccionada
      const target = focusTargetRef.current;
      const direction = target.clone().normalize();
      if (direction.lengthSq() === 0) direction.set(0, 0, 1);
      const offsetPos = target.clone().add(direction.multiplyScalar(5));

      const worldTarget = target.clone().applyEuler(groupRef.current.rotation);
      const worldCameraPos = offsetPos.applyEuler(groupRef.current.rotation);

      // 2. El objetivo orbital persigue a la estrella
      if (controlsRef.current) {
        controlsRef.current.target.lerp(worldTarget, 0.05);
        controlsRef.current.update();
      }

      // 3. Piloto Automático: Forzamos la cámara hasta llegar, luego liberamos.
      if (isTravelingRef.current) {
        state.camera.position.lerp(worldCameraPos, 0.05);
        // Cuando la distancia es mínima, apagamos el piloto para permitir al usuario girar
        if (state.camera.position.distanceTo(worldCameraPos) < 0.5) {
          isTravelingRef.current = false; 
        }
      }
    }
  });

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
    
    meshRef.current.computeBoundingSphere();
  }, [stars, dummy, color]);

  const handleStarClick = (e: any) => {
    e.stopPropagation();
    if (e.instanceId !== undefined) {
      const selectedStar = stars[e.instanceId];
      if (selectedStar) {
        setSelectedStar(selectedStar.id);
        focusTargetRef.current = new Vector3(selectedStar.x, selectedStar.y, selectedStar.z);
        isTravelingRef.current = true; // Activar piloto automático hacia la estrella
      }
    }
  };

  return (
    <>
      {/* NAVEGACIÓN RECUPERADA (Importante: makeDefault para gestionar eventos táctiles) */}
      <OrbitControls 
        ref={controlsRef} 
        makeDefault 
        enableDamping 
        dampingFactor={0.05} 
        maxDistance={300} 
      />

      <group 
        ref={groupRef} 
        onPointerMissed={() => { 
          // Hacer clic al vacío reinicia el viaje y la selección
          focusTargetRef.current = null; 
          isTravelingRef.current = false;
          setSelectedStar(null);
        }}
      >
        
        {/* SOL CENTRAL */}
        <mesh 
          position={[0, 0, 0]} 
          onClick={(e) => { 
            e.stopPropagation(); 
            focusTargetRef.current = new Vector3(0,0,0); 
            isTravelingRef.current = true;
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
              isTravelingRef.current = true;
            }}
          >
            <sphereGeometry args={[1, 32, 32]} />
            <meshBasicMaterial color={p.color} />
          </mesh>
        ))}

        {/* ASTROS (InstancedMesh) */}
        <instancedMesh 
          ref={meshRef} 
          args={[null as any, null as any, STAR_COUNT]}
          onClick={handleStarClick}
          onPointerOver={(e) => { document.body.style.cursor = 'pointer'; e.stopPropagation(); }}
          onPointerOut={() => { document.body.style.cursor = 'default'; }}
        >
          <sphereGeometry args={[0.4, 6, 6]} />
          <meshBasicMaterial color="#ffffff" />
        </instancedMesh>
      </group>
    </>
  );
}