const TAU = Math.PI * 2;
const at = (a: number, r: number) => `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`;

/**
 * The woven line pattern from old banknotes and share certificates: one wavy ring, repeated and turned a little each time.
 * The ring is sent once and reused, because every copy written out in full would make the page several times heavier.
 */
function Weave({ id, r, depth, waves, copies }: { id: string; r: number; depth: number; waves: number; copies: number }) {
  const steps = Math.max(300, waves * 20);
  const ring = `M${Array.from({ length: steps }, (_, i) => { const a = (i / steps) * TAU; return at(a, r + depth * Math.sin(a * waves)); }).join('L')}Z`;
  return (
    <>
      <defs><path id={id} d={ring} /></defs>
      {Array.from({ length: copies }, (_, k) => <use key={k} href={`#${id}`} className="weave" transform={`rotate(${((-360 * k) / copies / waves).toFixed(3)})`} />)}
    </>
  );
}

/**
 * An engraved medal. With `of`, the rim carries one notch for every person who entered, in finishing order,
 * and the one at `place` is mine.
 */
export function Medal({ rank, place, of }: { rank: string; place: number; of?: number }) {
  const notch = (i: number) => (i / of!) * TAU;
  return (
    <svg className="medal" viewBox="-200 -200 400 400" role="img" aria-label={of ? `${of} notches around a medal, one per participant, with number ${place} marked` : `A medal for place ${place}`}>
      <circle r="197" className="rim" /><circle r="146" className="rim" />
      {of ? (
        <>
          <path className="rest" d={Array.from({ length: of }, (_, i) => (i < place ? '' : `M${at(notch(i), 156)}L${at(notch(i), 174)}`)).join('')} />
          <path className="ahead" d={Array.from({ length: place - 1 }, (_, i) => `M${at(notch(i), 156)}L${at(notch(i), 188)}`).join('')} />
          <path className="mine" d={`M${at(notch(place - 1), 150)}L${at(notch(place - 1), 194)}`} />
        </>
      ) : <Weave id={`rim-${place}`} r={171} depth={20} waves={36} copies={4} />}
      <Weave id={`weave-${place}`} r={112} depth={28} waves={of ? 12 : 16} copies={6} />
      <circle r="80" className="face" />
      <text y="27">{rank}</text>
    </svg>
  );
}

/** A small seal for each certificate. Its pattern changes with the issuer. */
export function Seal({ id, seed }: { id: string; seed: number }) {
  return (
    <svg className="seal" viewBox="-50 -50 100 100" aria-hidden="true">
      <Weave id={id} r={34} depth={11} waves={8 + seed * 3} copies={3} />
      <circle r="17" />
    </svg>
  );
}
