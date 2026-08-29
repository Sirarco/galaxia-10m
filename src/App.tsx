import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Galaxy } from './components/Galaxy'
import './App.css'

function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', backgroundColor: '#000' }}>
      {/* Capa GPU (Zero Reflow) */}
      <Canvas camera={{ position: [0, 0, 50], fov: 60 }}>
        <ambientLight intensity={0.5} />
        <Galaxy />
        <OrbitControls enableDamping dampingFactor={0.05} />
      </Canvas>

      {/* Capa DOM/UI superpuesta (Mobile First) */}
      <footer style={{
        position: 'absolute',
        bottom: '10px',
        width: '100%',
        textAlign: 'center',
        color: 'rgba(255,255,255,0.3)',
        fontFamily: 'sans-serif',
        fontSize: '12px',
        pointerEvents: 'none' // Evita bloquear interacciones del Canvas
      }}>
        La Galaxia de los 10 Millones © 2026 | Marco A.L.V.
      </footer>
    </div>
  )
}

export default App