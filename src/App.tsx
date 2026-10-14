import { useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { Galaxy } from './components/Galaxy'
import { useGalaxyStore } from './store'
import { supabase } from './supabase'

export default function App() {
  const isModalOpen = useGalaxyStore((state) => state.isModalOpen);
  const selectedStarId = useGalaxyStore((state) => state.selectedStar);
  const closeModal = useGalaxyStore((state) => state.closeModal);
  const stars = useGalaxyStore((state) => state.stars);
  
  const isEntered = useGalaxyStore((state) => state.isEntered);
  const enterStar = useGalaxyStore((state) => state.enterStar);
  const exitStar = useGalaxyStore((state) => state.exitStar);

  // Estados de Edición
  const isEditing = useGalaxyStore((state) => state.isEditing);
  const setIsEditing = useGalaxyStore((state) => state.setIsEditing);
  const activeBrush = useGalaxyStore((state) => state.activeBrush);
  const setActiveBrush = useGalaxyStore((state) => state.setActiveBrush);
  const placedItems = useGalaxyStore((state) => state.placedItems);
  const setPlacedItems = useGalaxyStore((state) => state.setPlacedItems);

  // Lógica de datos de la estrella
  const activeStar = stars.find(s => String(s.id) === String(selectedStarId));
  const safeId = selectedStarId ? String(selectedStarId) : '';
  const isSpecial = safeId.includes('sol') || safeId.includes('planeta');

  const displayData = (activeStar || isSpecial) ? {
    id: safeId,
    owner: activeStar?.owner_nickname || (isSpecial ? 'Sistema' : 'Nadie'),
    status: activeStar?.status || (isSpecial ? 'arrendable' : 'disponible'),
    price: activeStar?.price || (isSpecial ? '5.000 ETH' : '100 USD')
  } : null;

  // NUEVO: Deep Linking (Lector de RRSS). Si pasamos ?astro=uuid por URL, cargamos directo.
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const astroParam = urlParams.get('astro');
    if (astroParam && stars.length > 0) {
      useGalaxyStore.getState().setSelectedStar(astroParam);
      // Solo entramos automáticamente si no hemos entrado aún
      if (!useGalaxyStore.getState().isEntered) {
        useGalaxyStore.getState().enterStar();
      }
    }
  }, [stars.length]);

  // NUEVO: Cargar los stickers guardados al entrar a una estrella
  useEffect(() => {
    if (isEntered && activeStar && activeStar.custom_data) {
      // Si hay datos JSON, los cargamos a la RAM
      setPlacedItems(Array.isArray(activeStar.custom_data) ? activeStar.custom_data : []);
    }
  }, [isEntered, activeStar, setPlacedItems]);

  const handleTransaction = async () => {
    if (!displayData || displayData.status.toLowerCase() !== 'disponible') return;
    
    const nickname = window.prompt("🚀 Ingresa tu Nickname para reclamar esta estrella:");
    if (!nickname || nickname.trim() === "") return;

    const newNickname = nickname.trim();
    const previousStars = [...stars];

    useGalaxyStore.getState().setStars(
      stars.map(s => String(s.id) === String(displayData.id) ? { ...s, status: 'comprada', owner_nickname: newNickname, color: '#00ffcc' } : s)
    );

    const { error } = await supabase.from('stars').update({ status: 'comprada', owner_nickname: newNickname, color: '#00ffcc' }).eq('id', displayData.id).eq('status', 'disponible');

    if (error) {
      useGalaxyStore.getState().setStars(previousStars);
      alert(`Error de sincronización: ${error.message}`);
    } else {
      alert(`¡Felicidades ${newNickname}! La estrella ahora es tuya.`);
    }
  };

  // NUEVO: Botón Guardar (Persistencia en Lote - Ahorra cuota BD)
  const handleSaveDesign = async () => {
    if (!activeStar) return;
    setIsEditing(false);
    
    // Inyectamos todo el array de stickers al JSONB de una vez
    const { error } = await supabase.from('stars').update({ custom_data: placedItems }).eq('id', activeStar.id);
    
    if (error) alert("Error guardando el diseño.");
    else alert("¡Diseño guardado en el metaverso estelar!");
  };

  const inventoryEmojis = ['👾', '🐶', '🪴', '🌸', '🌲', '🍕', '📺', '🚀'];

  return (
    <div style={{ width: '100vw', height: '100dvh', position: 'relative', background: '#000', overflow: 'hidden' }}>
      
      <Canvas dpr={[1, 1.5]} gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }} camera={{ position: [0, 0, 80], fov: 60, near: 0.5, far: 600 }} style={{ width: '100%', height: '100%', background: '#000000' }}>
        <Galaxy />
      </Canvas>

      <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', pointerEvents: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '24px', boxSizing: 'border-box', color: '#fff', fontFamily: 'monospace', zIndex: 5 }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ textShadow: '0 0 10px rgba(0, 255, 200, 0.8)', color: '#00ffcc', letterSpacing: '1px' }}>
            NODOS ACTIVOS: 4.004 / 10.000.000
          </div>
          
          {isEntered && (
            <div style={{ display: 'flex', gap: '12px' }}>
              {/* Compartir por RRSS */}
              <button 
                onClick={() => { navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}?astro=${activeStar?.id}`); alert("¡URL copiada para compartir!"); }}
                style={{ pointerEvents: 'auto', background: 'rgba(0,150,255,0.2)', border: '1px solid #0096ff', color: '#0096ff', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
              >
                🔗 COMPARTIR
              </button>
              
              {!isEditing ? (
                <button 
                  onClick={exitStar}
                  style={{ pointerEvents: 'auto', background: 'rgba(255,0,50,0.2)', border: '1px solid #ff003c', color: '#ff003c', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  ⮐ SALIR
                </button>
              ) : (
                <button 
                  onClick={handleSaveDesign}
                  style={{ pointerEvents: 'auto', background: 'rgba(0,255,100,0.2)', border: '1px solid #00ff64', color: '#00ff64', padding: '8px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
                >
                  💾 GUARDAR
                </button>
              )}
            </div>
          )}
        </div>

        {/* NUEVO: DOCK INFERIOR DE INVENTARIO (Solo aparece en modo edición o si la estrella es tuya) */}
        {isEntered && !isEditing && (
          <div style={{ textAlign: 'center', pointerEvents: 'auto', paddingBottom: '20px' }}>
             <button onClick={() => setIsEditing(true)} style={{ background: '#00ffcc', color: '#000', padding: '12px 24px', borderRadius: '30px', border: 'none', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px' }}>
               ✨ DECORAR ASTRO
             </button>
          </div>
        )}

        {isEntered && isEditing && (
          <div style={{ pointerEvents: 'auto', display: 'flex', gap: '8px', background: 'rgba(10,15,30,0.8)', padding: '16px', borderRadius: '12px', overflowX: 'auto', backdropFilter: 'blur(10px)', border: '1px solid rgba(0,255,204,0.3)', maxWidth: '100%', margin: '0 auto' }}>
            {inventoryEmojis.map(emoji => (
              <button 
                key={emoji} 
                onClick={() => setActiveBrush(emoji)}
                style={{ fontSize: '24px', background: activeBrush === emoji ? 'rgba(0,255,204,0.4)' : 'transparent', border: activeBrush === emoji ? '1px solid #00ffcc' : '1px solid transparent', borderRadius: '8px', cursor: 'pointer', padding: '8px 12px' }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <div style={{ textAlign: 'right', pointerEvents: 'auto', fontSize: '12px', opacity: 0.6 }}>
          Creado por: Marco A.L.V. <a href="#" style={{ textDecoration: 'none', fontSize: '14px', marginLeft: '4px' }}>🚀</a>
        </div>
      </div>

      <div style={{ position: 'absolute', top: '70px', right: '24px', width: '300px', padding: '24px', boxSizing: 'border-box', background: 'rgba(10, 15, 30, 0.65)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)', border: '1px solid rgba(0, 255, 204, 0.3)', borderRadius: '8px', boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.7)', color: '#fff', fontFamily: 'monospace', pointerEvents: isModalOpen ? 'auto' : 'none', zIndex: 10, transform: `translate3d(${isModalOpen ? '0' : '120%'}, 0, 0)`, opacity: isModalOpen ? 1 : 0, transition: 'transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease-out', willChange: 'transform, opacity' }}>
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
            <button 
              onClick={() => { if (displayData.status.toLowerCase() === 'disponible') handleTransaction(); else if (displayData.status.toLowerCase() === 'comprada') enterStar(); }}
              style={{ marginTop: '24px', width: '100%', padding: '12px', background: displayData.status.toLowerCase() === 'disponible' ? 'rgba(0, 255, 204, 0.1)' : displayData.status.toLowerCase() === 'comprada' ? 'rgba(150, 0, 255, 0.1)' : 'rgba(255, 255, 255, 0.05)', border: displayData.status.toLowerCase() === 'disponible' ? '1px solid #00ffcc' : displayData.status.toLowerCase() === 'comprada' ? '1px solid #9600ff' : '1px solid rgba(255,255,255,0.2)', color: displayData.status.toLowerCase() === 'disponible' ? '#00ffcc' : displayData.status.toLowerCase() === 'comprada' ? '#9600ff' : '#888', cursor: displayData.status.toLowerCase() === 'arrendable' ? 'not-allowed' : 'pointer', fontWeight: 'bold', letterSpacing: '1px', transition: 'background-color 0.2s ease', borderRadius: '4px' }}
            >
              {displayData.status.toLowerCase() === 'disponible' ? 'COMPRAR ASTRO' : displayData.status.toLowerCase() === 'comprada' ? 'ENTRAR / VISITAR' : 'ARRENDAR'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}