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

// Follow the mouse without replacing the pointer or intercepting clicks.
const bot = document.querySelector('#cursor-bot')
const canFollow = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)')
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
addEventListener('pointermove', event => {
  if (!canFollow.matches || event.pointerType !== 'mouse' || event.buttons) return hideBot()
  const size = bot.width
  targetX = event.clientX + (event.clientX + size + 23 < innerWidth ? 17 : -size - 17)
  targetY = event.clientY + (event.clientY + size + 16 < innerHeight ? 10 : -size - 10)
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
}, {passive:true})
document.documentElement.addEventListener('pointerleave', hideBot)
addEventListener('blur', hideBot)
addEventListener('resize', hideBot)
canFollow.addEventListener('change', hideBot)

