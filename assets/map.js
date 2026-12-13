// An explanatory street diagram in oblique projection, independent of the experiment footage.
(() => {
  const diagram = document.querySelector('#city');
  const building = ([x,y,w,d,h]) => {
    const z = h * 0.9;
    return `<g transform="translate(${x} ${y})" stroke="#b9cce8" stroke-width=".8" stroke-linejoin="round">
      <path d="M0 0h${w}v${d}h${-w}Z" fill="#ccdaf1" opacity=".45" transform="translate(-9 5)"/>
      <path d="M0 0v${d}l${h} ${-z}v${-d}Z" fill="#e1ecfc"/>
      <path d="M0 ${d}h${w}l${h} ${-z}h${-w}Z" fill="#cfdef5"/>
      <g transform="translate(${h} ${-z})">
        <rect width="${w}" height="${d}" fill="#fff"/>
        <rect x="5" y="5" width="${w-10}" height="${d-10}" fill="#f8fbff" stroke-width=".6"/>
      </g>
    </g>`;
  };
  const blocks = [
    [-530,-280,104,103,34],[-412,-320,132,143,78],[-251,-275,91,81,42],
    [-326,-464,132,130,93],[-610,-475,172,121,43],[-455,-468,106,126,50],
    [146,-278,95,108,42],[263,-304,104,134,68],[145,-455,95,150,32],
    [395,-266,120,92,39],[557,-360,115,185,70],
    [154,189,88,87,42],[262,180,171,118,28],[463,228,99,80,52],
    [154,307,90,139,32],[274,335,109,107,46],
    [-408,221,127,96,29],[-258,207,85,111,27],[-480,381,185,76,23],
    [-281,370,107,122,42],[-554,510,125,165,66]
  ];
  const edges = [
    'M-782 173C-617 134 -613 -128 -371 -128H-185Q-98 -128 -98 -215V-600',
    'M98 -600V-204Q98 -128 178 -128H312C490 -128 538 -14 830 -14',
    'M803 242C514 242 490 128 311 128H165Q98 128 98 196V690',
    'M-98 690V211Q-98 128 -182 128H-360C-510 128 -497 320 -690 421'
  ];
  const lanes = [
    'M-755 235C-589 194 -590 -64 -371 -64H-148',
    'M-736 297C-568 253 -574 0 -371 0H-148',
    'M-712 357C-542 286 -536 64 -366 64H-148',
    'M148 -64H312C490 -64 536 50 830 50',
    'M148 0H312C490 0 532 114 830 114',
    'M148 64H312C490 64 528 178 830 178',
    ...[-49,0,49].flatMap(x=>[`M${x} -590V-180`,`M${x} 180V700`])
  ];
  const lines = list => list.map(d=>`<path d="${d}"/>`).join('');
  const crossing = (x,angle,span) => `<g transform="rotate(${angle}) translate(${x} ${-span/2})">
    <rect x="-15" y="0" width="30" height="${span}" rx="3" fill="url(#stripes)" stroke="#ff9926" stroke-width="2"/>
    ${[-15,15].map(a=>[0,span].map(b=>`<circle cx="${a}" cy="${b}" r="3.1" fill="white" stroke="#ff9926" stroke-width="1.9"/>`).join('')).join('')}
  </g>`;
  const layer = (key,array,spacing) => `<g class="layer ${key}" data-map="${key}">
    <g stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <g opacity=".10" stroke-width="10">${lines(array)}</g>
      <g stroke-width="2.7" data-spacing="${spacing}">${lines(array)}</g>
    </g>
  </g>`;
  diagram.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 680" aria-hidden="true" fill="none">
    <defs>
      <pattern id="mesh" width="55" height="55" patternUnits="userSpaceOnUse">
        <path d="M55 0H0V55" stroke="#bacfea" stroke-width="1"/>
        <path d="M-4 0H4M0 -4V4M55 51V55H51M51 0H55V4M0 51V55H4" stroke="#96b4dc" stroke-width="1.2"/>
      </pattern>
      <pattern id="stripes" width="31" height="12" patternUnits="userSpaceOnUse">
        <path d="M-3 6H34" stroke="#ffad36" stroke-width="6.5"/>
      </pattern>
      <linearGradient id="pavement" x2="1" y2="1">
        <stop stop-color="#e8f0ff"/><stop offset=".5" stop-color="#d7e6ff"/><stop offset="1" stop-color="#e1edff"/>
      </linearGradient>
      <linearGradient id="trace" gradientUnits="userSpaceOnUse" x1="-540" y1="110" x2="-231" y2="32">
        <stop stop-color="#2862ff" stop-opacity=".03"/><stop offset="1" stop-color="#336dff" stop-opacity=".42"/>
      </linearGradient>
      <radialGradient id="sweep">
        <stop stop-color="#2165ff" stop-opacity=".04"/><stop offset=".88" stop-color="#2165ff" stop-opacity=".14"/>
        <stop offset="1" stop-color="#2165ff" stop-opacity=".24"/>
      </radialGradient>
    </defs>
    <g transform="matrix(.9 -.46 .81 .54 535 242)">
      <rect x="-1150" y="-900" width="2300" height="1800" fill="url(#mesh)" opacity=".8"/>
      <g fill="none" stroke="#c3d4ef" stroke-width="1.2">
        <path d="M-715 -160H-181Q-128 -160 -128 -225V-688M125 -690V-222Q125 -155 185 -155H530M-128 800V225Q-128 164 -180 164H-340Q-423 164 -470 237L-735 580M124 654V211Q124 160 178 160H330L619 197"/>
        <path d="M-820 -327H-129M-272 -160V-678M-131 341H-536M119 315H664M119 -319H720"/>
      </g>
      <g opacity=".78">${blocks.map(building).join('')}</g>
      <path d="${edges.join(' ').replaceAll(' M',' L')}Z" fill="url(#pavement)" opacity=".86"/>
      <g stroke="#fff" opacity=".96" stroke-width="16">${lines(edges)}</g>
      <g stroke="#a5bee3" stroke-width=".85">${lines(edges)}</g>
      <g stroke="#fff" stroke-width="4" stroke-dasharray="22 17">${lines(lanes)}</g>
      <g stroke="#fff" stroke-width="3" stroke-dasharray="7 11">
        <path d="M-130 0H128M0 160V-160M-130 -64Q-49 -64 -49 -160M130 64Q49 64 49 160"/>
      </g>
      <g stroke="#ffffff" stroke-width="4"><path d="M-153 4V119M153 -4V-119M-90 -185H-3M90 185H3"/></g>
      <path d="M-630 267C-542 176 -534 32 -371 32H-240" stroke="url(#trace)" stroke-width="52"/>
      <g transform="translate(-240 32)">
        <circle r="143" fill="url(#sweep)" stroke="#679dfa" stroke-width="1.2"/>
        <circle r="108" stroke="#8ab4ff" stroke-width="1" stroke-dasharray="4 5"/>
        <circle r="72" stroke="#fff" stroke-width="1.8"/>
        <circle r="143" class="scan" stroke="#3c80ff" stroke-width="2.2"/>
      </g>
      ${layer('boundary',edges,67)}
      ${layer('divider',lanes,77)}
      <g class="layer" data-map="crossing">
        ${crossing(123,0,228)}${crossing(123,180,228)}
        ${crossing(155,90,170)}${crossing(155,270,170)}
      </g>
    </g>
  </svg>`;
  // Draw the vertices in screen coordinates to keep each one circular.
  diagram.querySelectorAll('[data-spacing]').forEach(g=>{
    const dots = [];
    for(const path of g.children){
      const length=path.getTotalLength(), count=Math.ceil(length/Number(g.dataset.spacing));
      for(let i=0;i<=count;i++){
        const {x,y}=path.getPointAtLength(i*length/count);
        dots.push(`<circle cx="${(.9*x+.81*y+535).toFixed(1)}" cy="${(-.46*x+.54*y+242).toFixed(1)}" r="3.6"/>`);
      }
    }
    const key=g.closest('[data-map]').dataset.map;
    diagram.firstChild.insertAdjacentHTML('beforeend',`<g class="layer ${key}" data-map="${key}" fill="white" stroke="currentColor" stroke-width="2.1">${dots.join('')}</g>`);
  });
  document.querySelectorAll('[data-layer]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const show = btn.getAttribute('aria-pressed') === 'false';
      btn.setAttribute('aria-pressed',String(show));
      diagram.querySelectorAll('[data-map="'+btn.dataset.layer+'"]').forEach(g=>g.classList.toggle('muted',!show));
    });
  });
})();
