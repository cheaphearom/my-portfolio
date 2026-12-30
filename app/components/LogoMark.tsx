// The "P" mark, inline so the letter follows the theme (light on dark, dark on
// light) while the underscore stays red. Same shapes as public/images/logo-mark.svg.
export default function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="336 268 217 482" aria-hidden="true" className={`w-auto shrink-0 ${className}`}>
      <path
        className="fill-bone"
        fillRule="evenodd"
        d="M336 268H482A90 90 0 0 1 572 358V450A90 90 0 0 1 482 540H408V750H336ZM408 340H460A40 40 0 0 1 500 380V422A40 40 0 0 1 460 462H408Z"
      />
      <rect x="432" y="710" width="121" height="40" className="logo-underscore fill-blood" />
    </svg>
  );
}
