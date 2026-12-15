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

