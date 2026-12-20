import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

function wheelTarget(direction: 1 | -1) {
  if (!innerHeight) return scrollY
  const limit = document.documentElement.scrollHeight - innerHeight
  const tops = Array.from(document.querySelectorAll('section[id]'), section =>
    Math.min(limit, Math.round(section.getBoundingClientRect().top + scrollY))
  )
  const stops = [0]
  for (const top of [...tops, limit]) {
    const previous = stops[stops.length - 1]
    for (let y = top - innerHeight; y > previous + 1; y -= innerHeight) stops.push(y)
    stops.push(top)
  }
  return ScrollTrigger.snapDirectional(stops)(scrollY + direction * 2, direction)
}

type Gesture = { direction: 1 | -1, time: number, tween: gsap.core.Tween }

function snapWheel() {
  let gesture: Gesture | undefined
  const interrupt = () => {
    gesture?.tween.kill()
    gesture = undefined
  }
  const listeners = new AbortController()
  const { signal } = listeners
  window.addEventListener('wheel', event => {
    if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey ||
        event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
    event.preventDefault()
    const direction = event.deltaY > 0 ? 1 : -1
    if (gesture?.direction === direction && (gesture.tween.isActive() || event.timeStamp - gesture.time < 160)) {
      gesture.time = event.timeStamp
      return
    }

    interrupt()
    const y = wheelTarget(direction)
    if (Math.abs(y - scrollY) < 1) return
    const position = { y: scrollY }
    const duration = gsap.utils.clamp(0.2, 0.65, 0.65 * Math.abs(y - scrollY) / innerHeight)
    const tween = gsap.to(position, {
      y, duration, ease: 'sine.inOut',
      onUpdate: () => window.scrollTo({ top: position.y, behavior: 'instant' })
    })
    gesture = { direction, time: event.timeStamp, tween }
  }, { signal, passive: false })

  for (const event of ['pointerdown', 'click', 'keydown', 'touchstart', 'popstate', 'hashchange', 'resize']) {
    window.addEventListener(event, interrupt, { signal, passive: true })
  }
  return () => {
    interrupt()
    listeners.abort()
  }
}

export function startScroll(mode: 'native' | 'smooth') {
  const desktop = mode === 'smooth'
  const tilt = desktop ? 6 : 3
  const effects = gsap.context(() => {
    gsap.to('.scene', {
      scale: desktop ? 1.15 : 1.05, yPercent: desktop ? 9 : 3, ease: 'sine.inOut',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
    })
    gsap.to('.hero h1 span', {
      opacity: 0, y: desktop ? -48 : -16, ease: 'sine.inOut',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '30% top', scrub: true }
    })
    gsap.fromTo('.craft', { rotation: -tilt }, {
      rotation: tilt, transformOrigin: '50% 50%', ease: 'sine.inOut',
      scrollTrigger: { trigger: '.craft', start: 'top bottom', end: 'bottom top', scrub: true }
    })
    for (const row of document.querySelectorAll('.product article')) {
      gsap.from(row, {
        opacity: 0.4, y: desktop ? 24 : 12, ease: 'power2.out',
        scrollTrigger: { trigger: row, start: 'top bottom', end: 'top 75%', scrub: true }
      })
    }
  })
  const stopWheel = desktop ? snapWheel() : undefined
  return () => {
    stopWheel?.()
    effects.revert()
  }
}
