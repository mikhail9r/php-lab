import type { modules } from '../course/types.ts'

const symbols = {
  terminal: <>
    <rect x="3" y="5" width="22" height="18" rx="4" fill="currentColor" fillOpacity=".08"/>
    <path d="m8 10 4 4-4 4m7 0h5"/>
  </>,
  workflow: <>
    <path d="M8 9v9a3 3 0 0 0 3 3h7M12 7h3a5 5 0 0 1 5 5v4"/>
    <rect x="4" y="3" width="8" height="8" rx="2.5" className="facet"/>
    <rect x="16" y="17" width="8" height="8" rx="2.5"/>
  </>,
  layers: <>
    <path d="m3 9 11-6 11 6-11 6z" className="facet"/>
    <path d="m3 14 11 6 11-6M3 19l11 6 11-6"/>
  </>,
  function: <>
    <path d="M10 3c-3 0-3.5 2-3.5 4v3q0 4-4 4 4 0 4 4v3c0 2 .5 4 3.5 4M18 3c3 0 3.5 2 3.5 4v3q0 4 4 4-4 0-4 4v3c0 2-.5 4-3.5 4"/>
    <path d="m15.6 10-3.2 8" strokeOpacity=".7"/>
  </>,
  box: <>
    <path d="m14 2 10.4 6v12L14 26 3.6 20V8zM14 14v12"/>
    <path d="M3.6 8 14 2l10.4 6L14 14Z" className="facet"/>
    <path d="M14 14v12l10.4-6V8Z" fill="currentColor" fillOpacity=".1" stroke="none"/>
  </>,
  globe: <>
    <circle cx="14" cy="14" r="11"/>
    <ellipse cx="14" cy="14" rx="5" ry="11" className="facet"/>
    <path d="M3 14h22"/>
  </>,
  flag: <>
    <path d="M6 25V5"/>
    <path d="M6 5c7-5 10 5 17 0v12c-7 5-10-5-17 0Z" className="facet"/>
  </>
}

export function ModuleMark({name, size=26}:{name:typeof modules[number]['icon']; size?:number}) {
  return <svg className="module-mark" width={size} height={size} viewBox="0 0 28 28" fill="none"
    stroke="currentColor" strokeWidth="1.85" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
    {symbols[name]}
  </svg>
}
