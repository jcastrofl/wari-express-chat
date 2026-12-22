// Logo de la empresa ficticia: un cóndor estilizado sobre las montañas.
export function Logo({ size = 38 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="#e2683c" />
      <path d="M6 34 L17 20 L24 28 L31 17 L42 34 Z" fill="#0f1b33" opacity=".9" />
      <path d="M31 17 L35 23 L33 23 L31 20 L29 23 L27 23 Z" fill="#fbf6ee" />
      <path d="M10 15 C16 11 20 13 24 16 C28 13 32 11 38 15 C33 15 29 17 24 20 C19 17 15 15 10 15 Z" fill="#f2b544" />
    </svg>
  );
}

export function Avatar({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="24" fill="#f2b544" />
      <path d="M8 22 C15 16 20 18 24 22 C28 18 33 16 40 22 C33 22 29 25 24 30 C19 25 15 22 8 22 Z" fill="#0f1b33" />
      <circle cx="24" cy="21" r="2" fill="#fbf6ee" />
    </svg>
  );
}
