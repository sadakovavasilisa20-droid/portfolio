import './sections.css'
import { prepareImages, observeImages } from '../image-loading.js'

const layouts = import.meta.glob('./*.html', { eager: true, query: '?raw', import: 'default' })
const images = import.meta.glob('../assets/optimized/image-*.webp', { eager: true, query: '?url', import: 'default' })
const heights = { cases: 1629, services: 755, process: 1429, contact: 604 }
const contacts = { telegram: 'https://t.me/sadakovavaa', instagram: 'https://www.instagram.com/sadakovava/' }

export function mountDesktopSections(cases) {
  for (const [id, height] of Object.entries(heights)) {
    const section = document.getElementById(id)
    const scene = document.createElement('div')
    scene.className = 'desktop-scene'
    scene.style.aspectRatio = `1200 / ${height}`
    scene.innerHTML = prepareImages(layouts[`./${id}.html`]).replace(/\{\{([^}]+)\}\}/g, (_, file) => images[`../assets/optimized/${file.replace(/\.(png|jpg)$/,'.webp')}`])
    for (const layer of scene.querySelectorAll('[data-case], [data-contact]')) {
      const entry = cases[layer.dataset.case]
      const link = document.createElementNS('http://www.w3.org/2000/svg', 'a')
      link.setAttribute('href', entry?.[1] ?? contacts[layer.dataset.contact])
      link.setAttribute('aria-label', entry?.[0] ?? layer.dataset.contact)
      link.setAttribute('target', '_blank')
      link.setAttribute('rel', 'noopener noreferrer')
      link.append(layer.lastElementChild)
      layer.append(link)
    }
    section.append(scene)
    observeImages(scene)
  }
}
