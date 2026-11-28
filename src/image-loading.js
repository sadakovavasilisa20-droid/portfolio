// Load upcoming sections a full viewport ahead of their animation triggers.
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    for (const image of entry.target.querySelectorAll('[data-image-src]')) {
      image.setAttribute('href', image.dataset.imageSrc)
      delete image.dataset.imageSrc
    }
    observer.unobserve(entry.target)
  }
}, { rootMargin:'1600px 0px' })

export function prepareImages(markup) {
  return markup.replace(/(<image\b[^>]*?)\bhref="/g, '$1data-image-src="')
}
export function observeImages(section) {
  observer.observe(section)
}
