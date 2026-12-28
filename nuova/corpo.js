/* Figura muscolare fronte e retro: metà destra disegnata, metà sinistra specchiata. */
const BODY = {
  base: ['M100 8C112 8 119 18 118 32C117 46 109 57 100 57C91 57 83 46 82 32C81 18 88 8 100 8Z'],
  baseR: ['M100 55L110 53C110 63 113 69 121 74L100 80Z', 'M165 213C171 212 176 216 177 224C178 233 175 241 170 242C165 240 162 226 165 213Z',
    'M114 326C121 322 130 323 134 328C136 334 135 340 131 343C125 346 118 345 114 341C111 336 111 330 114 326Z', 'M118 414L131 414C135 422 141 428 141 433L118 434C116 427 117 420 118 414Z'],
  front: {
    trapezi: ['M112 65C118 72 128 76 139 79L122 82C116 78 112 72 112 65Z'],
    petto: ['M102 85C113 81 126 81 136 87C140 97 138 108 130 115C120 121 109 120 102 114Z'],
    deltoidi: ['M139 81C151 80 160 90 161 104C161 113 158 119 154 123C148 116 142 106 140 96Z'],
    bicipiti: ['M143 111C150 116 156 121 160 128C164 140 163 151 160 159C152 160 146 151 143 142C140 130 141 118 143 111Z'],
    avambracci: ['M148 161C154 165 160 165 165 160C172 172 175 190 174 209L165 212C158 196 150 178 148 161Z'],
    addome: ['M102 120C108 122 113 122 117 121L116 138L102 140Z', 'M102 144L116 142L115 158L102 161Z', 'M102 165L115 162L114 180L102 183Z', 'M102 187L113 184C112 202 107 215 102 221Z',
      'M121 121C127 119 132 117 135 113C137 130 132 150 131 166C131 180 135 192 137 202C128 206 121 208 117 211C119 190 119 160 121 121Z'],
    quadricipiti: ['M138 207C146 226 148 262 141 290C138 302 134 312 130 318C131 290 134 250 130 214Z', 'M127 215C131 250 128 290 126 320C119 318 114 310 113 298C112 270 112 246 115 222Z', 'M104 228L112 224C110 246 109 270 110 294C105 274 103 250 104 228Z'],
    polpacci: ['M113 346C121 350 128 350 133 345C140 361 139 380 130 411L119 411C112 388 109 364 113 346Z']
  },
  back: {
    trapezi: ['M101 62L109 64C112 74 124 78 137 81C126 90 117 100 111 116C108 128 104 138 101 146Z'],
    deltoidi: ['M140 82C151 81 160 90 161 104C161 113 158 119 154 122C146 117 136 108 126 98C130 90 134 85 140 82Z'],
    dorsali: ['M123 101C131 111 137 117 142 120C142 141 136 158 130 171C121 167 110 158 104 148C109 134 114 112 123 101Z'],
    tricipiti: ['M145 121C152 125 157 126 161 129C165 142 164 153 161 161C153 162 147 154 145 144Z'],
    avambracci: ['M148 162C154 166 160 166 165 161C172 172 175 190 174 209L165 212C158 196 150 178 148 162Z'],
    lombari: ['M101 153C109 163 119 171 128 176C128 186 130 192 133 198C122 195 110 198 101 204Z'],
    glutei: ['M101 209C112 200 128 200 137 206C145 220 145 238 138 247C126 254 110 252 101 244Z'],
    femorali: ['M104 253C109 256 115 257 120 257C121 280 120 302 117 321L113 321C107 300 103 276 104 253Z', 'M124 257C130 256 136 254 141 251C145 274 140 300 134 321L121 322C124 300 125 278 124 257Z'],
    polpacci: ['M113 334C117 331 121 331 123 332C122 352 121 372 120 390C116 384 113 376 112 366C110 354 110 344 113 334Z', 'M126 332C130 331 133 332 135 334C143 350 142 368 134 384C131 392 126 394 124 388C126 370 127 350 126 332Z', 'M118 394L130 394L129 411L119 411Z']
  }
};
const MUSC = { petto: 'Petto', dorsali: 'Dorsali', deltoidi: 'Spalle', trapezi: 'Trapezi', bicipiti: 'Bicipiti', tricipiti: 'Tricipiti', avambracci: 'Avambracci', addome: 'Addome', lombari: 'Lombari', quadricipiti: 'Quadricipiti', femorali: 'Femorali', glutei: 'Glutei', polpacci: 'Polpacci' };
/* Peso di ogni serie: 1 per il muscolo principale, 0,5 per chi aiuta. */
const EXM = [
  [/^(panca (piana|45)|push ?up)/i, { petto: 1, tricipiti: .5, deltoidi: .5 }], [/push ?back/i, { tricipiti: 1 }], [/pull ?up/i, { dorsali: 1, bicipiti: .5 }], [/face pull/i, { deltoidi: 1, trapezi: .5 }], [/^lento/i, { deltoidi: 1, tricipiti: .5 }],
  [/leg curl/i, { femorali: 1 }], [/stacco/i, { femorali: 1, glutei: .5, lombari: .5 }], [/squat|leg press|affond/i, { quadricipiti: 1, glutei: .5 }], [/calf/i, { polpacci: 1 }],
  [/reverse fly/i, { deltoidi: 1, trapezi: .5 }], [/pectoral|croci/i, { petto: 1 }], [/shoulder|military/i, { deltoidi: 1, tricipiti: .5 }], [/flession|panca (manubri|inclinata multi)|chest/i, { petto: 1, tricipiti: .5, deltoidi: .5 }],
  [/alzate/i, { deltoidi: 1 }], [/tirate al mento/i, { deltoidi: 1, trapezi: .5 }], [/curl/i, { bicipiti: 1, avambracci: .5 }], [/french|pushdown/i, { tricipiti: 1 }],
  [/^dip\b/i, { petto: 1, tricipiti: .5, deltoidi: .5 }], [/trazioni|lat machine/i, { dorsali: 1, bicipiti: .5 }], [/row|rematore/i, { dorsali: 1, trapezi: .5, bicipiti: .5 }], [/plank|crunch|addom/i, { addome: 1 }]
];
const muscOf = n => { const m = EXM.find(e => e[0].test(n)); return m ? m[1] : {}; };
function bodySvg(side, val, max) {
  const col = v => !v ? '' : `fill:var(--h${Math.min(4, Math.max(1, Math.ceil(v / max * 4)))})`;
  const both = p => `<path d="${p}"/><path d="${p}" transform="matrix(-1 0 0 1 200 0)"/>`;
  const heat = Object.entries(BODY[side]).filter(([k]) => val[k]).map(([k, ps]) => `<g style="${col(val[k])}">${ps.map(both).join('')}</g>`).join('');
  const all = Object.entries(BODY[side]).map(([k, ps]) => `<g class="mu ${val[k] ? 'on' : ''}" data-mu="${k}">${ps.map(both).join('')}</g>`).join('');
  return `<div class="fig"><svg class="glow" viewBox="20 4 160 434" aria-hidden="true">${heat}</svg><svg viewBox="20 4 160 434" role="img" aria-label="${side === 'front' ? 'Fronte' : 'Retro'}"><g class="bs">${BODY.base.map(p => `<path d="${p}"/>`).join('')}${BODY.baseR.map(both).join('')}</g><g class="gr">${all}</g><g class="heat">${heat}</g></svg><span>${side === 'front' ? 'Fronte' : 'Retro'}</span></div>`;
}
