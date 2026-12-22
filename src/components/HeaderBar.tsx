import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../stores/theme'

type Props = { section: string; processLink: string }

export default function HeaderBar(props: Props) {
  const { section, processLink } = props
  const mode = useTheme((s) => s.mode)
  const toggle = useTheme((s) => s.toggle)
  const isDark = mode === 'dark'
  const label = isDark ? '切换为日间模式' : '切换为夜间模式'

  return (
    <>
      <a
        id={section === 'library' ? 'brand' : undefined}
        href={section === 'library' ? '#all' : 'library.html#all'}
        className={section !== 'library' ? 'logo' : undefined}
      >
        <svg
          width="28"
          height="28"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
        >
          <path d="M12 22L28 12L44 22V34L28 44" />
          <path d="M52 42L36 52L20 42V30L36 20" opacity=".75" />
        </svg>
        <b>良夜工业</b>
      </a>
      <nav>
        <a href={processLink} className={section === 'library' ? 'current' : undefined}>
          行业工艺
        </a>
        <a
          href={section === 'library' ? 'equipment.html' : '#equipment'}
          className={section === 'equipment' ? 'current' : undefined}
        >
          三维设备
        </a>
        <a
          href={section === 'library' ? 'equipment.html#training' : '#training'}
          className={section === 'training' ? 'current' : undefined}
        >
          PLC 实训
        </a>
      </nav>
      <div className="st-header-actions">
        <button
          id="stThemeToggle"
          type="button"
          className="st-theme-toggle st-icon-toggle"
          aria-label={label}
          title={label}
          aria-pressed={isDark}
          onClick={toggle}
        >
          {isDark ? <Sun size={16} strokeWidth={1.9} aria-hidden="true" /> : <Moon size={16} strokeWidth={1.9} aria-hidden="true" />}
        </button>
        <button id="bookmarks">☆　收藏夹</button>
      </div>
    </>
  )
}
