import { useEffect, useId, useRef } from 'react'

export type SymbolName = 'eye' | 'star' | 'moon' | 'sun' | 'diamond' | 'cards' | 'book' | 'arrow' | 'chevron' | 'close' | 'menu' | 'download' | 'calendar'

export function Symbol({ name, size = 24 }: { name: SymbolName; size?: number }) {
  const symbols: Record<SymbolName, React.ReactNode> = {
    eye: <><path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="2.7"/><path d="M12 1v3m0 16v3M4 4l2 2m12 12 2 2m0-16-2 2M6 18l-2 2"/></>,
    star: <path d="M12 1c.6 7.8 3.2 10.4 11 11-7.8.6-10.4 3.2-11 11C11.4 15.2 8.8 12.6 1 12 8.8 11.4 11.4 8.8 12 1Z"/>,
    moon: <><path d="M16 2a10 10 0 1 0 6 15A9 9 0 0 1 16 2Z"/><path d="M19 4v6m-3-3h6"/></>,
    sun: <><circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4.2 4.2 7 7m10 10 2.8 2.8m0-15.6L17 7M7 17l-2.8 2.8"/></>,
    diamond: <><path d="m12 1 11 11-11 11L1 12Z"/><path d="m12 5 7 7-7 7-7-7Z"/><path d="M12 8v8m-4-4h8"/></>,
    cards: <><rect x="6.5" y="2" width="12" height="19" rx=".5" transform="rotate(12 12 12)"/><path d="m4 4-2 15 11 3m.1-15 2.8 5.1-4.1 4.4-2.8-5.1Z"/></>,
    book: <><path d="M12 21c-3-2.2-6.8-2.5-10-1V4c3.2-1.5 7-1.2 10 1 3-2.2 6.8-2.5 10-1v16c-3.2-1.5-7-1.2-10 1Zm0 0V5"/><path d="M5 8c1.5-.2 2.8 0 4 .5m-4 3c1.5-.2 2.8 0 4 .5m6-3.5c1.2-.5 2.5-.7 4-.5m-4 4c1.2-.5 2.5-.7 4-.5"/></>,
    arrow: <path d="M2 12h19m-7-7 7 7-7 7"/>,
    chevron: <path d="m5 9 7 7 7-7"/>,
    close: <path d="m5 5 14 14M5 19 19 5"/>,
    menu: <path d="M3 6h18M3 12h18M3 18h18"/>,
    download: <path d="M12 2v14m-5-5 5 5 5-5M3 17v5h18v-5"/>,
    calendar: <><rect x="3" y="5" width="18" height="16"/><path d="M3 10h18M8 3v4m8-4v4m-4 6 2.5 2.5L12 18l-2.5-2.5Z"/></>,
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round">{symbols[name]}</svg>
}

const spokes = Array.from({ length: 120 }, (_, i) => i * 3)
const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
const points = (count: number, radius: number, start = 0) => Array.from({ length: count }, (_, i) => {
  const a = (i * 360 / count + start) * Math.PI / 180
  return [300 + Math.cos(a) * radius, 300 + Math.sin(a) * radius]
})
const polygon = (count: number, radius: number, start: number) => points(count, radius, start).map((point) => point.join(',')).join(' ')

export function Astrolabe({ className = '', variant = 'diagram' }: { className?: string; variant?: 'diagram' | 'hero' }) {
  const id = useId()
  const illustration = useRef<SVGSVGElement>(null)
  useEffect(() => {
    const diagram = illustration.current
    if (!diagram || !('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => diagram.classList.toggle('motion-offscreen', !entry.isIntersecting))
    observer.observe(diagram)
    return () => observer.disconnect()
  }, [])
  const hero = variant === 'hero'
  return <svg ref={illustration} className={'astrolabe ' + className} viewBox="0 0 600 600" aria-hidden="true">
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor="currentColor" stopOpacity=".1"/>
        <stop offset=".78" stopColor="currentColor" stopOpacity=".025"/>
        <stop offset="1" stopColor="currentColor" stopOpacity="0"/>
      </radialGradient>
    </defs>
    <circle cx="300" cy="300" r="299" fill={'url(#' + id + ')'}/>
    <g fill="none" stroke="currentColor" strokeWidth=".7">
      <g opacity=".35" className="astro-drawing">
        <path d="M300 6v588M6 300h588M87 87l426 426m0-426L87 513" strokeDasharray="3 6"/>
        <rect x="116" y="116" width="368" height="368" transform="rotate(45 300 300)"/>
        <circle cx="300" cy="300" r="275" strokeDasharray="1 5"/>
        <circle cx="300" cy="300" r="282"/>
        <path d="M300 6l4 9-4 9-4-9Zm0 570 4 9-4 9-4-9ZM6 300l9-4 9 4-9 4Zm570 0 9-4 9 4-9 4Z" fill="currentColor"/>
      </g>
      <g className="astro-outer">
        <circle cx="300" cy="300" r="258" opacity=".8"/>
        <circle cx="300" cy="300" r="251" opacity=".48"/>
        <circle cx="300" cy="300" r="238" opacity=".22"/>
        {spokes.map((angle, i) => <path key={angle} d={'M300 49v' + (i % 5 === 0 ? 12 : 5)} opacity={i % 5 === 0 ? '.87' : '.42'} transform={'rotate(' + angle + ' 300 300)'}/>)}
        {points(12, 223, -90).map(([x, y], i) => <text key={i} x={x} y={y} dominantBaseline="central" textAnchor="middle" fill="currentColor" stroke="none" fontFamily="Cinzel Variable, serif" fontSize="12" opacity=".9">{numerals[i]}</text>)}
        <circle cx="300" cy="300" r="205" opacity=".64"/>
        <circle cx="300" cy="300" r="197" strokeDasharray="1 4" opacity=".53"/>
      </g>
      <g className="astro-inner">
        <polygon points={polygon(3, 204, -90)} opacity=".45"/>
        <polygon points={polygon(3, 204, 90)} opacity=".45"/>
        <polygon points={polygon(4, 204, -90)} opacity=".32"/>
        <circle cx="300" cy="300" r="176" opacity=".26"/>
        <circle cx="300" cy="300" r="149" opacity=".39"/>
        <circle cx="300" cy="300" r="119" opacity=".29" strokeDasharray="2 6"/>
        {points(8, 176, -90).map(([x, y], i) => <g key={i} transform={'translate(' + x + ' ' + y + ')'}><circle r="9" fill="var(--obsidian)"/><path d={i % 2 ? 'M0-4A4 4 0 1 0 4 2 4 4 0 0 1 0-4Z' : 'M0-5v10m-5-5h10m-8-3 6 6m0-6-6 6'}/></g>)}
      </g>
      {!hero && <g className="astro-core">
        <ellipse cx="300" cy="300" rx="125" ry="54" transform="rotate(-32 300 300)" opacity=".48"/>
        <ellipse cx="300" cy="300" rx="125" ry="54" transform="rotate(32 300 300)" opacity=".48"/>
        <path d="M226 300q74-79 148 0-74 79-148 0ZM300 229l44 71-44 71-44-71Z" strokeWidth="1.4"/>
        <circle cx="300" cy="300" r="21"/><circle cx="300" cy="300" r="10" fill="currentColor" opacity=".65"/>
      </g>}
    </g>
  </svg>
}

export function Divider() {
  return <div className="ornament-divider" aria-hidden="true"><span/><Symbol name="diamond" size={12}/><span/></div>
}
