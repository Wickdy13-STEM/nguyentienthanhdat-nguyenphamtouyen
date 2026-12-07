const token = new URLSearchParams(location.search).get('id') || '';
const demo = new URLSearchParams(location.search).get('demo') === '1' || (!SETTINGS.apiUrl && !token);
let CONFIG = {demo, valid:demo, name:demo?'Bạn+':'Quý khách', max:demo?4:1, token:demo?'demo':token, rsvp:null};
let valid = demo;
async function apiCall(action, data={}) {
  if(!SETTINGS.apiUrl) throw new Error('Chưa thiết lập Apps Script.');
  const url = new URL(SETTINGS.apiUrl);
  const opts = {redirect:'follow',credentials:'omit'};
  if(action==='guest') {url.searchParams.set('action','guest');url.searchParams.set('id',token);url.searchParams.set('_',Date.now());}
  else {opts.method='POST';opts.body=new URLSearchParams({action:'rsvp',id:token,attendance:data.attendance,count:String(data.count),message:data.message});}
  const response = await fetch(url,opts);
  if(!response.ok) throw new Error('Không kết nối được máy chủ.');
  const result = await response.json();
  if(!result.ok) throw new Error(result.error||'Không thể xử lý yêu cầu.');
  return result;
}
const GIFT_ASSETS={"groom":{"qr":"assets/images/qr-chu-re.png","label":"Chú rể – Thành Đạt","filename":"QR-chu-re.png"},"bride":{"qr":"assets/images/qr-co-dau.webp","label":"Cô dâu – Tố Uyên","filename":"QR-co-dau.webp"}};
const MUSIC_SRC="assets/audio/nhac-nen.mp3";
const $=s=>document.querySelector(s);
function displayGuest(){
  const name=valid?CONFIG.name:'Quý khách';
  $('#guest').textContent=name;$('#guest').classList.toggle('long',name.length>25);$('#formGuest').textContent=name;
  const notice=$('#notice');notice.hidden=valid&&!demo;notice.className=valid?'demo-note':'blocked';
  notice.textContent=demo?'BẢN DEMO · phản hồi chỉ lưu trên thiết bị này.':valid?'':'Đang kiểm tra thư mời…';
  $('#rsvpOpen').disabled=!valid;$('#rsvpOpen').style.opacity=valid?'':'.55';
}
displayGuest();
function reveal(){document.body.classList.remove('loading');$('#invite').inert=false;$('#invite').classList.add('ready');$('#intro').classList.add('hide');setTimeout(()=>{ $('#intro').remove(); startMusic(); },350)}

const music=$('#weddingMusic'), musicBtn=$('#musicToggle'), musicTip=$('#musicTip');
let musicReady=false, musicLoading=false, userPaused=false, requested=true, introFinished=false, fading=false;
const TARGET_VOLUME=.55, FADE_MS=3000;let fadeFrame=0, audioCtx=null, gainNode=null;
function setupGain(){if(audioCtx)return;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;audioCtx=new C();gainNode=audioCtx.createGain();gainNode.gain.value=0;audioCtx.createMediaElementSource(music).connect(gainNode);gainNode.connect(audioCtx.destination);music.volume=1;}catch(e){audioCtx=null;gainNode=null;}}
function resetFade(){fading=false;cancelAnimationFrame(fadeFrame);if(gainNode){gainNode.gain.cancelScheduledValues(audioCtx.currentTime);gainNode.gain.setValueAtTime(0,audioCtx.currentTime);}else music.volume=0;}
function fadeMusic(){if(!introFinished||music.paused||userPaused||fading||(audioCtx&&audioCtx.state!=='running'))return;resetFade();fading=true;if(gainNode){gainNode.gain.linearRampToValueAtTime(TARGET_VOLUME,audioCtx.currentTime+FADE_MS/1000);return;}const start=performance.now();function frame(now){if(music.paused||userPaused)return;const t=Math.min(1,(now-start)/FADE_MS);music.volume=TARGET_VOLUME*t;if(t<1)fadeFrame=requestAnimationFrame(frame);}fadeFrame=requestAnimationFrame(frame);}
function updateMusic(){const playing=!music.paused&&(!audioCtx||audioCtx.state==='running');musicBtn.setAttribute('aria-pressed',String(playing));musicBtn.setAttribute('aria-label',playing?'Tắt nhạc nền':'Bật nhạc nền');$('#musicSlash').style.display=playing?'none':'';musicTip.hidden=!introFinished||playing||userPaused;}
function playMusic(){if(!musicReady||userPaused)return;setupGain();if(audioCtx&&audioCtx.state!=='running')audioCtx.resume().then(()=>{updateMusic();fadeMusic();}).catch(()=>{});if(!music.paused){updateMusic();fadeMusic();return;}const p=music.play();if(p)p.then(()=>{updateMusic();fadeMusic();}).catch(()=>updateMusic());}
function loadMusic(){if(musicReady)return;music.src=MUSIC_SRC;musicReady=true;music.load();}
function startMusic(){introFinished=true;if(!music.paused){try{music.currentTime=0}catch(e){}}musicBtn.hidden=false;if(!musicReady)loadMusic();playMusic();updateMusic();}
musicBtn.addEventListener('click',()=>{if(!music.paused&&(!audioCtx||audioCtx.state==='running')){userPaused=true;music.pause();updateMusic();return;}userPaused=false;if(musicReady)playMusic();else loadMusic();});
music.addEventListener('play',updateMusic);music.addEventListener('playing',()=>{updateMusic();fadeMusic();});music.addEventListener('pause',()=>{resetFade();updateMusic();});music.addEventListener('error',()=>{musicTip.textContent='Không phát được nhạc';musicTip.hidden=!introFinished;});
// Unlock playback on any trusted interaction, including during the silent intro.
function unlockMusic(e){if(e.target.closest('#musicToggle')||userPaused)return;if(!musicReady){loadMusic();return;}if(music.paused||(audioCtx&&audioCtx.state!=='running'))playMusic();}
document.addEventListener('click',unlockMusic);document.addEventListener('touchend',unlockMusic,{passive:true});document.addEventListener('keydown',unlockMusic);
music.volume=0;loadMusic();
const t0=performance.now(); const art=$('.art');function start(){setTimeout(reveal,Math.max(0,1150-(performance.now()-t0)))}if(art.complete)start();else{art.addEventListener('load',start,{once:true});art.addEventListener('error',start,{once:true})}
let saved=CONFIG.rsvp||null;if(demo){try{saved=JSON.parse(localStorage.getItem('wedding-demo-rsvp')||'null')}catch(e){}}
const form=$('#rsvpForm');const count=$('#count');function populateCount(){count.replaceChildren();for(let i=1;i<=Math.min(20,Math.max(1,CONFIG.max||1));i++){const o=document.createElement('option');o.value=i;o.textContent=i+' người';count.append(o)}}populateCount();
function toggleCount(){$('#countWrap').hidden=form.attendance.value==='no';count.disabled=form.attendance.value==='no'}function fill(){if(saved){form.attendance.value=saved.attendance;count.value=String(saved.count||1);$('#message').value=saved.message||''}toggleCount()}
form.addEventListener('change',toggleCount);$('#rsvpOpen').addEventListener('click',()=>{if(!valid)return;fill();$('#status').textContent=demo?'Chế độ thử nghiệm — chưa gửi dữ liệu thật.':'';$('#status').className='status';$('#rsvpDialog').showModal()});$('#giftOpen').addEventListener('click',()=>$('#giftDialog').showModal());document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));
form.addEventListener('submit',e=>{e.preventDefault();if(!valid)return;const data={token:CONFIG.token,attendance:form.attendance.value,count:form.attendance.value==='yes'?Number(count.value):0,message:$('#message').value.trim()};const btn=$('#send'),status=$('#status');btn.disabled=true;status.className='status';status.textContent='Đang gửi…';const ok=()=>{saved=data;btn.disabled=false;status.textContent=demo?'Đã lưu bản thử nghiệm trên thiết bị này.':'Cảm ơn bạn! Xác nhận đã được ghi nhận.';};const fail=err=>{btn.disabled=false;status.className='status error';status.textContent='Chưa gửi được xác nhận. '+(err&&err.message?err.message:'Vui lòng thử lại.')};if(demo){try{localStorage.setItem('wedding-demo-rsvp',JSON.stringify(data));ok()}catch(e){fail(e)}}else {apiCall('rsvp',data).then(ok).catch(fail)}});
function gift(who){const c=$('#giftContent');c.replaceChildren();document.querySelectorAll('[data-gift]').forEach(b=>b.classList.toggle('active',b.dataset.gift===who));const g=GIFT_ASSETS[who];if(!g||!g.qr){const box=document.createElement('div');box.className='qr-placeholder';box.innerHTML='<div><svg viewBox="0 0 40 40" fill="none" stroke="#a1235d" stroke-width="2"><path d="M3 3h12v12H3zM25 3h12v12H25zM3 25h12v12H3zM24 24h7v7h6v6H24zM7 7h4v4H7zM29 7h4v4h-4zM7 29h4v4H7z"/></svg>Chưa cung cấp mã QR ngân hàng</div>';c.append(box);return}const image=new Image();image.src=g.qr;image.alt='Mã QR mừng cưới '+g.label;image.className='qr-image';c.append(image);const info=document.createElement('p');info.className='account';info.textContent=g.label;c.append(info);const note=document.createElement('p');note.className='qr-note';note.textContent='Vui lòng kiểm tra đúng người nhận trong ứng dụng ngân hàng trước khi chuyển khoản.';c.append(note);const save=document.createElement('a');save.className='copy save-qr';save.href=g.qr;save.download=g.filename;save.textContent='Lưu ảnh QR';c.append(save);if(g.number){const b=document.createElement('button');b.className='copy';b.type='button';b.textContent='Sao chép số tài khoản';b.onclick=async()=>{try{await navigator.clipboard.writeText(g.number);b.textContent='Đã sao chép'}catch(e){b.textContent='Không thể sao chép tự động'}};c.append(b)}}document.querySelectorAll('[data-gift]').forEach(b=>b.onclick=()=>gift(b.dataset.gift));gift('groom');fill();
async function initGuest(){
  if(demo)return;
  if(!token){$('#notice').textContent='Vui lòng mở đường link thư mời riêng của bạn.';return;}
  try{const result=await apiCall('guest');CONFIG={...CONFIG,...result.guest};valid=true;saved=result.rsvp||null;displayGuest();populateCount();fill();}
  catch(err){valid=false;displayGuest();$('#notice').textContent='Không thể mở thư mời riêng. Vui lòng kiểm tra link hoặc thử lại sau.';console.warn(err);}
}
initGuest();
