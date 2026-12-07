import { LogoMark } from './Logo'

export function PageLoader({ label = 'Loading EventHub' }) {
  return (
    <div
      className="page-loader grid min-h-[55vh] place-content-center justify-items-center gap-4 p-16"
      role="status"
      aria-live="polite"
    >
      <div className="page-loader__mark grid h-[66px] w-[66px] place-items-center rounded-full border border-line motion-safe:animate-[pulse-soft_1.7s_ease-in-out_infinite]">
        <LogoMark className="h-[30px] w-[30px]" />
      </div>
      <span className="sr-only">{label}</span>
      <span
        className="page-loader__bar relative h-0.5 w-[120px] overflow-hidden bg-ink/12 after:hidden"
        aria-hidden="true"
      >
        <span className="absolute inset-y-0 left-0 w-[42%] bg-ink motion-safe:animate-[loader-slide_1.25s_var(--ease-in-out)_infinite]" />
      </span>
    </div>
  )
}
