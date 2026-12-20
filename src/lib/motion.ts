type Mode = 'static' | 'native' | 'smooth'

export function mountMotion(hero: HTMLElement, button: HTMLButtonElement) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const desktop = matchMedia('(min-width: 701px) and (hover: hover) and (pointer: fine)')
  const listeners = new AbortController()
  const { signal } = listeners
  let paused = reduced.matches
  let mode: Mode = 'static'
  let stop: (() => void) | undefined

  async function update() {
    hero.classList.toggle('paused', paused)
    button.setAttribute('aria-label', (paused ? button.dataset.resume : button.dataset.pause)!)
    const next = paused || reduced.matches ? 'static' : desktop.matches ? 'smooth' : 'native'
    if (mode === next) return
    stop?.()
    stop = undefined
    mode = next
    if (next === 'static') return

    try {
      const { startScroll } = await import('./scroll')
      if (!signal.aborted && mode === next && !stop) stop = startScroll(next)
    } catch (error) {
      console.warn('Scroll effects unavailable, keeping native scrolling.', error)
    }
  }

  document.addEventListener('click', event => {
    if (event.target instanceof Element && event.target.closest('a[href^="#"]')) {
      document.documentElement.classList.add('smooth-anchors')
    }
  }, { signal })
  button.addEventListener('click', () => {
    paused = !paused
    update()
  }, { signal })
  reduced.addEventListener('change', () => {
    paused = reduced.matches
    update()
  }, { signal })
  desktop.addEventListener('change', update, { signal })
  update()
  hero.classList.add('ready')

  return () => {
    listeners.abort()
    stop?.()
    hero.classList.remove('ready', 'paused')
  }
}
