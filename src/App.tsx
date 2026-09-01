import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Galaxy } from './components/Galaxy'
import { useGalaxyStore } from './store'
import './App.css'

function App() {
  const selectedStar = useGalaxyStore((state) => state.selectedStar);
  const setSelectedStar = useGalaxyStore((state) => state.setSelectedStar);

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', backgroundColor: '#000' }}>
      <Canvas camera={{ position: [0, 0, 50], fov: 60 }}>
        <ambientLight intensity={0.5} />
        <Galaxy />
        <OrbitControls enableDamping dampingFactor={0.05} />
      </Canvas>
      // ... código anterior (dentro de tu contenedor principal)
<Canvas>
  {/* Aquí va tu iluminación y el componente <Galaxy /> */}
</Canvas>

{/* INYECCIÓN UI OVERLAY: Desacoplada de WebGL */}
<div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '24px', boxSizing: 'border-box', color: '#fff', fontFamily: 'monospace' }}>
  
  {/* HUD Top: Telemetría */}
  <div style={{ textShadow: '0 0 10px rgba(0, 255, 200, 0.8)', color: '#00ffcc', letterSpacing: '1px' }}>
    NODOS ACTIVOS: 4.004 / 10.000.000
  </div>
  
  {/* HUD Bottom: Autoría */}
  <div style={{ textAlign: 'right', pointerEvents: 'auto', fontSize: '12px', opacity: 0.6, transition: 'opacity 0.2s' }}
       onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
       onMouseLeave={(e) => e.currentTarget.style.opacity = '0.6'}>
    Creado por: Marco A.L.V. <a href="TU_ENLACE_AQUI" target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none', fontSize: '14px', marginLeft: '4px' }}>🚀</a>
  </div>
</div>
// ... código posterior

      {selectedStar && (
        <div style={{
          position: 'absolute',
          top: '20px',
          right: '20px',
          background: 'rgba(15, 23, 42, 0.9)',
          border: '1px solid #334155',
          borderRadius: '8px',
          padding: '20px',
          color: 'white',
          fontFamily: 'sans-serif',
          width: '300px',
          backdropFilter: 'blur(4px)',
          willChange: 'transform, opacity',
          transform: 'translate3d(0,0,0)',
          zIndex: 10
        }}>
          <h2 style={{ margin: '0 0 10px 0', fontSize: '18px' }}>Estrella #{selectedStar}</h2>
          <p style={{ fontSize: '14px', color: '#94a3b8' }}>Coordenada bloqueada para adquisición.</p>
          <button style={{
            width: '100%',
            padding: '10px',
            marginTop: '15px',
            background: '#3b82f6',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold'
          }} onClick={() => alert('Flujo de checkout pendiente de implementación')}>
            Adquirir (2.500 CLP)
          </button>
          <button style={{
            width: '100%',
            padding: '8px',
            marginTop: '10px',
            background: 'transparent',
            color: '#94a3b8',
            border: '1px solid #475569',
            borderRadius: '4px',
            cursor: 'pointer'
          }} onClick={() => setSelectedStar(null)}>
            Cerrar
          </button>
        </div>
      )}

      <footer style={{
        position: 'absolute',
        bottom: '10px',
        width: '100%',
        textAlign: 'center',
        color: 'rgba(255,255,255,0.3)',
        fontFamily: 'sans-serif',
        fontSize: '12px',
        pointerEvents: 'none',
        zIndex: 5
      }}>
        La Galaxia de los 10 Millones © 2026 | Marco A.L.V.[cite: 1]
      </footer>
    </div>
  )
}

export default App