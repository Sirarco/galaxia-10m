import { Canvas } from '@react-three/fiber'
import { Galaxy } from './components/Galaxy'
import { useGalaxyStore } from './store'
import { supabase } from './supabase'

export default function App() {
  const isModalOpen = useGalaxyStore((state) => state.isModalOpen);
  const selectedStarId = useGalaxyStore((state) => state.selectedStar);
  const closeModal = useGalaxyStore((state) => state.closeModal);
  const stars = useGalaxyStore((state) => state.stars);

  const isEntered = useGalaxyStore((state) => state.isEntered); // NUEVO
  const enterStar = useGalaxyStore((state) => state.enterStar); // NUEVO
  const exitStar = useGalaxyStore((state) => state.exitStar);   // NUEVO

  // Buscamos la data real de la estrella seleccionada
  const activeStar = stars.find(s => String(s.id) === String(selectedStarId));
  const safeId = selectedStarId ? String(selectedStarId) : '';
  const isSpecial = safeId.includes('sol') || safeId.includes('planeta');

  // Normalizamos la data (Real vs Fallback para planetas)
  const displayData = (activeStar || isSpecial) ? {
    id: safeId,
    owner: activeStar?.owner_nickname || (isSpecial ? 'Sistema' : 'Nadie'),
    status: activeStar?.status || (isSpecial ? 'arrendable' : 'disponible'),
    price: activeStar?.price || (isSpecial ? '5.000 ETH' : '100 USD')
  } : null;

  // Controlador de Transacción
const handleTransaction = async () => {
    if (!displayData || displayData.status.toLowerCase() !== 'disponible') return;
    
    const nickname = window.prompt("🚀 Ingresa tu Nickname para reclamar esta estrella:");
    if (!nickname || nickname.trim() === "") return;

    const newNickname = nickname.trim();
    const previousStars = [...stars]; // 1. Respaldo exacto de la RAM

    // 2. ACTUALIZACIÓN OPTIMISTA (UI cambia a color cian en 0ms, sin esperar al servidor)
    useGalaxyStore.getState().setStars(
      stars.map(s => 
        String(s.id) === String(displayData.id) 
          ? { ...s, status: 'comprada', owner_nickname: newNickname, color: '#00ffcc' } 
          : s
      )
    );

    // 3. MUTACIÓN EN BASE DE DATOS
    const { error } = await supabase
      .from('stars')
      .update({ 
        status: 'comprada', 
        owner_nickname: newNickname,
        color: '#00ffcc'
      })
      .eq('id', displayData.id)
      .eq('status', 'disponible');

    if (error) {
      // 4. ROLLBACK (Si falla por permisos o concurrencia, revertimos la interfaz)
      useGalaxyStore.getState().setStars(previousStars);
      alert(`Error de sincronización: ${error.message}`);
    } else {
      alert(`¡Felicidades ${newNickname}! La estrella ahora es tuya.`);
    }
  };

  return (
    <div style={{ width: '100vw', height: '100dvh', position: 'relative', background: '#000', overflow: 'hidden' }}>
      
      <Canvas
        dpr={[1, 1.5]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          stencil: false,
          depth: true
        }}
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

{/* Capa HUD Base */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '24px', boxSizing: 'border-box', color: '#fff', fontFamily: 'monospace', zIndex: 5 }}>
        
        {/* NUEVO: Header dinámico */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ textShadow: '0 0 10px rgba(0, 255, 200, 0.8)', color: '#00ffcc', letterSpacing: '1px' }}>
            NODOS ACTIVOS: 4.004 / 10.000.000
          </div>
          
          {/* Botón de escape estelar */}
          {isEntered && (
            <button 
              onClick={exitStar}
              style={{ pointerEvents: 'auto', background: 'rgba(255,0,50,0.2)', border: '1px solid #ff003c', color: '#ff003c', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
            >
              ⮐ VOLVER A LA GALAXIA
            </button>
          )}
        </div>

        <div style={{ textAlign: 'right', pointerEvents: 'auto', fontSize: '12px', opacity: 0.6 }}>
          Creado por: Marco A.L.V. <a href="#" style={{ textDecoration: 'none', fontSize: '14px', marginLeft: '4px' }}>🚀</a>
        </div>
      </div>


      {/* Modal de Inspección Sci-Fi */}
      <div style={{
        position: 'absolute',
        top: '24px',
        right: '24px',
        width: '300px',
        padding: '24px',
        boxSizing: 'border-box',
        background: 'rgba(10, 15, 30, 0.65)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: '1px solid rgba(0, 255, 204, 0.3)',
        borderRadius: '8px',
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.7)',
        color: '#fff',
        fontFamily: 'monospace',
        pointerEvents: isModalOpen ? 'auto' : 'none',
        zIndex: 10,
        transform: `translate3d(${isModalOpen ? '0' : '120%'}, 0, 0)`,
        opacity: isModalOpen ? 1 : 0,
        transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease-out',
        willChange: 'transform, opacity'
      }}>
        {displayData && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#00ffcc', textTransform: 'uppercase', letterSpacing: '2px' }}>Astro Data</h3>
              <button onClick={closeModal} style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '16px', padding: '0' }}>✕</button>
            </div>
            <div style={{ fontSize: '14px', lineHeight: '2' }}>
              <p style={{ margin: 0 }}><strong>ID:</strong> <span style={{ opacity: 0.8 }}>{displayData.id.substring(0, 8)}</span></p>
              <p style={{ margin: 0 }}><strong>PROPIETARIO:</strong> <span style={{ opacity: 0.8 }}>{displayData.owner}</span></p>
              <p style={{ margin: 0 }}><strong>ESTADO:</strong> <span style={{ color: displayData.status.toLowerCase() === 'disponible' ? '#33ff57' : displayData.status.toLowerCase() === 'comprada' ? '#00ffcc' : '#ffc107', textTransform: 'capitalize' }}>{displayData.status}</span></p>
              <p style={{ margin: 0 }}><strong>VALOR:</strong> <span style={{ opacity: 0.8 }}>{displayData.price}</span></p>
            </div>
{/* INICIO DEL NUEVO BOTÓN INTELIGENTE */}
            <button 
              onClick={() => {
                if (displayData.status.toLowerCase() === 'disponible') {
                  handleTransaction(); // Dispara la compra si está libre
                } else if (displayData.status.toLowerCase() === 'comprada') {
                  enterStar(); // NUEVO: Dispara la inmersión 3D si es tuya
                }
              }}
              style={{
              marginTop: '24px', width: '100%', padding: '12px',
              background: displayData.status.toLowerCase() === 'disponible' ? 'rgba(0, 255, 204, 0.1)' : displayData.status.toLowerCase() === 'comprada' ? 'rgba(150, 0, 255, 0.1)' : 'rgba(255, 255, 255, 0.05)', 
              border: displayData.status.toLowerCase() === 'disponible' ? '1px solid #00ffcc' : displayData.status.toLowerCase() === 'comprada' ? '1px solid #9600ff' : '1px solid rgba(255,255,255,0.2)',
              color: displayData.status.toLowerCase() === 'disponible' ? '#00ffcc' : displayData.status.toLowerCase() === 'comprada' ? '#9600ff' : '#888', 
              cursor: displayData.status.toLowerCase() === 'arrendable' ? 'not-allowed' : 'pointer', 
              fontWeight: 'bold', letterSpacing: '1px',
              transition: 'background-color 0.2s ease',
              borderRadius: '4px'
            }}
            >
              {displayData.status.toLowerCase() === 'disponible' ? 'COMPRAR ASTRO' : displayData.status.toLowerCase() === 'comprada' ? 'ENTRAR A MI ASTRO' : 'ARRENDAR'}
            </button>
            {/* FIN DEL NUEVO BOTÓN INTELIGENTE */}
          </>
        )}
      </div>
    </div>
  )
}