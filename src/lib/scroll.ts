import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

function smoothWheel() {
  const lenis = new Lenis({ lerp: 0.13, syncTouch: false })
  const tick = (seconds: number) => lenis.raf(seconds * 1000)
  gsap.ticker.add(tick)
  lenis.on('scroll', ScrollTrigger.update)
  lenis.on('virtual-scroll', ({ event, deltaY }) => {
    if (event.type !== 'wheel' || event.ctrlKey || !deltaY) return
    if ((lenis.targetScroll - lenis.animatedScroll) * deltaY < 0) lenis.reset()
    // Ease isolated wheel ticks. A continuous gesture must not restart its ramp every frame.
    const continuing = lenis.isScrolling === 'smooth'
    lenis.options.duration = continuing ? undefined : 0.36
    lenis.options.easing = continuing ? undefined : gsap.parseEase('sine.inOut')
  })

  const interrupt = () => lenis.reset()
  const listeners = new AbortController()
  for (const event of ['click', 'keydown', 'touchstart', 'popstate']) {
    window.addEventListener(event, interrupt, { signal: listeners.signal, passive: true })
  }
  return () => {
    listeners.abort()
    gsap.ticker.remove(tick)
    lenis.destroy()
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
  const stopWheel = desktop ? smoothWheel() : undefined
  return () => {
    stopWheel?.()
    effects.revert()
  }
}
