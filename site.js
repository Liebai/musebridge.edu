const $ = selector => document.querySelector(selector)
const slides = [
  ['home','声桥国际教育'],
  ['classical','古典演奏'],
  ['composition','古典作曲'],
  ['jazz','爵士乐'],
  ['engineering','音乐工程']
]
let index = 0
const directions = slides.map(([image,name],i) => {
  if (i) {
    const photo = new Image()
    photo.alt = ''
    photo.src = 'images/'+image+'.jpg'
    $('.scene').append(photo)
    $('#course').add(new Option(name))
  }
  const button = document.createElement('button')
  button.textContent = name
  button.onclick = () => show(i)
  $('.directions').append(button)
  return button
})
function show(n){
  const previous = index
  index = (n+slides.length)%slides.length
  const [scene,name] = slides[index]
  const title = $('.headline')
  title.textContent = name
  if (index !== previous && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    title.getAnimations().forEach(animation => animation.cancel())
    title.animate([
      {opacity:0,transform:'scale(.97)'},
      {opacity:1,transform:'scale(1)'}
    ],{duration:520,easing:'cubic-bezier(.2,.7,.2,1)'})
  }
  document.body.dataset.scene = scene
  Array.from($('.scene').children).forEach((photo,i) => {
    photo.classList.toggle('current',i===index)
    directions[i].setAttribute('aria-current',String(i===index))
  })
}
$('.brand').onclick = () => show(0)
const cover = $('#home')
let travel = 0, lastWheel = -Infinity, lastStep = -Infinity
cover.addEventListener('wheel', e => {
  if (e.ctrlKey || e.metaKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
  e.preventDefault()
  const now = performance.now()
  const gap = now - lastWheel
  lastWheel = now
  if (gap > 160 || Math.sign(travel) !== Math.sign(e.deltaY)) travel = 0
  // Ignore trackpad inertia after advancing one slide.
  if (now - lastStep < 420 || (gap < 130 && now - lastStep < 950)) return
  travel += e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1)
  if (Math.abs(travel) < 32) return
  show(index + Math.sign(travel))
  travel = 0
  lastStep = now
},{passive:false})

let startTouch
cover.addEventListener('touchstart', e => {
  startTouch = e.touches.length === 1 ? e.touches[0] : null
},{passive:true})
cover.addEventListener('touchcancel', () => { startTouch = null })
cover.addEventListener('touchend', e => {
  if (!startTouch) return
  const end = e.changedTouches[0]
  const dy = startTouch.clientY - end.clientY
  const dx = startTouch.clientX - end.clientX
  startTouch = null
  if (Math.abs(dy) >= 40 && Math.abs(dy) > Math.abs(dx)) show(index + Math.sign(dy))
},{passive:true})

document.addEventListener('keydown',e => {
  if ($('dialog[open]') || document.body.classList.contains('reading') || e.metaKey || e.altKey || e.ctrlKey) return
  if (!['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)) return
  e.preventDefault()
  if (!e.repeat) show(index + (['ArrowRight','ArrowDown'].includes(e.key) ? 1 : -1))
})

show(0)
document.querySelectorAll('[data-contact]').forEach(b=>b.onclick=()=>{if(b.dataset.contact)$('#course').value=b.dataset.contact;$('dialog').showModal()})
$('#close').onclick=()=>$('dialog').close()
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#copy').textContent);$('#copied').textContent='已复制'}catch{$('#copied').textContent='请手动复制地址'}}

function connectInquiry(root, message, email, button, status, course) {
  const label = button.textContent
  const reset = () => {
    message.setCustomValidity('')
    status.textContent = ''
  }
  message.oninput = email.oninput = reset
  if (course) course.onchange = reset
  email.onkeydown = event => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault()
      button.click()
    }
  }
  button.onclick = async () => {
    if (button.disabled) return
    message.setCustomValidity(message.value.trim() ? '' : '请写下你想咨询的问题。')
    if (!message.reportValidity() || !email.reportValidity()) return
    button.disabled = message.readOnly = email.readOnly = true
    if (course) course.disabled = true
    button.textContent = '发送中…'
    status.textContent = ''
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 25000)
    try {
      const response = await fetch('https://musebridge-contact.musebridge-education.workers.dev/contact', {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        signal:controller.signal,
        body:JSON.stringify({
          message:message.value.trim(), email:email.value.trim(),
          course:course?.value || '', website:root.querySelector('[name=website]').value
        })
      })
      if (response.status === 429) {
        status.textContent = '提交过于频繁，请一分钟后再试。'
        return
      }
      if (response.status === 400) {
        status.textContent = '请检查回复邮箱和留言内容。'
        return
      }
      if (!response.ok || !(await response.json()).ok) throw new Error()
      message.value = email.value = ''
      status.textContent = '咨询已提交，请留意邮箱回复。'
    } catch {
      status.textContent = '暂时无法确认送达，内容已保留。请稍后重试或发邮件到 info@musebridge.education。'
    } finally {
      clearTimeout(timeout)
      button.disabled = message.readOnly = email.readOnly = false
      if (course) course.disabled = false
      button.textContent = label
    }
  }
}
connectInquiry($('#inbox'), $('#question'), $('.compose input'), $('#composeMail'), $('#feedback'))
connectInquiry($('dialog'), $('#msg'), $('#dialogEmail'), $('#mail'), $('#dialogFeedback'), $('#course'))

let transition
function displayPage(animate = false) {
  const reading = ['#courses','#process','#faq','#contact'].includes(location.hash)
  const changed = document.body.classList.contains('reading') !== reading
  const target = reading && location.hash !== '#courses' ? $(location.hash) : null
  const update = () => {
    document.body.classList.toggle('reading', reading)
    window.scrollTo({top:target ? target.offsetTop : 0, behavior:'instant'})
  }

  transition?.skipTransition()
  if (!animate || !changed || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }
  if (document.startViewTransition) {
    document.documentElement.classList.toggle('returning', !reading)
    transition = document.startViewTransition(update)
  } else {
    update()
    document.body.animate([
      {opacity:0, transform:reading ? 'translateY(8vh)' : 'translateY(-8vh)'},
      {opacity:1, transform:'translateY(0)'}
    ], {duration:460, easing:'cubic-bezier(.22,1,.36,1)'})
  }
}
window.addEventListener('hashchange', () => displayPage(true))
displayPage()
