export default function SceneLoader({ label }: { label: string }) {
  return (
    <div role="status" aria-label={label} className="st-loader">
      <div aria-hidden="true" className="ly-reveal">
        <svg viewBox="0 0 80 80" fill="none" strokeLinejoin="round" strokeLinecap="round">
          <g transform="translate(8 8)" strokeWidth="5">
            <path
              d="M12 22L28 12L44 22V34L28 44 M52 42L36 52L20 42V30L36 20"
              className="ly-guide"
            />
            <path pathLength="100" d="M12 22L28 12L44 22V34L28 44" className="ly-ink" />
            <path pathLength="100" d="M52 42L36 52L20 42V30L36 20" className="ly-brass" />
          </g>
        </svg>
        <strong>良夜工业</strong>
        <span>{label}</span>
        <i />
      </div>
    </div>
  )
}
