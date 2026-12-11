const viewport=document.querySelector('#viewport'),strip=document.querySelector('#strip'),slider=document.querySelector('#position'),figures=[...document.querySelectorAll('figure')];
let current=0,drag=null,frame=0;
const limit=()=>Math.max(0,viewport.scrollWidth-viewport.clientWidth);
function update(){frame=0;const max=limit(),p=max?viewport.scrollLeft/max:0;slider.value=Math.round(p*10000);slider.style.setProperty('--progress',`${12+p*(slider.clientWidth-24)}px`);const center=viewport.scrollLeft+parseFloat(getComputedStyle(strip).paddingLeft);let nearest=0,d=Infinity;figures.forEach((el,i)=>{const v=Math.abs(el.offsetLeft-center);if(v<d){d=v;nearest=i}});current=nearest;if(p<.0001)current=0;if(p>.9999)current=figures.length-1;slider.setAttribute('aria-valuetext',`第 ${current+1} 个跨页，共 ${figures.length} 个`)}
function schedule(){if(!frame)frame=requestAnimationFrame(update)}
function go(i){i=Math.max(0,Math.min(figures.length-1,i));viewport.scrollTo({left:Math.max(0,Math.min(limit(),figures[i].offsetLeft-parseFloat(getComputedStyle(strip).paddingLeft))),behavior:'instant'});update()}
function layout(preserve=true){const fraction=limit()?viewport.scrollLeft/limit():0;const base=Math.min(360,viewport.clientHeight-140);document.documentElement.style.setProperty('--page-height',`${Math.max(80,Math.min(viewport.clientHeight-10,base))}px`);if(preserve)viewport.scrollLeft=fraction*limit();update()}
slider.addEventListener('input',()=>{viewport.scrollLeft=Number(slider.value)/10000*limit();update()});viewport.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',()=>layout());window.addEventListener('keydown',e=>{if(e.target===slider||e.target.tagName==='SELECT'||document.querySelector('#about-dialog').open)return;if(e.key==='ArrowRight'){e.preventDefault();go(current+1)}if(e.key==='ArrowLeft'){e.preventDefault();go(current-1)}if(e.key==='Home'){e.preventDefault();go(0)}if(e.key==='End'){e.preventDefault();go(figures.length-1)}});
viewport.addEventListener('wheel',e=>{if(e.ctrlKey)return;if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();viewport.scrollLeft+=e.deltaY*(e.deltaMode===1?20:e.deltaMode===2?viewport.clientWidth:1)}},{passive:false});
viewport.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;drag={x:e.clientX,left:viewport.scrollLeft};viewport.setPointerCapture(e.pointerId);viewport.classList.add('dragging')});viewport.addEventListener('pointermove',e=>{if(drag)viewport.scrollLeft=drag.left+drag.x-e.clientX});function release(){drag=null;viewport.classList.remove('dragging')}viewport.addEventListener('pointerup',release);viewport.addEventListener('pointercancel',release);layout(false);

const autoButton=document.querySelector('#auto-play'),aboutButton=document.querySelector('#about'),aboutDialog=document.querySelector('#about-dialog');
let playing=false,playFrame=0,playTime=0,playPosition=0,playSpeed=1;
function pausePlayback(){playing=false;cancelAnimationFrame(playFrame);playTime=0;autoButton.setAttribute('aria-label','播放');autoButton.setAttribute('aria-pressed','false')}
function playStep(time){if(!playing)return;if(playTime)playPosition+=Math.min(time-playTime,100)*.035*playSpeed;playTime=time;viewport.scrollLeft=playPosition;if(playPosition>=limit()){viewport.scrollLeft=limit();pausePlayback();return}playFrame=requestAnimationFrame(playStep)}
autoButton.addEventListener('click',()=>{if(playing){pausePlayback();return}if(viewport.scrollLeft>=limit()-1)viewport.scrollLeft=0;playPosition=viewport.scrollLeft;playing=true;playTime=0;autoButton.setAttribute('aria-label','暂停');autoButton.setAttribute('aria-pressed','true');playFrame=requestAnimationFrame(playStep)});
aboutButton.addEventListener('click',()=>{pausePlayback();aboutDialog.showModal()});
document.querySelector('#close-about').addEventListener('click',()=>aboutDialog.close());
aboutDialog.addEventListener('click',e=>{const r=aboutDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)aboutDialog.close()});
slider.addEventListener('input',pausePlayback);viewport.addEventListener('pointerdown',pausePlayback);viewport.addEventListener('wheel',pausePlayback,{passive:true});
window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key))pausePlayback()});window.addEventListener('resize',pausePlayback);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pausePlayback()});

document.querySelector('#play-speed').addEventListener('change',e=>{playSpeed=Number(e.target.value)});
