import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './styles.css'
import './qa.css'
import aboutGrain from './assets/about-grain.svg'
import aboutTitle from './assets/about-title-original.svg'
import aboutCopy from './assets/about-copy.svg?raw'
import { mountDesktopSections } from './desktop/sections.js'

gsap.registerPlugin(ScrollTrigger)
const cases = [
  ['Arctic Monkeys','https://www.behance.net/gallery/230388507/longrid-arctic-monkeys?share=1','image-1.png'],
  ['Портфолио маркетолога','https://www.behance.net/gallery/259077261/dizajn-sajta-portfolio-dlja-marketologa','image-2.png'],
  ['Клинический психолог','https://www.behance.net/gallery/259089327/dizajn-soc-setej-dlja-klinicheskogo-psihologa','image-3.png'],
  ['Longread about waterfall','https://www.behance.net/gallery/209665359/longread-about-waterfall','image-4.png'],
  ['Байер-сервис','https://www.behance.net/gallery/246915643/dizajn-socialnyh-setej-bajer-servisa','image-5.png'],
  ['Дневник памяти','https://www.behance.net/gallery/233118295/dizajn-sajta-po-serialu-dnevnik-pamjati','image-6.png'],
  ['Стилист','https://www.behance.net/gallery/258864321/vizualnaja-koncepcija-dlja-soc-setej-stilista','image-7.png'],
  ['Фотограф','https://www.behance.net/gallery/246916047/dizajn-sajta-portfolio-dlja-fotografa','image-8.png'],
]
const optimized = import.meta.glob('./assets/optimized/*.webp', { eager:true, query:'?url', import:'default' })
const asset = name => optimized['./assets/optimized/'+name.replace(/\.(png|jpg)$/,'.webp')]
document.querySelector('#app').innerHTML=`
<div class="noise" aria-hidden="true"></div>
<section class="hero hero-reference"><img class="hero-photo" src="${asset('image-1.png')}" fetchpriority="high" alt="" aria-hidden="true"><span class="hero-photo-noise" aria-hidden="true"></span><nav class="hero-nav" aria-label="Основная навигация"><a href="#about">Обо мне</a><a href="#cases">Кейсы</a><a href="#services">Услуги</a><a href="#process">Процесс работы</a><a href="#contact">Контакты</a></nav><p class="hero-note hero-note--one">Раскрываю людей<br>и бренды через дизайн</p><p class="hero-note hero-note--two">Объединяю маркетинговый<br>подход и визуальную эстетику</p><img class="hero-underlines" src="${new URL('./assets/first-screen-underlines.svg', import.meta.url).href}" alt="" aria-hidden="true"><img class="hero-title" src="${new URL('./assets/first-screen-title.svg', import.meta.url).href}" alt="Вася Садакова"><a class="hero-button" href="#contact"><img src="${new URL('./assets/first-screen-button.svg', import.meta.url).href}" alt=""><span class="hero-button-label">Хочу дизайн</span></a></section>
<section id="about" class="light about">
<div class="about-reference-desktop" aria-label="Обо мне">
  <img class="about-layer" src="${aboutGrain}" alt="">
  <img class="about-layer" src="${aboutTitle}" alt="Обо мне">
  <img class="about-portrait" src="${new URL('./assets/optimized/image-2.webp', import.meta.url).href}" alt="" style="left:13.304666666666668%;top:22.038285714285713%;height:18.714285714285715%;--photo-rotation:-5.78025deg;transform:rotate(var(--photo-rotation))">
  <img class="about-portrait" src="${new URL('./assets/optimized/image-3.webp', import.meta.url).href}" alt="" style="left:16.606083333333334%;top:70.27428571428571%;height:18.714285714285715%;--photo-rotation:9.33444deg;transform:rotate(var(--photo-rotation))">
  <img class="about-portrait" src="${new URL('./assets/optimized/image-4.webp', import.meta.url).href}" alt="" style="left:50.743500000000004%;top:70.41857142857143%;height:18.714285714285715%;--photo-rotation:-9.44222deg;transform:rotate(var(--photo-rotation))">
  <img class="about-portrait" src="${new URL('./assets/optimized/image-5.webp', import.meta.url).href}" alt="" style="left:35.067083333333336%;top:44.19857142857143%;height:18.571428571428573%;--photo-rotation:5.78845deg;transform:rotate(var(--photo-rotation))">
  <img class="about-portrait" src="${new URL('./assets/optimized/image-6.webp', import.meta.url).href}" alt="" style="left:73.24608333333333%;top:53.15571428571428%;height:18.714285714285715%;--photo-rotation:9.08159deg;transform:rotate(var(--photo-rotation))">
  ${aboutCopy}
</div><div class="about-legacy"><p class="kicker">01 / ОБО МНЕ</p><h2 class="reveal">Обо мне</h2><div class="copy"><p>Умело раскрываю суть нужного результата</p><p>вашего бренда через визуальный стиль. Понимаю что подойдёт именно вам и как отразить это в дизайне, чтобы достичь нужного результата</p><p>16 лет. Figma, Tilda, Adobe Photoshop, Adobe Illustrator, Midjourney, Claude Code, ChatGPT</p></div><div class="about-images"><img src="${asset('image-9.png')}" alt="Фрагмент визуальной концепции" loading="lazy"><img src="${asset('image-10.png')}" alt="Фрагмент визуальной концепции" loading="lazy"><img src="${asset('image-11.png')}" alt="Фрагмент визуальной концепции" loading="lazy"></div></div></section>
<section id="cases" class="dark cases"><p class="kicker">02 / КЕЙСЫ</p><h2>Кейсы</h2><div class="grid">${cases.map(([title,href,image],i)=>`<a class="card card--${i+1}" href="${href}" target="_blank" rel="noopener noreferrer"><span>0${i+1}</span><img src="${asset(image)}" alt="${title}" loading="lazy"><b>${title}</b></a>`).join('')}</div></section>
<section id="services" class="light underlines"><p class="kicker">03 / УСЛУГИ</p><h2>Услуги</h2><p class="line">Сайт <small>срок 10–14 дней · от 35.000 ₽</small></p><p class="line">Дизайн соц. сетей <small>срок 5–7 дней · 15.000 ₽</small></p><p class="line">Лонгрид <small>срок 3–5 дней · от 5.000 ₽</small></p><p class="line">Визуальная концепция <small>срок 5–7 дней · от 5.000 ₽</small></p></section>
<section id="process" class="light process"><p class="kicker">04 / ПРОЦЕСС РАБОТЫ</p><h2>Процесс работы</h2><ol><li>После 50% предоплаты я отправляю вам бриф, который нужно заполнить</li><li>После брифа я понимаю вашу нишу и ваших конкурентов</li><li>Разрабатываю концепцию, в которую входит идея, метафора, фирменные цвета, шрифты, вёрстка и мудборд</li><li>Разрабатываю дизайн на основе концепции и вношу правки, если есть</li><li>Передаю готовые файлы или запускаю сайт в согласованный срок</li></ol></section>
<section id="contact" class="pink contact"><h2 class="reveal">Хочу дизайн</h2><a class="blob dark-blob" href="https://t.me/sadakovavaa" target="_blank" rel="noopener noreferrer">Написать в Telegram</a><p>*Признана экстремистской организацией и запрещена на территории РФ</p></section><footer class="dark footer"><span>Instagram* @sadakovava</span><span>telegram @sadakovavaa</span></footer>`

const desktopHero = document.querySelector('.hero-reference')
mountDesktopSections(cases)
const mobileWidth = matchMedia('(max-width: 700px)')
function loadMobileLayout() {
  if (mobileWidth.matches) import('./mobile/layout.js').then(({ mountMobile }) => mountMobile(cases))
}
loadMobileLayout()
mobileWidth.addEventListener('change', loadMobileLayout)
desktopHero.querySelector('.hero-underlines').insertAdjacentHTML('afterend', heroCaption)
const fitDesktopHero = () => {
  if (innerWidth > 1200) desktopHero.style.zoom = (innerWidth / 1200).toFixed(4)
  else desktopHero.style.zoom = ''
}
fitDesktopHero()
addEventListener('resize', fitDesktopHero, { passive: true })

const ENABLE_MOTION=false
if(ENABLE_MOTION&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  gsap.utils.toArray('.reveal').forEach(el=>gsap.fromTo(el,{scale:.42,transformOrigin:'left center'},{scale:1,ease:'none',scrollTrigger:{trigger:el,start:'top 88%',end:'top 30%',scrub:1}}))
  gsap.utils.toArray('.card').forEach((el,i)=>gsap.fromTo(el,{y:160,rotate:i%2?5:-5,opacity:0},{y:0,rotate:0,opacity:1,scrollTrigger:{trigger:el,start:'top 92%',end:'top 55%',scrub:1}}))
  gsap.utils.toArray('.line').forEach(el=>gsap.fromTo(el,{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',scrollTrigger:{trigger:el,start:'top 85%',end:'top 55%',scrub:1}}))
}
import heroCaption from './assets/hero-caption.svg?raw'
import { installMotion } from './motion.js'
desktopHero.querySelector('.hero-button').setAttribute('href','https://t.me/sadakovavaa')
Object.assign(desktopHero.querySelector('.hero-button'), {target:'_blank',rel:'noopener noreferrer'})
installMotion(gsap, ScrollTrigger)
document.querySelector('#app').setAttribute('aria-busy','false')
