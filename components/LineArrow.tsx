/** A hairline arrow in the current text color. Replaces the unicode arrow glyph. */
export function LineArrow() {
  return (
    <svg className="line-arrow" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d="M2.5 13.5 L13.5 2.5 M7.5 2.5 H13.5 V8.5" fill="none" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}
