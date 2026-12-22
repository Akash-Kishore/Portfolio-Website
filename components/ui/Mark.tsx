/** The logo: a small armillary sphere. Its hand travels round as you read down the page. */
export function Mark() {
  return (
    <>
      <svg className="mark-icon" viewBox="-50 -50 100 100" aria-hidden="true">
        <circle r="44" /><ellipse rx="44" ry="13" transform="rotate(-20)" /><ellipse rx="17" ry="44" transform="rotate(-20)" />
        <g className="mark-hand"><path d="M0 0V-36" /><circle cy="-44" r="6" className="dot" /></g>
        <circle r="4" className="dot" />
      </svg>
      <span className="mark-name">Akash Kishore</span>
    </>
  );
}
