// All geometry is illustrative. Coordinates are pixels in the illustration.
const points = [
  [36, 696], [176, 631], [279, 675], [356, 579], [492, 624], [566, 545],
  [679, 582], [765, 514], [879, 640], [992, 561], [1084, 671], [1220, 589],
  [1310, 643], [1440, 608], [1524, 718],
]
const routes = [[0,3],[1,2],[2,5],[3,6],[4,7],[5,7],[6,8],[7,9],[8,11],[9,12],[10,11],[11,13],[12,14]]

export function Horizon() {
  return <div className="scene" aria-hidden="true">
    <img src="/horizon.webp" width="2400" height="1275" alt="" fetchPriority="high"/>
    <svg preserveAspectRatio="none" viewBox="0 0 1600 850" fill="none">
      <defs>
        <radialGradient id="bloom">
          <stop stopColor="#ecffff"/><stop offset=".12" stopColor="#77ffff"/>
          <stop offset=".4" stopColor="#25dccb" stopOpacity=".37"/><stop offset="1" stopColor="#25dccb" stopOpacity="0"/>
        </radialGradient>
      </defs>
      {routes.map(([a,b], i) => {
        const [x,y] = points[a], [endX,endY] = points[b]
        const curve = 'M'+x+' '+y+' Q'+(x+endX)/2+' '+(Math.min(y,endY)-(endX-x)*.35)+' '+endX+' '+endY
        return <g key={i}>
          <path d={curve} stroke="#85efef" opacity=".64" strokeWidth="1.35"/>
          <path d={curve} pathLength="100" className="signal" stroke="#efffff" strokeWidth="2.5" strokeLinecap="round"
             style={{animationDelay: -i*1.36+'s', animationDuration: (5+i%4)+'s'}}/>
        </g>
      })}
      {points.map(([cx,cy],i) => <g key={i} transform={'translate('+cx+' '+cy+')'}>
        <circle r={i%3 ? 19 : 27} fill="url(#bloom)"/><circle r={i%3 ? 3.3 : 4.4} fill="white"/>
        <circle r="10" opacity=".65" stroke="#86fffa" />
      </g>)}
    </svg>
  </div>
}

const range = (n: number) => Array.from({length:n},(_,i)=>i)

export function Spacecraft() {
  return <svg viewBox="0 0 820 610" aria-hidden="true" className="craft" fill="none" stroke="currentColor" strokeLinejoin="round">
    <defs>
      <linearGradient id="alloy" x2=".95" y2=".26">
        <stop stopColor="#172339"/><stop offset=".24" stopColor="#50687b"/><stop offset=".53" stopColor="#233951"/><stop offset="1" stopColor="#060f1f"/>
      </linearGradient>
      <linearGradient id="foil" x2=".5" y2="1">
        <stop stopColor="#316783"/><stop offset=".32" stopColor="#123753"/><stop offset="1" stopColor="#061422"/>
      </linearGradient>
      <pattern id="cell" width="21" height="17" patternUnits="userSpaceOnUse">
        <rect x="1" y="1" width="19" height="15" rx="2" stroke="#85c8df" strokeWidth=".7"/>
        <path d="M7 1V16M14 1V16" strokeWidth=".35" opacity=".6"/>
      </pattern>
      <g id="wing">
        <path d="M0 0H53M0 7H53M8 -4V11M14 -4V11M20 -4V11" strokeWidth="2"/>
        <path d="M30 3L58 -57V64L30 3L58 -14V20Z"/>
        <g transform="translate(55,-82)">
          {[0,1,2].map(i => <g key={i} transform={'translate('+i*89+' 0)'}>
            <rect width="88" height="174" fill="url(#foil)" strokeWidth="2"/>
            <rect x="2" y="2" width="84" height="170" fill="url(#cell)"/>
            <path d="M2 87H86M44 0V174" strokeWidth="1.4"/>
            {range(6).map(n=><path key={n} d={'M-2 '+(n*32+6)+'h6v5h-6z'} fill="#cdeeff"/>)}
          </g>)}
        </g>
      </g>
    </defs>
    <g transform="translate(410 305)">
      <g opacity=".28" stroke="#5facc7">
        <circle r="230"/><circle r="270" strokeDasharray="3 7" />
        <ellipse rx="425" ry="155" transform="rotate(-23)"/>
        <ellipse rx="353" ry="200" transform="rotate(38)" strokeDasharray="7 9"/>
        {range(40).map(i=><path key={i} transform={'rotate('+9*i+')'} d="M230 0h8"/>)}
      </g>
      <g transform="rotate(-22)">
        <use href="#wing" transform="translate(76 0) skewY(4) skewX(-26)"/>
        <use href="#wing" transform="translate(-60 -12) scale(-1 1) skewY(-4) skewX(-26)"/>
        <g strokeWidth="1.4">
          <path d="M-78 -84L-24 -117L110 -76L52 -42Z" fill="#4c6576"/>
          <path d="M-78 -84L52 -42V111L-78 67Z" fill="url(#alloy)"/>
          <path d="M52 -42L110 -76V75L52 111Z" fill="#071625"/>
          <g transform="translate(58 -36) skewY(-31)">
            <rect width="45" height="141" rx="3" fill="url(#foil)"/>
            {range(17).map(i=><path key={i} d={'M4 '+(6+i*8)+'h36'} opacity=".68"/>)}
          </g>
          <g transform="translate(-70 -74) skewY(18)">
            <rect width="114" height="134" fill="#102234"/>
            {range(6).map(i=><rect key={i} x={4+i%3*36} y={5+Math.floor(i/3)*65} width="32" height="58" fill="url(#alloy)"/>)}
            <path d="M0 63H114M12 63V84H64V132M0 69H114" stroke="#6efce8"/>
            {range(12).map(i=><path key={i} d={'M5 '+(8+i*10)+'h6m90 0h7'}/>)}
          </g>
          <path d="M-65 74L-17 152L41 111M-60 76L10 151L41 111M-2 96L10 151" />
          <g transform="translate(-17 137) rotate(19)">
            <path d="M-67 0Q0 -79 67 0Q0 22 -67 0" fill="url(#alloy)"/>
            <ellipse rx="67" ry="17" fill="#061624"/>
            <path d="M-62 0L0 68L60 -1M0 14V68M-6 66h12v12h-12z"/>
          </g>
          <path d="M-62 -93V-189m-4 3h12m-8 75l18 10m120 8v-55" />
          <g transform="translate(12 -91)">
            <path d="M-53 0V-83H53V0" fill="url(#alloy)"/>
            {range(7).map(i=><path key={i} d={'M-53 '+(-i*11)+'a53 19 0 0 0 106 0'}/>)}
            <ellipse cy="-83" rx="53" ry="21" fill="#0d1829"/>
            <ellipse cy="-83" rx="44" ry="17" stroke="#77edde"/>
            <ellipse cy="-83" rx="35" ry="12" fill="#000713"/>
          </g>
        </g>
      </g>
      <g stroke="#4bf2df" fill="#4bf2df">
        <circle cx="-240" cy="-100" r="3"/><circle cx="271" cy="32" r="3"/>
        <path d="M-332 -168h24m-12 -12v24M258 176h24m-12 -12v24" fill="none"/>
      </g>
    </g>
  </svg>
}

export function Threads() {
  return <svg aria-hidden="true" className="threads" viewBox="0 0 800 510" fill="none">
    {range(48).map(i=><path key={i} stroke="#4cdbec" opacity=".42"
      d={'M-60 '+(415+i*3)+' C 360 '+(360-i*6)+' 320 '+(65+i*2)+' 870 '+(40+i*4)}/>)}
    {range(44).map(i=><path key={i} stroke="#bedbff" opacity=".37"
      d={'M20 '+(45+i*1.7)+' C 370 '+(50+i*2)+' 330 '+(530-i*6)+' 950 '+(440-i*3.2)}/>)}
  </svg>
}
