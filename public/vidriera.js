// Fachada del almacén dibujada en SVG. Las luces se prenden al entrar con la cuenta.
export function vidriera(apps) {
  const caja = (a, x, y, r) => {
    const img = a.icono ? `<image href="${a.icono}" x="2" y="2" width="30" height="30" preserveAspectRatio="xMidYMid slice"/>`
      : `<rect x="2" y="2" width="30" height="30" fill="#1d2633"/><text x="17" y="24" text-anchor="middle" font-family="Cinzel" font-size="18" fill="#D4AF37">${a.monograma || a.nombre[0]}</text>`;
    return `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M34 0 l6 -5 v30 l-6 5z" fill="#2a1d10"/><path d="M0 0 l6 -5 h34 l-6 5z" fill="#4a3520"/><rect width="34" height="34" fill="#0d0d0d"/>${img}<rect width="34" height="34" fill="none" stroke="#000" stroke-opacity=".5"/></g>`;
  };
  const vis = apps.filter((a) => a.modelo !== 'pronto').slice(0, 8);
  const fila1 = vis.slice(0, 4).map((a, i) => caja(a, 48 + i * 50, 214, [-2, 1.5, -1, 2][i])).join('');
  const fila2 = vis.slice(4, 8).map((a, i) => caja(a, 58 + i * 50, 300, [1, -2, 2, -1][i])).join('');
  const rayas = Array.from({length: 9}, (_, i) => { const t0 = 20 + i * 40, b0 = 4 + i * 43.6; return `<path d="M${t0} 42 L${t0 + 20} 42 L${b0 + 21.8} 108 L${b0} 108 Z" fill="${i % 2 ? '#0e0c0a' : '#D4AF37'}"/>`; }).join('');
  const ondas = Array.from({length: 18}, (_, i) => `<path d="M${4 + i * 21.8} 108 q10.9 16 21.8 0 z" fill="${Math.floor(i / 2) % 2 ? '#0e0c0a' : '#D4AF37'}"/>`).join('');
  const baldosas = Array.from({length: 11}, (_, i) => `<path d="M${200 + (i - 5) * 22} 452 L${200 + (i - 5) * 52} 520" stroke="#000" stroke-opacity=".35"/>`).join('');
  return `<svg class="fachada" viewBox="0 0 400 520" role="img" aria-label="Fachada del almacén DOM Store">
  <defs>
    <filter id="rug" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>
    <filter id="revoque"><feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" seed="9"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .42  0 0 0 0 .33  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="vetas"><feTurbulence type="fractalNoise" baseFrequency=".02 .6" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .06  0 0 0 0 .02  0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    <filter id="brillo" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter>
    <clipPath id="vidrio"><rect x="36" y="138" width="216" height="246"/></clipPath>
    <clipPath id="vpuerta"><rect x="294" y="168" width="64" height="120"/></clipPath>
  </defs>
  <rect width="400" height="520" fill="#1a1612"/><rect width="400" height="520" fill="#1a1612" filter="url(#revoque)"/>
  <rect y="0" width="400" height="30" fill="#0c0a08"/><path d="M0 30h400" stroke="#D4AF37" stroke-width="1.5" filter="url(#rug)"/>
  <rect x="0" y="420" width="400" height="32" fill="#231a12"/><rect x="0" y="420" width="400" height="32" fill="#231a12" filter="url(#vetas)"/>

  <!-- vidriera -->
  <g filter="url(#rug)"><rect x="26" y="128" width="236" height="266" fill="#3a2714"/><rect x="26" y="128" width="236" height="266" fill="#3a2714" filter="url(#vetas)"/>
    <rect x="35.5" y="137.5" width="217" height="247" fill="none" stroke="#D4AF37" stroke-width="1"/></g>
  <g clip-path="url(#vidrio)">
    <rect x="36" y="138" width="216" height="246" fill="#0b0f12"/>
    <g class="adentro">
      <rect x="36" y="138" width="216" height="246" fill="#2a2016" fill-opacity=".55"/>
      <circle class="luz" cx="96" cy="190" r="70" fill="#ffcf7a" fill-opacity=".55" filter="url(#brillo)"/>
      <circle class="luz" cx="196" cy="190" r="70" fill="#ffcf7a" fill-opacity=".55" filter="url(#brillo)"/>
    </g>
    <path d="M96 138v26M196 138v26" stroke="#111" stroke-width="1.2"/>
    <path d="M86 172 q10 -14 20 0z M186 172 q10 -14 20 0z" fill="#1a1a1a"/><circle class="foco" cx="96" cy="174" r="4.5" fill="#3a3326"/><circle class="foco" cx="196" cy="174" r="4.5" fill="#3a3326"/>
    ${fila1}<rect x="40" y="248" width="208" height="7" fill="#5a3e22"/><rect x="40" y="255" width="208" height="3" fill="#000" opacity=".5"/>
    ${fila2}<rect x="40" y="334" width="208" height="7" fill="#5a3e22"/><rect x="40" y="341" width="208" height="3" fill="#000" opacity=".5"/>
    <g class="dorado"><text x="144" y="370" text-anchor="middle" font-family="Cinzel" font-size="27" fill="#D4AF37" stroke="#7a5f0e" stroke-width=".6" letter-spacing="1">DOM Store</text>
    <text x="144" y="381" text-anchor="middle" font-family="Montserrat" font-weight="700" font-size="6.5" letter-spacing="3" fill="#E8C766">ALMACÉN DE APPS · MENDOZA</text></g>
    <path d="M60 138 L120 138 L50 384 L36 384 L36 210z" fill="#fff" opacity=".035"/><path d="M170 138 L190 138 L120 384 L100 384z" fill="#fff" opacity=".03"/>
  </g>

  <!-- puerta -->
  <g filter="url(#rug)"><rect x="284" y="150" width="84" height="270" fill="#3a2714"/><rect x="284" y="150" width="84" height="270" fill="#3a2714" filter="url(#vetas)"/>
    <rect x="294" y="300" width="64" height="108" fill="none" stroke="#24170b" stroke-width="2"/><circle cx="350" cy="296" r="3.5" fill="#D4AF37"/></g>
  <g clip-path="url(#vpuerta)"><rect x="294" y="168" width="64" height="120" fill="#0b0f12"/><rect class="adentro" x="294" y="168" width="64" height="120" fill="#ffcf7a" fill-opacity=".1"/><circle class="luz" cx="326" cy="200" r="40" fill="#ffcf7a" fill-opacity=".3" filter="url(#brillo)"/></g>
  <rect x="293.5" y="167.5" width="65" height="121" fill="none" stroke="#D4AF37" stroke-width="1" filter="url(#rug)"/>
  <g class="cartel-abierto"><path d="M314 172 L326 186 L338 172" fill="none" stroke="#8d8676" stroke-width=".8"/><circle cx="326" cy="172" r="1.4" fill="#8d8676"/>
    <rect x="304" y="186" width="44" height="17" rx="2" fill="#efe6cf" filter="url(#rug)"/><text x="326" y="198" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="7.5" letter-spacing="1.2" fill="#8a1f16">ABIERTO</text></g>

  <!-- toldo -->
  <g filter="url(#rug)">${rayas}${ondas}<path d="M20 42 H380" stroke="#000" stroke-width="3" stroke-opacity=".5"/>
    <path d="M20 42 L380 42 L396 108 L4 108Z" fill="#000" opacity=".12"/><path d="M4 108 L396 108" stroke="#000" stroke-opacity=".25"/></g>
  <path d="M10 36 H390" stroke="#2a2a2a" stroke-width="5" stroke-linecap="round"/>

  <!-- vereda -->
  <rect y="452" width="400" height="68" fill="#2b2824"/><rect y="452" width="400" height="68" fill="#2b2824" filter="url(#revoque)"/>${baldosas}
  <path d="M0 470 H400 M0 492 H400" stroke="#000" stroke-opacity=".3"/><rect y="452" width="400" height="4" fill="#000" opacity=".4"/>
  <ellipse class="adentro charco" cx="150" cy="470" rx="150" ry="34" fill="#ffcf7a" fill-opacity=".16" filter="url(#brillo)"/><ellipse class="adentro charco" cx="326" cy="462" rx="40" ry="14" fill="#ffcf7a" fill-opacity=".12" filter="url(#brillo)"/>
  <rect class="noche" width="400" height="520" fill="#04060c"/>
</svg>`;
}
