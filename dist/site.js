const $ = selector => document.querySelector(selector)
const slides = [
  ['home','声桥首页','MuseBridge','让世界听见你的声音','从练习室到音乐厅，从第一次试录到申请作品集，和老师一起打磨属于你的声音。',['1 对 1','专业小课','作品集指导']],
  ['classical','古典音乐','Classical Music','古典音乐','再现人类音乐辉煌，声音设计巅峰，在古典里聆听德奥传统，在印象派里构建音画世界，在后浪漫里感受时代洪流，在你自己的声音中感受新兴的音乐脉搏，时代的未来',['演奏','和声','作品赏析']],
  ['jazz','爵士乐','Jazz','爵士乐','溯源流行乐根源，掌握现代音乐核心框架，加入热情洋溢的律动，加入国际一流音乐潮流',['爵士乐史','爵士和声','即兴演奏']],
  ['engineering','音乐工程','Audio Engineering','音乐工程','用数字音频软件，帮你实现梦想中的美妙声音',['音频编辑','混音','母带处理']],
  ['portfolio','作品集指导','Portfolio','作品集指导','对照目标院校的要求，选择能展示个人风格的曲目，逐版打磨录音与视频。',['院校要求','曲目搭配','录制反馈']]
]
let index = 0
let playing = false
let rotation
const buttons = slides.map(([image,name],i) => {
  if (i) {
    const photo = new Image()
    photo.alt = ''
    photo.src = 'images/'+image+'.jpg'
    $('.scene').append(photo)
    if (name !== '作品集指导') $('#course').add(new Option(name))
  }
  const button = document.createElement('button')
  button.textContent = name
  button.onclick = () => show(i)
  $('nav').append(button)
  return button
})
function schedule(){
  clearTimeout(rotation)
  $('#play').textContent = playing ? 'Ⅱ　暂停' : '▶　播放'
  if (playing && !$('dialog').open && !document.hidden)
    rotation = setTimeout(() => show(index+1), 10000)
}
function show(n){
  index = (n+slides.length)%slides.length
  const [,name,en,title,intro,topics] = slides[index]
  buttons.forEach((button,i) => {
    button.setAttribute('aria-current',i===index?'true':'false')
    $('.scene').children[i].classList.toggle('current',i===index)
  })
  $('#category').textContent = '声桥国际教育　/　'+en
  $('h1').textContent = title
  $('#intro').textContent = intro
  $('#topics').replaceChildren(...topics.map(topic => {
    const item = document.createElement('span')
    item.textContent = topic
    return item
  }))
  $('#consult').dataset.contact = index ? name : '还没想好，想先聊聊'
  schedule()
}
$('#previous').onclick = () => show(index-1)
$('#next').onclick = () => show(index+1)
$('.brand').onclick = () => show(0)
$('#play').onclick = () => { playing = !playing; schedule() }
document.addEventListener('visibilitychange', schedule)
$('dialog').onclose = schedule
document.addEventListener('keydown',e => {
  if ($('dialog').open || scrollY >= $('header').offsetHeight || e.metaKey || e.altKey) return
  if(e.key==='ArrowRight') show(index+1)
  if(e.key==='ArrowLeft') show(index-1)
})
show(0)
document.querySelectorAll('[data-contact]').forEach(b=>b.onclick=()=>{if(b.dataset.contact)$('#course').value=b.dataset.contact;$('dialog').showModal();schedule()})
$('#close').onclick=()=>$('dialog').close()
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#copy').textContent);$('[role=status]').textContent='已复制'}catch{$('[role=status]').textContent='请手动复制地址'}}
$('#mail').onclick=()=>location.href='mailto:'+$('#copy').textContent+'?subject='+encodeURIComponent('声桥课程咨询 · '+$('#course').value)+'&body='+encodeURIComponent('你好，我想咨询声桥的课程。\n咨询方向：'+$('#course').value+'\n'+$('#msg').value)
