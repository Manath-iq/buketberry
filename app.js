const flowers = [
  ['peony','Пион','о нежности','Пышные пионы и мягкие розовые оттенки','нежный букет с пионами'],
  ['rose','Роза','о любви','Коралловые розы и немного зелени','букет с коралловыми розами'],
  ['sun','Подсолнух','о радости','Солнечные подсолнухи и мелкие белые цветы','яркий букет с подсолнухами']
]
const seasons = [
  ['spring','Весна','Первое тепло','Розовые тюльпаны и голубой дельфиниум','весенний букет «Первое тепло»'],
  ['summer','Лето','Солнце в ладонях','Подсолнухи, пионы и ромашки','летний букет «Солнце в ладонях»'],
  ['autumn','Осень','Мёд и багрянец','Оранжевые георгины и бордовая листва','осенний букет «Мёд и багрянец»'],
  ['winter','Зима','Тихий декабрь','Красные розы, белый амариллис и хвоя','зимний букет «Тихий декабрь»']
]
const works = [
  ['bb2410','С медвежонком','Розовые розы и мягкая игрушка','букет с медвежонком'],
  ['bb2413','В корзине','Розовые гортензии и воздушные перья','корзину с гортензиями и перьями'],
  ['bb2416','Иней','Светлые розы и серебристые веточки','светлый букет с морозными веточками'],
  ['bb2419','Лимон и роза','Розовые розы и жёлтые акценты','букет с розовыми розами и жёлтыми акцентами']
]
const find = selector => document.querySelector(selector)
find('.chips').innerHTML = flowers.map(([id,name,meaning], i) => `
  <button class="chip" data-pick="${i}">
    <img src="assets/${id}.webp" alt="">
    <span>${name} скажет<br>${meaning}</span>
    <svg><use href="#up"/></svg>
  </button>`).join('')
find('.collection').innerHTML = seasons.map(([id,season,name,description], i) => `
  <article class="${id}">
    <img loading="lazy" src="assets/${id}.webp" alt="${description}">
    <div><b>${season}</b><h3>${name}</h3>
    <p>${description}</p>
    <button class="pill" data-pick="${flowers.length+i}">Хочу такой букет</button></div>
  </article>`).join('')

find('.gallery').innerHTML = works.map(([id,name,description], i) => `
  <button data-pick="${flowers.length+seasons.length+i}">
    <img src="assets/${id}.jpg" loading="lazy" alt="${description}">
    <span>${name} <svg><use href="#up"/></svg></span>
  </button>`).join('')

const shop = find('#shop')
const phones = document.querySelectorAll('.shops .phone')
phones.forEach(phone => shop.add(new Option(phone.parentElement.firstElementChild.textContent.trim(), phone.href)))
shop.onchange = () => {
  find('.call').href = shop.value
  find('.call').textContent = 'Позвонить ' + phones[shop.selectedIndex].textContent
}
shop.onchange()

const menu = find('#menu')
function toggle(open) {
  menu.setAttribute('aria-expanded', open)
  find('nav').classList.toggle('open', open)
}
document.addEventListener('click', e => toggle(menu.contains(e.target) && menu.getAttribute('aria-expanded') === 'false'))
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') toggle(false)
})

const dialog = find('dialog')
// A manual popover keeps the petals above the modal without delaying keyboard focus.
const wave = document.createElement('div')
wave.className = 'flower-wave'
wave.popover = 'manual'
wave.setAttribute('aria-hidden', 'true')
document.body.append(wave)
function clearWave() {
  wave.hidePopover?.()
  wave.replaceChildren()
  dialog.classList.remove('blooming')
}
dialog.addEventListener('close', clearWave)

function bloom(button) {
  if (!wave.showPopover || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const source = button.querySelector('img')
  const rect = source.getBoundingClientRect()
  const x = rect.left + rect.width / 2
  const y = rect.top + rect.height / 2
  dialog.classList.add('blooming')
  wave.showPopover()
  const width = wave.clientWidth, height = wave.clientHeight
  const step = Math.max(92, Math.max(width, height) / 8)
  const reach = Math.hypot(Math.max(x, width-x), Math.max(y, height-y))
  const motions = []
  for (let row = 0; row * step < height + step/2; row++) {
    for (let col = 0; col * step < width + step/2; col++) {
      const cx = (col + (row % 2) * .5) * step
      const cy = row * step
      const distance = Math.hypot(cx-x, cy-y) / reach
      const size = step * (1.65 + Math.random() * .38)
      const flower = source.cloneNode()
      flower.style.cssText = `width:${size}px;left:${cx-size/2}px;top:${cy-size/2}px`
      wave.append(flower)
      const angle = Math.random() * 360
      const motion = flower.animate([
        {transform:`translate(${(x-cx)*.2}px,${(y-cy)*.2}px) rotate(${angle-35}deg) scale(0)`, easing:'cubic-bezier(.22,.7,.25,1)'},
        {transform:`translate(0,0) rotate(${angle}deg) scale(1)`, offset:.43, opacity:1},
        {transform:`translate(0,-5%) rotate(${angle+5}deg) scale(1.02)`, offset:.59, opacity:1, easing:'ease-in'},
        {transform:`translate(0,-32%) rotate(${angle+28}deg) scale(.5)`, opacity:0}
      ], {duration:760, delay:distance*300, fill:'both'})
      motions.push(motion.finished)
    }
  }
  Promise.all(motions).then(clearWave, () => {}) // Closing early cancels the animations.
}

const wish = find('#wish')
const copy = find('.copy')
const drafts = new Map()
let current
const resetCopy = () => copy.textContent = 'Скопировать текст'
for (const button of document.querySelectorAll('[data-pick]')) {
  button.onclick = () => {
    current = button.dataset.pick
    const work = works[current - flowers.length - seasons.length]
    const [id,,title,description,request] = work ? [work[0],null,...work.slice(1)] : [...flowers,...seasons][current] ||
      ['spring','','Свой букет','Расскажите, кому дарите цветы и какие оттенки нравятся.','букет']
    find('dialog img').src = 'assets/' + id + (work ? '.jpg' : '.webp')
    find('#order').textContent = flowers[current] ? 'Букет ' + title : title
    find('dialog p').textContent = description
    const example = work ? ' по фото из публикации https://t.me/buketberry_nk/' + id.slice(2) + '\n' : '. '
    wish.value = drafts.get(current) ?? 'Здравствуйте! Хочу заказать ' + request + example + 'Подскажите, какие цветы сейчас есть и сколько будет стоить заказ?'
    resetCopy()
    dialog.showModal()
    dialog.scrollTop = 0
    if (flowers[current]) bloom(button)
  }
}
wish.oninput = () => {
  drafts.set(current, wish.value)
  resetCopy()
}
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(wish.value)
    copy.textContent = 'Текст скопирован'
  } catch {
    wish.select()
    copy.textContent = 'Скопируйте выделенный текст'
  }
}
find('.close').onclick = () => dialog.close()
dialog.onclick = e => {
  const rect = dialog.getBoundingClientRect()
  if (e.target === dialog && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)) dialog.close()
}

// Keep content visible by default, including when motion is disabled.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const entrance = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue
      target.classList.add('arrive')
      entrance.unobserve(target)
    }
  })
  document.querySelectorAll('.chip, .poem div, .collection article').forEach(el => entrance.observe(el))
}
