export default function BrandMark({ size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="spMark" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#60a5fa" />
        </linearGradient>
      </defs>
      <path d="M9 28L20 9L31 28H23.6L20 21.4L16.4 28H9Z" fill="url(#spMark)" />
      <circle cx="20" cy="33" r="3.4" fill="#93c5fd" />
    </svg>
  );
}
