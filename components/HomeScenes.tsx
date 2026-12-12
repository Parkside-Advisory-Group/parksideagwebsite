function IconPin() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.2" />
    </svg>
  );
}

function IconMap() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M8.5 12.2 11 14.6 15.8 9.4" />
    </svg>
  );
}

function IconClock() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.5L15 15" />
    </svg>
  );
}

const trust = [
  { icon: <IconPin />, label: "Crown Point, IN" },
  { icon: <IconMap />, label: "Serving NWI and Chicagoland" },
  { icon: <IconCheck />, label: "Free first look" },
  { icon: <IconClock />, label: "Reply in 2 business days" },
];

export function TrustStrip() {
  return (
    <section className="trust-strip" aria-label="How we work with you">
      <ul>
        {trust.map((item) => (
          <li key={item.label}>
            {item.icon}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
