export function splitShell(root: HTMLElement, label: string, note: string) {
  const dock = root.querySelector<HTMLElement>('.splitDock')!
  dock.hidden = false
  dock.querySelector('span')!.textContent = label
  dock.querySelector('small')!.textContent = note
  return dock
}
export function splitControl(
  box: HTMLElement,
  apply: (amount: number) => void,
  onMode: (open: boolean) => void,
  label: string,
  note: string,
) {
  const dock = splitShell(box, label, note)
  const button = dock.querySelector('button')!,
    slider = dock.querySelector('input')!,
    wrap = slider.parentElement!
  let amount = 0,
    goal: number | null = null,
    raf = 0,
    last = 0
  function mode(open: boolean) {
    if (open && wrap.hidden) onMode(true)
    wrap.hidden = !open
    button.querySelector('span')!.textContent = open ? '复装' : label
    button.setAttribute('aria-pressed', String(open))

    if (!open) onMode(false)
  }
  function pose(value: number) {
    amount = value
    apply(value)
    slider.value = String(Math.round(value * 100))
    dock.querySelector('output')!.textContent = slider.value + '%'
  }
  button.onclick = () => {
    goal = wrap.hidden || goal === 0 ? 1 : 0
    mode(true)
    last = performance.now()
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(animateSplit)
  }
  slider.oninput = () => {
    goal = null
    pose(+slider.value / 100)
  }
  function animateSplit(ms: number) {
    if (goal === null) return
    const step = matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 1
      : Math.min(100, ms - last) / 1050
    pose(goal ? Math.min(1, amount + step) : Math.max(0, amount - step))
    if (amount === goal) {
      goal = null
      if (!amount) mode(false)
    } else {
      last = ms
      raf = requestAnimationFrame(animateSplit)
    }
  }
  return () => cancelAnimationFrame(raf)
}
