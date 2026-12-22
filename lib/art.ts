/** The painted layers of the first screen, and where to find them. */
export const LAYERS = ['sky', 'sky-ink', 'planet', 'planet-ink', 'orbit-ink', 'mountains', 'mountains-ink', 'hill', 'hill-ink', 'front', 'front-ink', 'cloud', 'grain'];
/** Layers with a half-size copy for phones, where the large one would only cost time and memory. */
const SMALL = LAYERS.filter((n) => !['sky', 'cloud', 'grain'].includes(n));

type Early = { small: boolean; files: Record<string, Promise<Response>> };
declare global { interface Window { art?: Early } }

const phone = () => Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio, 1.75) < 1700 && Math.min(innerWidth, innerHeight) < 600;
export const isSmall = () => window.art?.small ?? phone();
/** Uses the download that started with the page, if there is one. */
export function fetchLayer(name: string) {
  const early = window.art?.files[name];
  if (early) { delete window.art!.files[name]; return early; }
  return fetch(`/art/${isSmall() && SMALL.includes(name) ? 'small/' : ''}${name}.webp`);
}

/** Runs at the very start of the page, so the artwork is on its way before the rest of the code has arrived. */
export const earlyArt = `if(location.pathname==='/'){try{var s=Math.max(innerWidth,innerHeight)*Math.min(devicePixelRatio,1.75)<1700&&Math.min(innerWidth,innerHeight)<600,m=${JSON.stringify(SMALL)};window.art={small:s,files:{}};${JSON.stringify(LAYERS)}.forEach(function(n){var f=fetch('/art/'+(s&&m.indexOf(n)>=0?'small/':'')+n+'.webp');f.catch(function(){});art.files[n]=f})}catch(e){}}`;
