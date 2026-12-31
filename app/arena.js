// ---------- Fondo de la Arena (Obed 2026-12-22): de día o de noche según la hora del celular ----------
export const esDeDia = (h = new Date().getHours()) => h >= 7 && h < 19;
// Pone el coliseo de fondo en una pantalla completa (partida de un reto o sala en vivo)
export function fondoArena(s) { s?.classList.add('arena', esDeDia() ? 'a-dia' : 'a-noche'); }

document.head.insertAdjacentHTML('beforeend', `<style>
.sheet.arena.arena>div{background:var(--ar-f) center bottom/cover no-repeat #6b4423}
.sheet.a-dia{--ar-f:url(arena/dia.webp)}.sheet.a-noche{--ar-f:url(arena/noche.webp)}
.sheet.arena .jg{background:linear-gradient(120deg,#7c2d12,#b45309)}
.sheet.arena .ar-top{background:linear-gradient(120deg,#7c2d12,#b45309);margin:0 -16px 10px;padding-left:12px;padding-right:12px}.sheet.arena .ar-migas,.sheet.arena .ar-migas b{color:#fff}
.sheet.arena .jprog,.sheet.arena .jadnota,.sheet.arena .vv-num,.sheet.arena .vv-espera,.sheet.arena .vv-lee,.sheet.arena .vv-cita,.sheet.arena .ar-sub{color:#fff;background:#1a0f08b8;border-radius:12px;padding:3px 12px;width:fit-content;max-width:100%;margin-left:auto;margin-right:auto}
.sheet.arena .jprog:empty{display:none}
.sheet.arena .jetq,.sheet.arena .jintro b,.sheet.arena .jreg-t,.sheet.arena .ar-tit{color:#fff;text-shadow:0 2px 6px #000c,0 0 2px #000}
.sheet.arena .jreglas,.sheet.arena .aviso,.sheet.arena .jestudio{background:#1a0f08d9;color:#fff;border-radius:16px;padding-top:12px;padding-bottom:12px;padding-right:14px}
.sheet.arena .vv-jug{background:#1a0f08d9}.sheet.arena .vv-q{color:#fff;background:#1a0f08d9;border-radius:16px;padding:12px 14px}.sheet.arena .vv-barra{background:#1a0f08d9}
.sheet.arena .rf-l,.sheet.arena .rf-nota{background:#1a0f08d9}.sheet.arena .rf-l.g{background:linear-gradient(180deg,#854d0ef2,#2a1508f2)}.sheet.arena .rf-s{color:#fff!important}
.sheet.arena .rf-s,.sheet.arena .rf-t,.sheet.arena .rf-x{text-shadow:0 2px 6px #000c,0 0 2px #000}
.sheet.a-dia .jpistas li::marker{color:#3b1d0a}
</style>`);
