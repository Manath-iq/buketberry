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
