// Stil-Test 3D: nur die ersten 4 Einstellungen von ../video.mjs, stumm.
import voll from '../video.mjs';
export default (Z) => { const v = voll(Z); return { ...v, szenen: v.szenen.slice(0, 4) }; };
