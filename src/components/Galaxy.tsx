// Author: Marco A.L.V. - Arquitectura de Rendimiento "Costo Cero"
import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { InstancedMesh, Object3D, Color, Vector3, Group } from 'three'
import { OrbitControls } from '@react-three/drei'
import { supabase } from '../supabase'
import { useGalaxyStore } from '../store'
import { StarInterior } from './StarInterior'

const STAR_COUNT = 4000;

export function Galaxy() {
  const groupRef = useRef<Group>(null);
  const focusTargetRef = useRef<Vector3 | null>(null);
  
  const visualMeshRef = useRef<InstancedMesh>(null);
  const hitboxMeshRef = useRef<InstancedMesh>(null);
  
  const controlsRef = useRef<any>(null);
  const isTravelingRef = useRef(false);
  const centerTarget = useMemo(() => new Vector3(0, 0, 0), []);

  const isInteracting = useRef(false);
  const currentSpeed = useRef(0.05);

  const dummy = useMemo(() => new Object3D(), []);
  const color = useMemo(() => new Color(), []);
  
  const stars = useGalaxyStore((state) => state.stars);
  const setStars = useGalaxyStore((state) => state.setStars);
  const setSelectedStar = useGalaxyStore((state) => state.setSelectedStar);
  const openModal = useGalaxyStore((state) => state.openModal);
  const closeModal = useGalaxyStore((state) => state.closeModal);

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

  useEffect(() => {
    const handleDown = () => { isInteracting.current = true; };
    const handleUp = () => { isInteracting.current = false; };
    
    window.addEventListener('pointerdown', handleDown);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    
    return () => {
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    
    const targetSpeed = isInteracting.current ? 0.005 : 0.05;
    currentSpeed.current += (targetSpeed - currentSpeed.current) * 0.1;

    if (!focusTargetRef.current) {
      groupRef.current.rotation.y += delta * currentSpeed.current;
      
      if (controlsRef.current) {
        controlsRef.current.target.lerp(centerTarget, 0.05);
        controlsRef.current.update();
      }
    } else {
      const target = focusTargetRef.current;
      const direction = target.clone().normalize();
      if (direction.lengthSq() === 0) direction.set(0, 0, 1);
      const offsetPos = target.clone().add(direction.multiplyScalar(5));

      const worldTarget = target.clone().applyEuler(groupRef.current.rotation);
      const worldCameraPos = offsetPos.applyEuler(groupRef.current.rotation);

      if (controlsRef.current) {
        controlsRef.current.target.lerp(worldTarget, 0.05);
        controlsRef.current.update();
      }

      if (isTravelingRef.current) {
        state.camera.position.lerp(worldCameraPos, 0.05);
        if (state.camera.position.distanceTo(worldCameraPos) < 0.5) {
          isTravelingRef.current = false; 
        }
      }
    }
  });

  useEffect(() => {
    const fetchStars = async () => {
      // MODIFICACIÓN: Agregamos custom_data al final del select
      const { data } = await supabase.from('stars').select('id, x, y, z, color, status, owner_nickname, price, custom_data').limit(STAR_COUNT);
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
    if (!visualMeshRef.current || !hitboxMeshRef.current || stars.length === 0) return;
    
    stars.forEach((star, i) => {
      dummy.position.set(star.x, star.y, star.z);
      dummy.updateMatrix();
      
      visualMeshRef.current!.setMatrixAt(i, dummy.matrix);
      visualMeshRef.current!.setColorAt(i, color.set(star.color));
      
      hitboxMeshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    
    visualMeshRef.current.instanceMatrix.needsUpdate = true;
    if (visualMeshRef.current.instanceColor) visualMeshRef.current.instanceColor.needsUpdate = true;
    
    hitboxMeshRef.current.instanceMatrix.needsUpdate = true;
    hitboxMeshRef.current.computeBoundingSphere();
  }, [stars, dummy, color]);

const handleStarClick = (e: any) => {
    e.stopPropagation();
    if (e.instanceId !== undefined) {
      const selectedStar = stars[e.instanceId];
      if (selectedStar) {
        setSelectedStar(String(selectedStar.id));
        focusTargetRef.current = new Vector3(selectedStar.x, selectedStar.y, selectedStar.z);
        isTravelingRef.current = true;
        openModal();
      }
    }
  };

  // --- NUEVAS VARIABLES PARA EL INTERRUPTOR ---
  const isEntered = useGalaxyStore((state) => state.isEntered);
  const activeStarColor = stars.find(s => String(s.id) === String(useGalaxyStore.getState().selectedStar))?.color || '#00ffcc';
  // --------------------------------------------

  return (
    <>
    {!isEntered ? (
        <>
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
          focusTargetRef.current = null; 
          isTravelingRef.current = false;
          closeModal();
        }}
      >
        
        {/* SOL CENTRAL */}
        <mesh 
          position={[0, 0, 0]} 
          onClick={(e) => { 
            e.stopPropagation(); 
            focusTargetRef.current = new Vector3(0,0,0); 
            isTravelingRef.current = true;
            setSelectedStar('sol-central');
            openModal();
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
              setSelectedStar(`planeta-${i}`);
              openModal();
            }}
          >
            <sphereGeometry args={[1, 32, 32]} />
            <meshBasicMaterial color={p.color} />
          </mesh>
        ))}

        {/* 1. ASTROS: Capa Visual */}
        <instancedMesh 
          ref={visualMeshRef} 
          args={[null as any, null as any, STAR_COUNT]}
          raycast={() => null}
        >
          <sphereGeometry args={[0.4, 6, 6]} />
          <meshBasicMaterial color="#ffffff" />
        </instancedMesh>

        {/* 2. ASTROS: Capa Hitbox */}
        <instancedMesh 
          ref={hitboxMeshRef} 
          args={[null as any, null as any, STAR_COUNT]}
          onClick={handleStarClick}
          onPointerOver={(e) => { document.body.style.cursor = 'pointer'; e.stopPropagation(); }}
          onPointerOut={() => { document.body.style.cursor = 'default'; }}
        >
          <sphereGeometry args={[1.2, 6, 6]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </instancedMesh>

      </group>
        </>
      ) : (
        /* SI EL INTERRUPTOR ESTÁ ACTIVADO, DIBUJA SOLO ESTO: */
        <StarInterior color={activeStarColor} />
      )}
    </>
  );
}