import type { Register, ThemeSetArgs } from 'claude-code'

// Built once at load: a seeded field of stars, so the scene is the same each time.
const W = 1600
const H = 1000

function buildScene(): string {
  let seed = 7

  const rand = (): number => {
    seed = (seed * 16807) % 2147483647

    return seed / 2147483647
  }

  const stars: string[] = []

  for (let i = 0; i < 170; i++) {
    const x = Math.round(rand() * W)
    // More stars toward the top of the sky.
    const y = Math.round(Math.pow(rand(), 1.4) * H)
    const big = rand() > 0.88
    const r = big ? (1.5 + rand() * 0.9).toFixed(1) : (0.5 + rand() * 0.8).toFixed(1)
    const base = (0.45 + rand() * 0.45).toFixed(2)
    const tone = rand() > 0.8 ? '#cdd6ff' : rand() > 0.85 ? '#ffe9c9' : '#ffffff'
    const cls = `t${i % 6}`

    stars.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${tone}" opacity="${base}" class="${cls}"/>`)
  }

  // Shooting stars: each crosses the sky in about a second, then waits.
  const meteor = (id: string, x: number, y: number): string =>
    `<g class="${id}" opacity="0"><line x1="${x}" y1="${y}" x2="${x + 170}" y2="${y - 100}" stroke="url(#trail)" stroke-width="2" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="2" fill="#ffffff"/></g>`

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">`,
    '<defs>',
    '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">',
    '<stop offset="0" stop-color="#050820"/>',
    '<stop offset="0.45" stop-color="#0f1640"/>',
    '<stop offset="0.8" stop-color="#22174d"/>',
    '<stop offset="1" stop-color="#341a5a"/>',
    '</linearGradient>',
    '<radialGradient id="nebA" cx="0.5" cy="0.5" r="0.5">',
    '<stop offset="0" stop-color="#6b3fa8" stop-opacity="0.28"/>',
    '<stop offset="1" stop-color="#6b3fa8" stop-opacity="0"/>',
    '</radialGradient>',
    '<radialGradient id="nebB" cx="0.5" cy="0.5" r="0.5">',
    '<stop offset="0" stop-color="#2f5fb8" stop-opacity="0.22"/>',
    '<stop offset="1" stop-color="#2f5fb8" stop-opacity="0"/>',
    '</radialGradient>',
    '<linearGradient id="trail" x1="0" y1="0" x2="1" y2="0">',
    '<stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/>',
    '<stop offset="1" stop-color="#b9c6ff" stop-opacity="0"/>',
    '</linearGradient>',
    '</defs>',
    '<style>',
    '.t0,.t1,.t2,.t3,.t4,.t5{animation:tw 5s ease-in-out infinite;transform-box:fill-box;transform-origin:center}',
    '.t1{animation-duration:6.5s;animation-delay:-2s}',
    '.t2{animation-duration:4.2s;animation-delay:-1s}',
    '.t3{animation-duration:7.4s;animation-delay:-3.5s}',
    '.t4{animation-duration:5.6s;animation-delay:-4.4s}',
    '.t5{animation-duration:8.2s;animation-delay:-6s}',
    '@keyframes tw{0%,100%{opacity:0.9}50%{opacity:0.25}}',
    '.neb{animation:drift 60s ease-in-out infinite alternate}',
    '@keyframes drift{from{transform:translate(0,0)}to{transform:translate(-40px,20px)}}',
    '.m1{animation:fall 14.2s linear infinite;animation-delay:4s}',
    '.m2{animation:fall 19.2s linear infinite;animation-delay:11s}',
    '.m3{animation:fall 24.2s linear infinite;animation-delay:17s}',
    '@keyframes fall{0%{opacity:0;transform:translate(0,0)}1%{opacity:1}5%{opacity:0;transform:translate(-420px,250px)}100%{opacity:0;transform:translate(-420px,250px)}}',
    '</style>',
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>`,
    '<g class="neb">',
    '<ellipse cx="1250" cy="760" rx="520" ry="300" fill="url(#nebA)"/>',
    '<ellipse cx="300" cy="300" rx="480" ry="260" fill="url(#nebB)"/>',
    '<ellipse cx="820" cy="520" rx="700" ry="160" fill="url(#nebA)" transform="rotate(-18 820 520)"/>',
    '</g>',
    stars.join(''),
    meteor('m1', 1350, 160),
    meteor('m2', 600, 110),
    meteor('m3', 1500, 380),
    '</svg>',
  ].join('')
}

const SCENE = buildScene()

const LOOK: ThemeSetArgs = {
  // Sky everywhere: every panel is a light veil in the app's own panel color,
  // so the chat list stays close to its original color.
  backdrop: { scene: 'nachthimmel', glass: { blur: 8, opacity: 0.28 } },
  overrideColorScheme: 'dark',
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    if (e.props.scene !== 'nachthimmel') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Ein dunkelblauer bis violetter Nachthimmel mit funkelnden Sternen und gelegentlichen Sternschnuppen" isInteractive />
  })
}
