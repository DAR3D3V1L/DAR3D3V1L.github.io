const toggle = document.querySelector('.menu')
const nav = document.querySelector('nav')
function menu(open) {
  toggle.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('open', open)
  toggle.textContent = open ? '×' : '☰'
}
toggle.onclick = () => menu(!nav.classList.contains('open'))
document.addEventListener('click', e => { if (!toggle.contains(e.target)) menu(false) })
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); toggle.focus() }
})
const links = [...nav.querySelectorAll('a')]
const backTop = document.querySelector('.back-top')
const ring = backTop.querySelector('circle')
backTop.classList.add('floating')
function markSection() {
  const distance = document.documentElement.scrollHeight - innerHeight
  const end = scrollY >= distance - 2
  backTop.classList.toggle('visible', scrollY > innerHeight * .7)
  ring.style.strokeDashoffset = 1 - Math.max(0, Math.min(1, scrollY / (distance || 1)))
  const about = document.querySelector('#about').getBoundingClientRect().top
  const current = end && location.hash === '#about' && about >= 0 ? links.find(a => a.hash === '#about') : end ? links.at(-1) : links.filter(a => document.querySelector(a.hash).getBoundingClientRect().top <= 150).pop()
  for (const link of links) {
    if (link === current && !link.hasAttribute('aria-current')) link.setAttribute('aria-current', 'location')
    if (link !== current && link.hasAttribute('aria-current')) link.removeAttribute('aria-current')
  }
}
addEventListener('scroll', markSection, {passive:true})
addEventListener('resize', markSection)
new ResizeObserver(markSection).observe(document.body)
markSection()

addEventListener('hashchange', markSection)

const pauseSkills = document.querySelector('.skills-toggle')
pauseSkills.hidden = false
pauseSkills.addEventListener('click', () => {
  const paused = pauseSkills.closest('.skills').classList.toggle('paused')
  pauseSkills.setAttribute('aria-label', paused ? 'Resume skill animation' : 'Pause skill animation')
})

const themeButton = document.querySelector('.theme')
function syncButton() {
  const dark = document.documentElement.dataset.theme === 'dark'
  themeButton.setAttribute('aria-pressed', String(dark))
  themeButton.title = dark ? 'Switch to light mode' : 'Switch to dark mode'
}
themeButton.addEventListener('click', () => {
  preference = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem('theme', preference) } catch {}
  applyTheme()
  syncButton()
})
scheme.addEventListener('change', syncButton)
syncButton()

const track = document.querySelector('#project-track')
const cards = [...track.children]
const controls = document.querySelector('.project-controls')
const [back, next] = controls.querySelectorAll('button')
const projects = document.querySelector('#projects')
const dots = controls.querySelector('.project-dots')
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
let timer, hovering = false, held = false, inView = false
let first = 0
function scheduleSlide() {
  clearTimeout(timer)
  if (!inView || document.hidden || hovering || held || reducedMotion.matches ||
      projects.querySelector('details[open], :focus-visible') || dots.childElementCount < 2) return
  timer = setTimeout(() => slide(1), 2500)
}
function goToProject(index) {
  const left = cards[index].offsetLeft - cards[0].offsetLeft
  track.scrollTo({left})
  scheduleSlide()
}
function slide(direction) {
  const total = dots.childElementCount
  goToProject((first + direction + total) % total)
}
function updateProjects() {
  const step = cards[1].offsetLeft - cards[0].offsetLeft
  const visible = Math.max(1, Math.round(track.clientWidth / step))
  const positions = cards.length - visible + 1
  const current = Math.max(0, Math.min(positions - 1, Math.round(track.scrollLeft / step)))
  if (positions !== dots.childElementCount) {
    dots.replaceChildren()
    for (let i = 0; i < positions; i++) {
      const dot = document.createElement('button')
      const names = cards.slice(i, i + visible).map(card => card.querySelector('h3').textContent.trim())
      dot.setAttribute('aria-label', 'Show ' + names.join(' and '))
      dot.setAttribute('aria-controls', track.id)
      dot.onclick = () => goToProject(i)
      dots.append(dot)
    }
    scheduleSlide()
  } else if (current === first) return
  first = current
  Array.from(dots.children).forEach((dot, i) => dot.setAttribute('aria-current', String(i === first)))
  cards.forEach((card, i) => {
    if (i < first || i >= first + visible) card.querySelector('details').open = false
  })
}
if (cards.length > 1) {
  controls.hidden = false
  track.classList.add('enhanced')
  back.onclick = () => slide(-1)
  next.onclick = () => slide(1)
  track.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    slide(event.key === 'ArrowRight' ? 1 : -1)
  })
  track.addEventListener('scroll', updateProjects, {passive:true})
  new ResizeObserver(updateProjects).observe(track)
  updateProjects()

  // Touch browsers can keep :hover active long after a tap.
  projects.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return
    hovering = true
    scheduleSlide()
  })
  projects.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return
    hovering = false
    scheduleSlide()
  })
  for (const type of ['touchstart', 'touchend', 'touchcancel']) {
    projects.addEventListener(type, event => {
      held = event.touches.length > 0
      scheduleSlide()
    }, {passive:true})
  }
  projects.addEventListener('focusin', scheduleSlide)
  projects.addEventListener('focusout', scheduleSlide)
  projects.addEventListener('toggle', scheduleSlide, true)
  document.addEventListener('visibilitychange', scheduleSlide)
  reducedMotion.addEventListener('change', scheduleSlide)
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .5
    scheduleSlide()
  }, {threshold:.5}).observe(track)
}

// Keep native gestures and clicks independent of the decoration.
const bot = document.querySelector('#cursor-bot')
const mouseSize = bot.width
const touchSize = 32
const canFollow = matchMedia('(prefers-reduced-motion: no-preference)')
let x, y, targetX, targetY, frame, previous, idle
function hideBot() {
  clearTimeout(idle)
  cancelAnimationFrame(frame)
  frame = 0
  bot.classList.remove('following')
}
function follow(time) {
  const ease = 1 - Math.exp(-Math.max(1, time - previous) / 72)
  previous = time
  x += (targetX - x) * ease
  y += (targetY - y) * ease
  const tilt = Math.max(-12, Math.min(12, (targetX - x) * .12))
  bot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + tilt + 'deg)'
  frame = Math.hypot(targetX - x, targetY - y) > .2 ? requestAnimationFrame(follow) : 0
}
function moveBot(left, top, size) {
  bot.width = bot.height = size
  targetX = Math.max(6, Math.min(left, innerWidth - size - 6))
  targetY = Math.max(6, Math.min(top, innerHeight - size - 6))
  if (!bot.classList.contains('following')) {
    x = targetX
    y = targetY
    bot.hidden = false
    bot.classList.add('following')
  }
  if (!frame) {
    previous = performance.now()
    frame = requestAnimationFrame(follow)
  }
  clearTimeout(idle)
  idle = setTimeout(hideBot, 1000)
}
const coarse = matchMedia('(pointer: coarse)')
let touchMode = coarse.matches
let touching = false
let lastScroll = scrollY

addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !canFollow.matches) return
  touchMode = false
  if (event.buttons) return hideBot()
  const {clientX: mx, clientY: my} = event
  const dx = mx + mouseSize + 23 < innerWidth ? 17 : -mouseSize - 17
  const dy = my + mouseSize + 16 < innerHeight ? 10 : -mouseSize - 10
  moveBot(mx + dx, my + dy, mouseSize)
}, {passive:true})

function trackTouch(event) {
  touchMode = true
  touching = event.touches.length > 0
  if (!touching) return
  if (!canFollow.matches || event.touches.length !== 1 || backTop.contains(event.target)) return hideBot()
  const {clientX: tx, clientY: ty} = event.touches[0]
  // Stay above the fingertip, flipping below it near the top edge.
  moveBot(tx - touchSize / 2, ty > touchSize + 50 ? ty - touchSize - 44 : ty + 44, touchSize)
}
for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) {
  addEventListener(type, trackTouch, {passive:true})
}
addEventListener('scroll', () => {
  const delta = scrollY - lastScroll
  lastScroll = scrollY
  if (!delta || !touchMode || touching || !canFollow.matches) return
  // Coast with momentum, or start at the edge for scroll-only input.
  const active = bot.classList.contains('following')
  const top = (active ? targetY : innerHeight * .55) - delta * .22
  moveBot(active ? targetX : innerWidth - touchSize - 12, Math.max(76, Math.min(innerHeight - touchSize - 22, top)), touchSize)
}, {passive:true})
document.documentElement.addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse') hideBot()
})
addEventListener('blur', hideBot)
addEventListener('resize', () => {
  if (!touchMode) hideBot()
  else if (bot.classList.contains('following')) moveBot(targetX, targetY, touchSize)
})
canFollow.addEventListener('change', hideBot)

