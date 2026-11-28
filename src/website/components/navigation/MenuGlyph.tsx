/** A small set of simple shapes for the menu's icon tiles. They are decoration only. */
const glyphs = [
  <path d="M5 12h14M12 5l7 7-7 7" key="arrow" />,
  <circle cx="12" cy="12" r="5" key="circle" />,
  <path d="m12 4 2.4 5 5.6.8-4 3.9 1 5.5-5-2.7-5 2.7 1-5.5-4-3.9 5.6-.8Z" key="star" />,
  <path d="M5 5h6v6H5zM13 13h6v6h-6z" key="blocks" />,
  <path d="M13 3 6 13h5l-1 8 8-11h-5Z" key="bolt" />,
  <path d="M4 18 10 6l4 8 2-4 4 8Z" key="peaks" />,
];

export function MenuGlyph({ index }: { index: number }) {
  return (
    <svg aria-hidden="true" fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16">
      {glyphs[index % glyphs.length]}
    </svg>
  );
}
