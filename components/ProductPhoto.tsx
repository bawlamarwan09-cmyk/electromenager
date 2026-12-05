import Image from 'next/image';
import {Package} from 'lucide-react';
const keys = new Set(['fridge','washer','oven','vacuum','lave-vaisselle','chauffe-eau','plaques-de-cuisson','congelateurs','hottes']);
const cutouts = new Set(['fridge','washer','oven','vacuum','chauffe-eau']);
export default function ProductPhoto({image,alt='',priority=false}:{image?:string;alt?:string;priority?:boolean}) {
  const src = image && (cutouts.has(image) ? `/images/kitchen/${image}.webp` : keys.has(image) ? `/images/catalogue/${image}.webp` :
    /^(https:\/\/|\/images\/)/.test(image) ? image : null);
  return src ? <Image src={src} alt={alt} width={800} height={800} sizes="(max-width: 540px) 45vw, (max-width: 1000px) 30vw, 320px" loading={priority?'eager':'lazy'} fetchPriority={priority?'high':'auto'} unoptimized={src.startsWith('https://')}/> : <Package aria-hidden="true" size={42}/>;
}
