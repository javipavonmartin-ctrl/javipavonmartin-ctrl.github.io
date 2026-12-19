// Brobox Brothers — texts. Spanish and English now; the other 12 languages are added before release.
const S = {
  es: { level:'Nivel', play:'JUGAR', worlds:'Mundos', neoTip:'Neo: ¡doble salto!', rioTip:'Rio: ¡rompe cajas con el puño!', needRio:'¡Cajas! Cambia a Rio para romperlas', needNeo:'¡Muy alto! Cambia a Neo para el doble salto', again:'¡Otra vez! Tú puedes', fell:'¡Uy! De vuelta', gem:'¡Gema conseguida!', great:['¡Genial!','¡Increíble!','¡Bravo!','¡Lo lograste!'], day:'Día', daily:'Premio diario', dailyText:'¡Vuelve mañana para ganar más!', ok:'¡Recoger!', next:'SIGUIENTE', again2:'REPETIR', map:'MAPA', pause:'Pausa', resume:'SEGUIR', quit:'SALIR AL MAPA', jump:'SALTAR', swap:'CAMBIAR', punch:'PUÑO', tagline:'Dos hermanos. Ocho mundos. ¡Una gran aventura!', loading:'Cargando…' },
  en: { level:'Level', play:'PLAY', worlds:'Worlds', neoTip:'Neo: double jump!', rioTip:'Rio: smash crates!', needRio:'Crates! Switch to Rio to smash them', needNeo:'Too high! Switch to Neo to double jump', again:'Try again! You can do it', fell:'Oops! Back you go', gem:'Gem collected!', great:['Great!','Amazing!','Awesome!','You did it!'], day:'Day', daily:'Daily reward', dailyText:'Come back tomorrow for more!', ok:'Collect!', next:'NEXT', again2:'REPLAY', map:'MAP', pause:'Paused', resume:'RESUME', quit:'BACK TO MAP', jump:'JUMP', swap:'SWAP', punch:'PUNCH', tagline:'Two brothers. Eight worlds. One big adventure!', loading:'Loading…' },
};
const pick = () => { const l = (navigator.language||'en').slice(0,2).toLowerCase(); return S[l] ? l : 'en'; };
const L = pick();
document.documentElement.lang = L;
export function t(k){ return (S[L] && S[L][k]) ?? S.en[k] ?? k; }
export const langName = L;
export function applyTexts(){ for(const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t); }
applyTexts();
