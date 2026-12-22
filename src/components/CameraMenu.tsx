import ViewIcon from './ViewIcon'
import { createPortal } from 'react-dom'
import { useLayoutEffect, useState, useRef, useImperativeHandle } from 'react'
export interface CameraHandle {
  open: boolean
  reset: (id: string) => void
}
type Props = {
  unit: boolean
  onChange: (vector: number[], id: string) => void
  ref: React.Ref<CameraHandle>
}
export default function CameraMenu(props: Props) {
  const { unit } = props

  const options = [
    {
      id: 'iso',
      label: '轴测',
      v: [0.52, 0.49, 1],
      path: 'M12 2 3 7v10l9 5 9-5V7z M3 7l9 5 9-5 M12 12v10',
    },
    { id: 'front', label: '正视', v: [0, 0, 1], path: 'M4 4h16v16H4z M4 15h16' },
    { id: 'side', label: '侧视', v: [1, 0, 0], path: 'M4 4h16v16H4z M15 4v16' },
    { id: 'top', label: '俯视', v: [0, 1, 0.001], path: 'M4 4h16v16H4z M4 9h16' },
  ]
  const menu = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null)
  const [active, setActive] = useState('iso'),
    [open, setOpen] = useState(false)
  useImperativeHandle(props.ref, () => ({ open, reset: setActive }), [open])
  function close(focus = false) {
    setOpen(false)
    if (focus) trigger.current?.focus({ preventScroll: true })
  }
  function toggle() {
    setOpen((v) => !v)
  }
  useLayoutEffect(() => {
    if (!open) return
    const el = menu.current,
      button = trigger.current
    if (!el || !button) return
    const b = button.getBoundingClientRect(),
      r = el.parentElement!.getBoundingClientRect()
    el.style.left =
      Math.min(
        r.width - el.offsetWidth - 10,
        Math.max(10, b.left - r.left + (b.width - el.offsetWidth) / 2),
      ) + 'px'
    el.style.top =
      (b.top - r.top > el.offsetHeight + 24
        ? b.top - r.top - el.offsetHeight - 22
        : b.bottom - r.top + 16) + 'px'
    ;(el.querySelector<HTMLElement>('[aria-checked=true]') || el.querySelector('button'))?.focus({
      preventScroll: true,
    })
  }, [open])
  function select(option: (typeof options)[number]) {
    setActive(option.id)
    props.onChange(option.v, option.id)
    close(true)
  }
  function move(e: React.KeyboardEvent) {
    const buttons = Array.from(menu.current!.querySelectorAll('button')),
      i = buttons.indexOf(document.activeElement as HTMLButtonElement),
      n = buttons.length
    const target: Record<string, number> = {
      ArrowDown: (i + 1) % n,
      ArrowUp: (i + n - 1) % n,
      Home: 0,
      End: n - 1,
    }
    if (Object.hasOwn(target, e.key)) {
      e.preventDefault()
      buttons[target[e.key]].focus()
    }
    if (e.key === 'Tab') close(true)
  }
  useLayoutEffect(() => {
    const events = new AbortController()
    const config = { capture: true, signal: events.signal }
    for (const event of ['pointerdown', 'focusin'])
      window.addEventListener(
        event,
        (e) => {
          if (
            open &&
            !menu.current?.contains(e.target as Node) &&
            !trigger.current?.contains(e.target as Node)
          )
            close()
        },
        config,
      )
    window.addEventListener(
      'keydown',
      (e) => {
        if (open && e.key === 'Escape') {
          e.preventDefault()
          e.stopImmediatePropagation()
          close(true)
        }
      },
      config,
    )
    window.addEventListener('resize', () => close(), config)
    return () => events.abort()
  }, [open])
  return (
    <>
      <div className="viewChoice">
        <button
          ref={trigger}
          type="button"
          aria-label="切换视角"
          aria-haspopup="menu"
          aria-expanded={open}
          title="切换视角"
          onClick={toggle}
          className="cameraKey"
        >
          <ViewIcon name="cube" />
        </button>
      </div>
      {createPortal(
        <>
          {' '}
          <div
            ref={menu}
            hidden={!open}
            role="menu"
            aria-label="视角"
            onKeyDown={move}
            className="cameraMenu"
          >
            {options.map((o) => (
              <button
                key={o.id}
                type="button"
                role="menuitemradio"
                aria-checked={active === o.id}
                data-angle={o.id}
                onClick={() => select(o)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                >
                  <path d={o.path} />
                </svg>
                <span>{unit && o.id === 'iso' ? '透视' : o.label}</span>
              </button>
            ))}
          </div>
        </>,
        document.getElementById('stationRoot')!,
      )}
    </>
  )
}
