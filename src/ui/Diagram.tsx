
const operators = ['<?php','if','[ ]','fn','{ }','$_','✓']
export function Diagram({module}:{module:number}) {
  return <svg className="blueprint" viewBox="0 0 360 236" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth=".85">
      <g opacity=".43" strokeDasharray="3 5">
        <path d="M12 145 288 7 M54 206 351 58 M12 60 308 208 M70 4 350 144 M180 0V236 M26 115H334"/>
        <path d="M76 71V167 M284 71V167 M180 125V222"/>
      </g>
      <g className="plate-base">
        {[165,135,105].map((y,i)=><g key={y} transform={'translate(180 '+y+')'}>
          <path d="M-104 0 0-52 104 0v5L0 57-104 5Z"/>
          <path d="M-104 0 0 52 104 0M0 52v5"/>
          {Array.from({length:6},(_,n)=><path key={n} d={i===1?'M'+(30+n*8)+' '+(37-n*4)+'l8 -4':'M-'+(26+n*8)+' '+(36-n*4)+'v-5'} />)}
        </g>)}
      </g>
      <path d="M76 71 180 19l104 52v7L180 130 76 78Z" fill="var(--trace-side)"/>
      <path d="M76 71 180 19l104 52-104 52Z" fill="var(--trace-top)"/>
      <path d="M180 123v7M76 105 36 125v27M284 105l36-18V54M241 161l30 15h38M117 144l-33 17H56"/>
      <g fill="currentColor">
        <circle cx="36" cy="152" r="2.8"/><circle cx="320" cy="54" r="2.8"/><circle cx="309" cy="176" r="2.8"/><circle cx="56" cy="161" r="2.5"/>
      </g>
    </g>
    <text textAnchor="middle" transform="matrix(.98 .49 -.98 .49 180 71)" y="10" fontSize={module===0?32:46} fontWeight="680" letterSpacing="-2" fill="var(--trace-ink)">{operators[module]}</text>
  </svg>
}
