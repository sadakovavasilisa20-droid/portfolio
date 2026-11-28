import './motion.css'
import { observeContinuousMotion } from './visibility-motion.js'

function captions(root) {
  for (const item of root.querySelectorAll('.hero-nav a, g[filter]:has(> text)')) {
    const text = item.querySelector('text')
    if (text && text.getAttribute('fill')?.toUpperCase() !== '#FF7ACB') continue
    item.classList.add('interactive-caption')
    const filterId = item.getAttribute('filter')?.match(/#([^)]+)/)?.[1]
    if (filterId) {
      const blur = item.closest('svg').querySelector('#'+CSS.escape(filterId)+' feGaussianBlur')
      if (blur) item.style.setProperty('--caption-blur',blur.getAttribute('stdDeviation')+'px')
    }
    const control = item.closest('a') || item
    if (!control.matches('a')) control.setAttribute('tabindex','0')
    if (control.dataset.captionReady) continue
    control.dataset.captionReady = 'true'
    control.addEventListener('keydown', e => {
      if (e.key === ' ' || (!control.matches('a') && e.key === 'Enter')) {
        e.preventDefault()
        item.classList.toggle('clear-caption')
      }
    })
    control.addEventListener('click', e => {
      if (matchMedia('(hover: none)').matches && e.detail) {
        e.preventDefault()
        item.classList.toggle('clear-caption')
      }
    })
  }
}

export function installMotion(gsap, ScrollTrigger) {
  let media
  const gallery = {played:false,open:false}
  const drawnLines = new Set()
  const traced = new Set()
  function setup() {
    media?.revert()
    media = gsap.matchMedia()
    captions(document.querySelector('.hero-reference'))
    captions(document.querySelector('#about'))
    media.add({mobile:'(max-width:700px)', desktop:'(min-width:701px)', reduce:'(prefers-reduced-motion:reduce)'}, ctx => {
      const {mobile,reduce} = ctx.conditions
      const scene = id => document.querySelector('#'+id+' > '+(mobile?'.mobile-layout':id==='about'?'.about-reference-desktop':'.desktop-scene'))
      if (!scene('about')) return
      const cleanupGallery = setupGallery(scene('cases'),mobile,reduce,gallery,gsap,ScrollTrigger)
      if (reduce) return cleanupGallery
      const continuous = observeContinuousMotion()
      document.querySelectorAll('.hero-photo-noise, .hero-button, .about-reference-desktop, #contact').forEach(element => continuous.track(element))
      const timeline = section => gsap.timeline({scrollTrigger:{trigger:section,start:'clamp(top 90%)',end:'clamp(bottom 80%)',scrub:0.35}})
      for (const id of ['about','contact']) {
        const root = scene(id)
        const title = id==='about' ? root.children[mobile?2:1] : root.children[mobile?2:3].lastElementChild
        const box = title.getBoundingClientRect(), bounds = root.getBoundingClientRect()
        const ratio = bounds.width/(mobile?320:1200)
        const [x,y,w,h] = id==='about' ? (mobile?[126.3,196.3,66.426,39.365]:[543,317,113,66]) : (mobile?[141,303,37,22]:[541,434,138,55])
        const tl = id==='about' ? gsap.timeline({scrollTrigger:mobile
          ? {trigger:root,start:'center 68%',end:'center 30%',scrub:.2}
          : {trigger:root.parentElement,start:'top top',end:()=>'+='+innerHeight*1.05,pin:root.parentElement,scrub:.25,anticipatePin:1}}) : timeline(root)
        const viewScale = id==='contact'?ratio:1
        tl.from(title,{transformOrigin:'0% 0%',x:(bounds.left-box.left+x*ratio)/viewScale,y:(bounds.top-box.top+y*ratio)/viewScale,scaleX:w*ratio/box.width,scaleY:h*ratio/box.height,ease:'none'})
        if(id==='about'){
          tl.from(Array.from(root.children).slice(mobile?3:2),{opacity:0,stagger:.07})
        }
      }
      const services = scene('services')
      const lines = services.querySelectorAll('path[id^="Line "]')
      lines.forEach((line,i)=>{
        const key=mobile+'-'+i
        if(!drawnLines.has(key)) gsap.fromTo(line,{clipPath:'inset(-2px 100% -2px 0) stroke-box'},
          {clipPath:'inset(-2px -2px -2px -2px) stroke-box',duration:.48,delay:i*.12,onComplete:()=>drawnLines.add(key),scrollTrigger:{trigger:line,start:'top 77%',once:true}})
      })
      const process = scene('process')
      const objects = [...process.querySelectorAll('g[id^="IMG_"] > rect')].map(rect=>{
        const b=rect.getBBox()
        return {rect,x:b.x+b.width/2,y:b.y+b.height/2,paths:[]}
      }).sort((a,b)=>a.y-b.y)
      for(const path of process.querySelectorAll('path[stroke="white"]')){
        if(path.closest('defs,mask')) continue
        const b=path.getBBox()
        const distance=o=>Math.hypot(o.x-b.x-b.width/2,o.y-b.y-b.height/2)
        const obj=objects.reduce((a,b)=>distance(a)<distance(b)?a:b)
        obj.paths.push(path)
      }
      const trace=gsap.timeline({paused:true})
      let allowed=0
      objects.forEach(({rect,x,y,paths},i)=>{
        const key=mobile+'-'+i
        const tilt=(i%2?-1:1)*(mobile?1.6:2.5)
        const duration=1.4+i*.19, svgOrigin=x+' '+y
        const targets=[rect,...paths]
        const sway=gsap.timeline({paused:true})
          .to(targets,{svgOrigin,rotation:tilt,duration,ease:'sine.inOut'})
          .to(targets,{svgOrigin,rotation:-tilt,duration:duration*2,yoyo:true,repeat:-1,ease:'sine.inOut'})
        const outlines=[...new Set(paths.map(p=>p.parentElement))]
        continuous.track(rect,sway,()=>traced.has(key))
        if(traced.has(key)){gsap.set(outlines,{filter:'none'});continuous.sync();return}
        const start=trace.duration()
        trace.addPause(start,()=>{if(allowed>i)trace.play()})
        gsap.set(outlines,{filter:'blur('+(mobile?1:2)+'px)'})
        for(const path of paths){
          const original=path.getAttribute('d'), parts=original.match(/M[^M]+/g)
          const progress={count:0}
          path.setAttribute('d','')
          trace.to(progress,{count:parts.length,duration:.54,ease:'none',onUpdate:()=>path.setAttribute('d',parts.slice(0,Math.floor(progress.count)).join(' '))},start)
          ctx.add(()=>()=>path.setAttribute('d',original))
        }
        trace.to(outlines,{filter:'blur(0px)',duration:.22,onComplete:()=>{traced.add(key);continuous.sync()}})
        ScrollTrigger.create({trigger:rect,start:'center 83%',once:true,onEnter:()=>{allowed=Math.max(allowed,i+1);trace.play()}})
      })
      const grains = [...document.querySelectorAll((mobile?'.mobile-layout':'.desktop-scene')+' feTurbulence')]
      const seeds = grains.map(g=>Number(g.getAttribute('seed')))
      let frame = 0
      const visible = new Set()
      const observer = new IntersectionObserver(entries=>entries.forEach(e=>e.isIntersecting?visible.add(e.target):visible.delete(e.target)))
      grains.forEach(g=>observer.observe(g.closest('svg')))
      const timer = setInterval(()=>{
        if(document.hidden)return
        frame=(frame+1)%4
        grains.forEach((g,i)=>{if(visible.has(g.closest('svg')))g.setAttribute('seed',seeds[i]+frame)})
      },200)
      ScrollTrigger.refresh()
      return ()=>{continuous.dispose();cleanupGallery();clearInterval(timer);observer.disconnect();grains.forEach((g,i)=>g.setAttribute('seed',seeds[i]))}
    })
  }
  document.addEventListener('mobile-layout-ready',setup)
  setup()
}

function setupGallery(scene,mobile,reduce,state,gsap,ScrollTrigger){
  const section=scene.parentElement
  const layers=[...scene.children]
  const links=[...scene.querySelectorAll('a')]
  const cards=links.map(link=>{
    if(!mobile) return link.lastElementChild
    const svg=link.querySelector('svg')
    if(svg.lastElementChild.matches('g.case-art')) return svg.lastElementChild
    const group=document.createElementNS(svg.namespaceURI,'g')
    group.classList.add('case-art')
    group.append(svg.lastElementChild)
    svg.append(group)
    return group
  })
  // Each exported mobile caption shares the coordinate system of its photograph.
  if(mobile){
    const boxes=cards.map(card=>card.getBBox())
    for(const layer of layers.slice(layers.lastIndexOf(links.at(-1))+1)){
      if(!layer.matches('svg')) continue
      const art=layer.lastElementChild,b=art.getBBox(),x=b.x+b.width/2,y=b.y+b.height/2
      const index=boxes.findIndex(r=>x>=r.x-1&&x<=r.x+r.width+1&&y>=r.y-1&&y<=r.y+r.height+1)
      if(index>=0){cards[index].append(art);layer.remove()}
    }
  }
  if(reduce || state.played)return ()=>{}
  const centers=mobile
    ? [[152.41,266.69],[162.18,283.7],[162.07,275.37],[169.91,284.22],[152.29,283.61],[160.12,284.22],[150.75,283.61],[160.12,283.7]]
    : [[584.5,459.87],[603.47,492.91],[603.27,476.73],[618.48,493.92],[584.27,492.73],[599.48,493.92],[581.27,492.73],[599.48,492.92]]
  const width=mobile?320:1200, height=mobile?795:1629, top=mobile?864:1400
  const compactHeight=mobile?432:700
  const revealStart=1.8
  const revealDuration=26/30+7/120
  const headings=layers.slice(2,6) // Title, instruction and its two underlines.
  const geometry=cards.map((card,i)=>{
    const box=card.getBBox()
    const scale=(mobile?102.46:199)/box.width
    const rotation=i%2?4.87:-4.75
    const radians=Math.abs(rotation)*Math.PI/180
    const halfX=scale*(box.width*Math.cos(radians)+box.height*Math.sin(radians))/2
    const halfY=scale*(box.height*Math.cos(radians)+box.width*Math.sin(radians))/2
    return {box,scale,rotation,halfX,halfY}
  })
  const stackOffset=(axis,half,midpoint)=>{
    const min=Math.min(...centers.map((center,i)=>center[axis]-geometry[i][half]))
    const max=Math.max(...centers.map((center,i)=>center[axis]+geometry[i][half]))
    return midpoint-(min+max)/2
  }
  const stackX=stackOffset(0,'halfX',width/2)
  const stackY=stackOffset(1,'halfY',compactHeight/2)
  // The section clips a full-size scene. Its in-flow extent can grow without resizing SVGs.
  scene.classList.add('cases-fixed-scene')
  gsap.set(section,{paddingBottom:100*compactHeight/width+'%'})
  gsap.set(headings,{opacity:0})
  const wrappers=[]
  const restore=()=>{
    wrappers.splice(0).forEach(({wrapper,svg,viewBox})=>{
      svg.setAttribute('viewBox',viewBox)
      wrapper.replaceWith(wrapper.firstElementChild)
    })
    scene.classList.remove('cases-fixed-scene')
    section.style.removeProperty('padding-bottom')
    headings.forEach(layer=>layer.style.removeProperty('opacity'))
  }
  const sequence=gsap.timeline({paused:true,onComplete:()=>{
    state.played=true
    restore()
    ScrollTrigger.refresh(true)
  }})
  cards.forEach((card,i)=>{
    const {box:b,scale,rotation}=geometry[i]
    const [cx,cy]=centers[i]
    const centerX=b.x+b.width/2, centerY=b.y+b.height/2-top
    const layer=mobile?links[i]:card.closest('svg')
    const wrapper=document.createElement('div')
    wrapper.className='case-motion-layer'
    // Keep the compositor surface close to the painted artwork, including its stroke.
    const svg=mobile?layer.querySelector('svg'):layer
    const viewBox=svg.getAttribute('viewBox')
    const paintWidth=b.width+4, paintHeight=b.height+4
    const order=mobile?[1,2,4,3,5,6,8,7].indexOf(Number(layer.dataset.target)):i
    Object.assign(wrapper.style,{left:100*(b.x-2)/width+'%',top:100*(b.y-top-2)/height+'%',
      width:100*paintWidth/width+'%',height:100*paintHeight/height+'%',zIndex:String(order+1)})
    svg.setAttribute('viewBox',[b.x-2,b.y-2,paintWidth,paintHeight].join(' '))
    layer.replaceWith(wrapper)
    wrapper.append(layer)
    wrappers.push({wrapper,svg,viewBox})
    const pose={xPercent:100*(cx+stackX-centerX)/paintWidth,yPercent:100*(cy+stackY-centerY)/paintHeight,
      scale,rotation,transformOrigin:'50% 50%',force3D:true}
    sequence.fromTo(wrapper,{...pose,yPercent:pose.yPercent+100*(mobile?17:33)/paintHeight,opacity:0},
      {...pose,opacity:1,duration:10/30,ease:'power2.out'},order*5/30)
    sequence.to(wrapper,{xPercent:0,yPercent:0,scale:1,rotation:0,duration:26/30,ease:'power2.inOut'},revealStart+order/120)
  })
  sequence.to(section,{paddingBottom:100*height/width+'%',duration:revealDuration,ease:'power2.inOut'},revealStart)
  sequence.to(headings,{opacity:1,duration:.7,ease:'power1.out'},revealStart)
  // Measure after the preceding section has reserved its pin spacing.
  ScrollTrigger.create({
    trigger:section,
    start:()=> 'top+='+compactHeight/2*scene.clientWidth/width+' center',
    refreshPriority:-1,
    once:true,
    onEnter:()=>sequence.play()
  })
  return restore
}
