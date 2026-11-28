// Pause continuous effects without resetting their current animation time.
export function observeContinuousMotion() {
  const entries = new Map()
  const sync = () => {
    for (const [element, entry] of entries) {
      const active = entry.visible && !document.hidden
      element.classList.toggle('motion-suspended', !active)
      for (const item of entry.timelines) {
        if (item.ready()) item.timeline.paused(!active)
      }
    }
  }
  const observer = new IntersectionObserver(changes => {
    for (const change of changes) entries.get(change.target).visible = change.isIntersecting
    sync()
  })
  const track = (element, timeline, ready = () => true) => {
    if (!entries.has(element)) {
      entries.set(element, { visible: false, timelines: [] })
      observer.observe(element)
    }
    if (timeline) entries.get(element).timelines.push({ timeline, ready })
    sync()
  }
  document.addEventListener('visibilitychange', sync)
  return {
    track, sync,
    dispose() {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
      for (const element of entries.keys()) element.classList.remove('motion-suspended')
    }
  }
}
