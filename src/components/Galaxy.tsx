import { useRef, useMemo, useEffect } from 'react'
import * as THREE from 'three'
import { InstancedMesh, Object3D } from 'three'

const STAR_COUNT = 4000;

export function Galaxy() {
  const meshRef = useRef<InstancedMesh>(null)
  
  // Cálculo de posiciones en memoria sin re-renders
  const dummy = useMemo(() => new Object3D(), [])
  const positions = useMemo(() => {
    const pos = []
    for (let i = 0; i < STAR_COUNT; i++) {
      // Distribución esférica simple para pruebas
      pos.push(
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100,
        (Math.random() - 0.5) * 100
      )
    }
    return pos
  }, [])

  useEffect(() => {
    if (!meshRef.current) return;
    for (let i = 0; i < STAR_COUNT; i++) {
      dummy.position.set(positions[i*3], positions[i*3+1], positions[i*3+2])
      dummy.updateMatrix()
      meshRef.current.setMatrixAt(i, dummy.matrix)
    }
    meshRef.current.instanceMatrix.needsUpdate = true
  }, [dummy, positions])

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, STAR_COUNT]}>
      <sphereGeometry args={[0.5, 16, 16]} />
      <meshBasicMaterial color="#ffffff" />
    </instancedMesh>
  )
}