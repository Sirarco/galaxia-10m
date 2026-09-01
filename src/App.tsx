import { Canvas } from '@react-three/fiber'
import { Galaxy } from './components/Galaxy'

export default function App() {
  return (
    <div style={{ width: '100vw', height: '100dvh', position: 'relative', background: '#000' }}>
      
      <Canvas
        // 1. Limita la resolución máxima a 1.5x (evita saturación en pantallas 3x / 120Hz como el S24 FE)
        dpr={[1, 1.5]}
        
        // 2. Parámetros WebGL de alto rendimiento y fondo opaco
        gl={{
          antialias: true,
          alpha: false, // Evita parpadeos blancos del compositor móvil
          powerPreference: 'high-performance',
          stencil: false,
          depth: true
        }}
        
        // 3. Ajuste de planos de cámara (Near/Far balanceados para mayor precisión Z)
        camera={{
          position: [0, 0, 80],
          fov: 60,
          near: 0.5,
          far: 600
        }}
        
        style={{ width: '100%', height: '100%', background: '#000000' }}
      >
        <Galaxy />
      </Canvas>

      {/* Capa HUD desacoplada */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '24px', boxSizing: 'border-box', color: '#fff', fontFamily: 'monospace' }}>
        <div style={{ textShadow: '0 0 10px rgba(0, 255, 200, 0.8)', color: '#00ffcc', letterSpacing: '1px' }}>
          NODOS ACTIVOS: 4.004 / 10.000.000
        </div>
        <div style={{ textAlign: 'right', pointerEvents: 'auto', fontSize: '12px', opacity: 0.6 }}>
          Creado por: Marco A.L.V. <a href="#" style={{ textDecoration: 'none', fontSize: '14px', marginLeft: '4px' }}>🚀</a>
        </div>
      </div>

    </div>
  )
}