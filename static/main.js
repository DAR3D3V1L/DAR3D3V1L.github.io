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
function markSection() {
  const end = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  const about = document.querySelector('#about').getBoundingClientRect().top
  const current = end && location.hash === '#about' && about >= 0 ? links.find(a => a.hash === '#about') : end ? links.at(-1) : links.filter(a => document.querySelector(a.hash).getBoundingClientRect().top <= 150).pop()
  links.forEach(a => a.classList.toggle('active', a === current))
}
addEventListener('scroll', markSection, {passive:true})
markSection()

addEventListener('hashchange', markSection)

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
const count = controls.querySelector('.project-count')
const progress = controls.querySelector('.project-progress')
function projectStep() {
  return cards[1].offsetLeft - cards[0].offsetLeft
}
function updateProjects() {
  const step = projectStep()
  const first = Math.round(track.scrollLeft / step)
  const last = Math.min(cards.length, first + Math.round(track.clientWidth / step))
  const range = last === first + 1 ? String(last) : (first + 1) + '–' + last
  const label = range + ' / ' + cards.length
  if (count.textContent === label) return
  count.textContent = label
  back.disabled = first === 0
  next.disabled = last === cards.length
  progress.style.setProperty('--progress', last / cards.length * 100 + '%')
  cards.forEach((card, i) => {
    if (i < first || i >= last) card.querySelector('details').open = false
  })
}
function slide(direction) {
  track.scrollBy({left: direction * projectStep()})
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
}

// Keep native gestures and clicks independent of the decoration.
const bot = document.querySelector('#cursor-bot')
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
  const tilt = Math.max(-18, Math.min(18, (targetX - x) * .16))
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
  idle = setTimeout(hideBot, 1300)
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
  moveBot(mx + (mx + 75 < innerWidth ? 17 : -69), my + (my + 68 < innerHeight ? 10 : -62), 52)
}, {passive:true})

function trackTouch(event) {
  touchMode = true
  touching = event.touches.length > 0
  if (!touching) return
  if (!canFollow.matches || event.touches.length !== 1) return hideBot()
  const {clientX: tx, clientY: ty} = event.touches[0]
  // Stay above the fingertip, flipping below it near the top edge.
  moveBot(tx - 19, ty > 90 ? ty - 82 : ty + 44, 38)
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
  moveBot(active ? targetX : innerWidth - 50, Math.max(76, Math.min(innerHeight - 60, top)), 38)
}, {passive:true})
document.documentElement.addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse') hideBot()
})
addEventListener('blur', hideBot)
addEventListener('resize', () => {
  if (!touchMode) hideBot()
  else if (bot.classList.contains('following')) moveBot(targetX, targetY, 38)
})
canFollow.addEventListener('change', hideBot)

