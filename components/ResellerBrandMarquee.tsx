'use client';
import Link from 'next/link';
import {useState} from 'react';
import {Pause,Play} from 'lucide-react';

const externalLogos:Record<string,string>={
  "venezia": "https://www.venezia.ma/images/venezia-logo.png",
  "techvision": "https://images.digitronics.ma/brands/techvision.webp",
  "elexia": "https://images.digitronics.ma/brands/elexia.webp",
  "kenz": "https://images.digitronics.ma/brands/kenz-mark.webp",
  "goldenstar": "https://images.digitronics.ma/brands/golden-star.webp",
  "ariston": "https://images.digitronics.ma/brands/ariston.webp",
  "hisense": "https://images.digitronics.ma/brands/hisense.webp",
  "lg": "https://images.digitronics.ma/brands/lg.webp",
  "siera": "https://images.digitronics.ma/brands/siera.webp",
  "roch": "https://images.digitronics.ma/brands/roch.webp",
  "regal": "https://images.digitronics.ma/brands/regal.webp",
  "bonomi": "https://bonomi.ma/wp-content/uploads/2020/11/logo.png",
  "junkers-bosch": "https://cdn.simpleicons.org/bosch/EA0016"
};
type Crop={n:string;dim:number[];box:number[];matrix:number[];color:string;clip?:number[][];transform?:string};
// Fallback marks are extracted from the client's own product packaging, not invented.
const crops:Record<string,Crop>={
  "active-chef": {
    "n": "078",
    "dim": [
      900,
      675
    ],
    "box": [
      112,
      427,
      195,
      57
    ],
    "matrix": [
      -1.2,
      -2.4,
      -0.4,
      0,
      1.92
    ],
    "color": "#1c2327"
  },
  "best-mark": {
    "n": "188",
    "dim": [
      900,
      675
    ],
    "box": [
      154,
      53,
      267,
      73
    ],
    "matrix": [
      3,
      0,
      -3,
      0,
      -0.18
    ],
    "color": "#be943c",
    "clip": [
      [
        154,
        53,
        83,
        73
      ],
      [
        241,
        67,
        180,
        41
      ]
    ]
  },
  "eau-purea": {
    "n": "099",
    "dim": [
      900,
      675
    ],
    "box": [
      432,
      432,
      120,
      79
    ],
    "matrix": [
      -4,
      0,
      0,
      0,
      2.25
    ],
    "color": "#244b77"
  },
  "fitco": {
    "n": "009",
    "dim": [
      675,
      900
    ],
    "box": [
      57,
      674,
      53,
      61
    ],
    "matrix": [
      1.2,
      2.4,
      0.4,
      0,
      -2.52
    ],
    "color": "#22292e"
  },
  "fresh": {
    "n": "005",
    "dim": [
      675,
      900
    ],
    "box": [
      72,
      684,
      92,
      23
    ],
    "matrix": [
      1.2,
      2.4,
      0.4,
      0,
      -2.2
    ],
    "color": "#e31b23"
  },
  "general-tecnomatic": {
    "n": "018",
    "dim": [
      675,
      900
    ],
    "box": [
      201,
      206,
      322,
      79
    ],
    "matrix": [
      -1.2,
      -2.4,
      -0.4,
      0,
      1.72
    ],
    "color": "#26343e"
  },
  "itimat": {
    "n": "059",
    "dim": [
      675,
      900
    ],
    "box": [
      171,
      322,
      135,
      36
    ],
    "matrix": [
      4,
      0,
      0,
      0,
      -1.7
    ],
    "color": "#d51d24"
  },
  "kglg": {
    "n": "021",
    "dim": [
      675,
      900
    ],
    "box": [
      236,
      371,
      232,
      57
    ],
    "matrix": [
      -4,
      0,
      4,
      0,
      -0.12
    ],
    "color": "#14558b"
  },
  "koln": {
    "n": "205",
    "dim": [
      900,
      675
    ],
    "box": [
      53,
      94,
      262,
      72
    ],
    "matrix": [
      1.2,
      2.4,
      0.4,
      0,
      -2.28
    ],
    "color": "#202328"
  },
  "maclay": {
    "n": "141",
    "dim": [
      600,
      900
    ],
    "box": [
      20,
      29,
      205,
      69
    ],
    "matrix": [
      1.2,
      2.4,
      0.4,
      0,
      -2.28
    ],
    "color": "#202328"
  },
  "national-falcons": {
    "n": "014",
    "dim": [
      675,
      900
    ],
    "box": [
      215,
      366,
      373,
      150
    ],
    "matrix": [
      4,
      -4,
      0,
      0,
      -0.18
    ],
    "color": "#b1243c"
  },
  "recson": {
    "n": "203",
    "dim": [
      675,
      900
    ],
    "box": [
      20,
      18,
      249,
      68
    ],
    "matrix": [
      1.2,
      2.4,
      0.4,
      0,
      -2.32
    ],
    "color": "#202328",
    "transform": "translate(0 675) rotate(-90)"
  },
  "star-vision": {
    "n": "199",
    "dim": [
      900,
      675
    ],
    "box": [
      625,
      70,
      254,
      112
    ],
    "matrix": [
      -1.2,
      -2.4,
      -0.4,
      0,
      1.6
    ],
    "color": "#1d1d1d"
  },
  "tatch": {
    "n": "072",
    "dim": [
      675,
      900
    ],
    "box": [
      246,
      267,
      112,
      30
    ],
    "matrix": [
      -1.2,
      -2.4,
      -0.4,
      0,
      1.84
    ],
    "color": "#25304d"
  },
  "ariston": {
    "n": "046",
    "dim": [
      675,
      900
    ],
    "box": [
      309,
      229,
      255,
      42
    ],
    "matrix": [
      1.2,
      2.4,
      0.4,
      0,
      -1.92
    ],
    "color": "#a83441"
  },
  "bonomi": {
    "n": "024",
    "dim": [
      900,
      675
    ],
    "box": [
      250,
      135,
      214,
      91
    ],
    "matrix": [
      -1.2,
      -2.4,
      -0.4,
      0,
      2.28
    ],
    "color": "#314d79"
  },
  "elexia": {
    "n": "104",
    "dim": [
      900,
      675
    ],
    "box": [
      208,
      181,
      160,
      32
    ],
    "matrix": [
      -1.2,
      -2.4,
      -0.4,
      0,
      1.4
    ],
    "color": "#15191a"
  },
  "goldenstar": {
    "n": "017",
    "dim": [
      675,
      900
    ],
    "box": [
      191,
      374,
      329,
      78
    ],
    "matrix": [
      -1.2,
      -2.4,
      -0.4,
      0,
      1.64
    ],
    "color": "#154b83"
  },
  "hisense": {
    "n": "108",
    "dim": [
      675,
      900
    ],
    "box": [
      128,
      44,
      127,
      39
    ],
    "matrix": [
      1.2,
      2.4,
      0.4,
      0,
      -2.28
    ],
    "color": "#009d9a"
  },
  "junkers-bosch": {
    "n": "029",
    "dim": [
      675,
      900
    ],
    "box": [
      220,
      218,
      231,
      105
    ],
    "matrix": [
      -1.2,
      -2.4,
      -0.4,
      0,
      1.8
    ],
    "color": "#3a4349"
  },
  "kenz": {
    "n": "077",
    "dim": [
      900,
      675
    ],
    "box": [
      168,
      322,
      65,
      88
    ],
    "matrix": [
      -1.2,
      -2.4,
      -0.4,
      0,
      1.84
    ],
    "color": "#26343e"
  },
  "lg": {
    "n": "195",
    "dim": [
      900,
      675
    ],
    "box": [
      172,
      294,
      86,
      51
    ],
    "matrix": [
      1.2,
      2.4,
      0.4,
      0,
      -2.52
    ],
    "color": "#b71b49"
  },
  "regal": {
    "n": "023",
    "dim": [
      900,
      675
    ],
    "box": [
      502,
      185,
      232,
      49
    ],
    "matrix": [
      -1.2,
      -2.4,
      -0.4,
      0,
      2.36
    ],
    "color": "#344c82"
  },
  "roch": {
    "n": "045",
    "dim": [
      675,
      900
    ],
    "box": [
      134,
      73,
      58,
      31
    ],
    "matrix": [
      -1.2,
      -2.4,
      -0.4,
      0,
      1.44
    ],
    "color": "#263746"
  },
  "siera": {
    "n": "013",
    "dim": [
      675,
      900
    ],
    "box": [
      232,
      282,
      346,
      129
    ],
    "matrix": [
      4,
      -4,
      0,
      0,
      -0.18
    ],
    "color": "#bc2437"
  },
  "techvision": {
    "n": "023",
    "dim": [
      900,
      675
    ],
    "box": [
      631,
      46,
      173,
      94
    ],
    "matrix": [
      -1.2,
      -2.4,
      -0.4,
      0,
      1.92
    ],
    "color": "#23334e"
  },
  "venezia": {
    "n": "188",
    "dim": [
      900,
      675
    ],
    "box": [
      403,
      606,
      150,
      42
    ],
    "matrix": [
      4,
      -4,
      0,
      0,
      -0.18
    ],
    "color": "#b7192f"
  }
};
type Brand={slug:string;name:string};
function LocalMark({brand,copy}:{brand:Brand;copy:boolean}){
 const c=crops[brand.slug];
 if(!c)return <span className="rv-brand-name">{brand.name}</span>;
 const id='rv-mark-'+brand.slug+(copy?'-copy':'');
 const [x,y,w,h]=c.box;
 return <svg className="rv-brand-extracted" viewBox={c.box.join(' ')} role={copy?undefined:'img'} aria-label={copy?undefined:brand.name} aria-hidden={copy||undefined} preserveAspectRatio="xMidYMid meet">
  <defs>
   <filter id={id} x={x} y={y} width={w} height={h} filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
    <feColorMatrix type="matrix" values={'0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  '+c.matrix.join(' ')} result="mark"/>
    <feFlood floodColor={c.color} result="ink"/>
    <feComposite in="ink" in2="mark" operator="in"/>
   </filter>
   {c.clip&&<clipPath id={id+'-clip'}>{c.clip.map(([x,y,w,h],i)=><rect key={i} x={x} y={y} width={w} height={h}/>)}</clipPath>}
  </defs>
  <g clipPath={c.clip?'url(#'+id+'-clip)':undefined} filter={'url(#'+id+')'}>
   <image href={'/images/catalogue-real/photo-'+c.n+'.webp'} width={c.dim[0]} height={c.dim[1]} preserveAspectRatio="none" transform={c.transform}/>
  </g>
 </svg>
}
export default function ResellerBrandMarquee({brands}:{brands:Brand[]}){
 const [paused,setPaused]=useState(false);
 const [failed,setFailed]=useState<string[]>([]);
 const mark=(brand:Brand,copy=false)=>externalLogos[brand.slug]&&!failed.includes(brand.slug)
  ?<img src={externalLogos[brand.slug]} alt={copy?'':brand.name} decoding="async" onError={()=>setFailed(old=>old.includes(brand.slug)?old:[...old,brand.slug])}/>
  :<LocalMark brand={brand} copy={copy}/>;
 if(!brands.length)return null;
 return <section className="rv-brand-showcase" aria-label="Nos marques disponibles">
  <div className="rv-wrap rv-brand-head"><div><h2>Nos marques disponibles</h2><p>Découvrez les marques du catalogue Aura Volt.</p></div>
   <button className="rv-brand-toggle" type="button" onClick={()=>setPaused(v=>!v)} aria-pressed={paused} aria-label={paused?'Reprendre le défilement des marques':'Mettre en pause le défilement des marques'}>{paused?<Play size={16}/>:<Pause size={16}/>}<span>{paused?'Reprendre':'Pause'}</span></button>
  </div>
  <div className={'rv-brand-window'+(paused?' is-paused':'')}><div className="rv-brand-track" style={{animationDuration:Math.max(24,brands.length*2.4)+'s'}}>
   <div className="rv-brand-set">{brands.map(brand=><Link className="rv-brand-link" key={brand.slug} href={'/marques/'+brand.slug+'/'} aria-label={'Découvrir '+brand.name} title={brand.name}>{mark(brand)}</Link>)}</div>
   <div className="rv-brand-set rv-brand-copy" aria-hidden="true">{brands.map(brand=><Link className="rv-brand-link" key={brand.slug} href={'/marques/'+brand.slug+'/'} tabIndex={-1} title={brand.name}>{mark(brand,true)}</Link>)}</div>
  </div></div>
 </section>
}
