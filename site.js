const $=s=>document.querySelector(s)
for(let j=0;j<42;j++){
 const t=j/41
 $('.art').innerHTML+='<path d="M 6 '+(355+122*t)+' C '+(140+120*t)+' '+(355+105*t)+' '+(103+90*t)+' '+(-216+773*t)+' '+(333+74*t)+' '+(238+54*t)+' S '+(541+48*t)+' '+(-160+620*t)+' 823 '+(135+275*t)+'"/>'
}
$('.menu').onclick=()=>$('.menu').setAttribute('aria-expanded',$('.links').classList.toggle('open'))
$('.links').onclick=()=>{$('.links').classList.remove('open');$('.menu').setAttribute('aria-expanded','false')}
document.querySelectorAll('[data-contact]').forEach(b=>b.onclick=()=>{if(b.dataset.contact)$('#course').value=b.dataset.contact;$('dialog').showModal()})
$('#close').onclick=()=>$('dialog').close()
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#copy').textContent);$('[role=status]').textContent='已复制'}catch{$('[role=status]').textContent='请手动复制地址'}}
$('#mail').onclick=()=>location.href='mailto:'+$('#copy').textContent+'?subject='+encodeURIComponent('声桥课程咨询 · '+$('#course').value)+'&body='+encodeURIComponent('你好，我想咨询声桥的课程。\n咨询方向：'+$('#course').value+'\n'+$('#msg').value)
const listen=$('.listen')
for(let i=0;i<21;i++)$('.bars').innerHTML+='<b style="height:'+(4+Math.abs(Math.sin(i*2)*Math.cos(i*.24))*19)+'px;animation-delay:-'+i*.19+'s"></b>'
let ctx,timer
function stop(){clearInterval(timer);ctx.close();ctx=null;listen.classList.remove('on');listen.setAttribute('aria-label','播放声桥主题旋律');$('#time').textContent='0:18'}
listen.onclick=()=>{
 if(ctx)return stop()
 ctx=new AudioContext();ctx.resume();listen.classList.add('on');listen.setAttribute('aria-label','停止播放')
 const start=ctx.currentTime
 function note(n,t,v){
 for(let k=1;k<=4;k++){
 let a=ctx.createOscillator(),g=ctx.createGain(),s=start+t
 a.frequency.value=440*2**((n-69)/12)*k
 g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v/k**2,s+.025);g.gain.exponentialRampToValueAtTime(.00001,s+2.8)
 a.connect(g).connect(ctx.destination);a.start(s);a.stop(s+2.9)
 }}
 ;[[41,48,57,60,64,67],[43,50,59,62,69,67],[40,47,55,59,64,62],[45,52,60,64,71,72],[41,48,57,60,67,64],[43,50,59,65,69,67],[36,48,55,60,64,72]].forEach((ch,i)=>ch.forEach((n,j)=>note(n,i*2.25+j*.375,j<4?.083:.114)))
 timer=setInterval(()=>{let r=Math.ceil(18-ctx.currentTime+start);if(r<=0)return stop();$('#time').textContent='0:'+String(r).padStart(2,'0')},150)
}
