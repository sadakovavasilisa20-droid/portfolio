import './layout.css'
import { prepareImages, observeImages } from '../image-loading.js'

const layouts = import.meta.glob('./*.html', { eager: true, query: '?raw', import: 'default' })
const images = import.meta.glob('../assets/optimized/image-*.webp', { eager: true, query: '?url', import: 'default' })
const heights = { hero: 432, about: 432, cases: 795, services: 432, process: 711, contact: 380 }
const socials = { telegram: 'https://t.me/sadakovavaa', instagram: 'https://www.instagram.com/sadakovava/' }
const labels = { about: 'Обо мне', cases: 'Кейсы', services: 'Услуги', process: 'Процесс работы', contact: 'Контакты' }

export function mountMobile(cases) {
  if (document.querySelector('.mobile-layout')) return
  for (const [name, height] of Object.entries(heights)) {
    const section = document.querySelector(name === 'hero' ? '.hero-reference' : '#' + name)
    const layout = document.createElement('div')
    layout.className = 'mobile-layout'
    layout.style.aspectRatio = `320 / ${height}`
    const markup = layouts[`./${name}.html`]
    layout.innerHTML = (name === 'hero' ? markup : prepareImages(markup)).replace(/\{\{([^}]+)\}\}/g, (_, file) => images[`../assets/optimized/${file.replace(/\.(png|jpg)$/,'.webp')}`])
    for (const link of layout.querySelectorAll('a[data-target]')) {
      const key = link.dataset.target
      const entry = cases[Number(key) - 1]
      link.href = entry?.[1] ?? socials[key] ?? '#' + key
      link.setAttribute('aria-label', entry?.[0] ?? labels[key] ?? key)
      if (link.origin !== location.origin) {
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
      }
    }
    section.append(layout)
    if(name !== 'hero') observeImages(layout)
    if (name === 'hero') Object.assign(layout.querySelector('a:last-of-type'), {
      href: socials.telegram, target: '_blank', rel: 'noopener noreferrer'
    })
  }
  document.dispatchEvent(new Event('mobile-layout-ready'))
}
