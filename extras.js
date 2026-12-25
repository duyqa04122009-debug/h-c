const el=(t,x='')=>Object.assign(document.createElement(t),{textContent:x});
const host=document.querySelector('#study');
function card(title,html){const d=el('details');d.className='card';d.innerHTML=`<summary>${title}</summary>${html}`;host.append(d);return s=>d.querySelector(s)}

// Máy tính và đồ thị: chỉ cho phép số, phép toán và vài hàm quen thuộc
function compile(src){
  const t=src.toLowerCase().replaceAll(',','.'),re=/sqrt|sin|cos|tan|abs|log|ln|pi|x|\d+(\.\d+)?|[-+*/^()]|\s+/g,parts=t.match(re)||[];
  if(!parts.length||parts.join('')!==t)throw 0;
  const map={sqrt:'Math.sqrt',sin:'Math.sin',cos:'Math.cos',tan:'Math.tan',abs:'Math.abs',log:'Math.log10',ln:'Math.log',pi:'Math.PI','^':'**'};
  return Function('x','return '+parts.map(p=>map[p]||p).join(''));
}
let $=card('Máy tính khoa học','<input id="e" placeholder="VD: sqrt(16)+2^3" aria-label="Phép tính"><p id="r" role="status"></p><small>Góc lượng giác tính bằng radian. Nhân phải gõ dấu *.</small>');
const calc=$;$('#e').oninput=()=>{try{const v=compile(calc('#e').value)(0);calc('#r').textContent='= '+ +v.toFixed(10)}catch(e){calc('#r').textContent=''}};

const g=card('Vẽ đồ thị','<input id="f" placeholder="y = x^2-4" aria-label="Hàm số"><button id="draw">Vẽ</button><canvas id="c" width="600" height="600" style="width:100%;margin-top:8px;background:#FFFDF6;border-radius:16px"></canvas><small>Khung từ -10 đến 10.</small>');
g('#draw').onclick=()=>{const c=g('#c').getContext('2d');c.clearRect(0,0,600,600);
  c.strokeStyle='#C9B98F';c.lineWidth=2;c.beginPath();c.moveTo(0,300);c.lineTo(600,300);c.moveTo(300,0);c.lineTo(300,600);c.stroke();
  try{const f=compile(g('#f').value);c.strokeStyle='#4E8F4A';c.lineWidth=4;c.beginPath();let on=false;
    for(let p=0;p<=600;p++){const y=300-f(p/30-10)*30;if(!Number.isFinite(y)||y<-600||y>1200){on=false;continue}on?c.lineTo(p,y):c.moveTo(p,y);on=true}c.stroke()}
  catch(e){alert('Hàm số chưa đúng. Ví dụ: 2*x+1')}};

const n=card('Ghi chú nhanh','<textarea id="note" rows="4" aria-label="Ghi chú"></textarea><button id="mic">🎤 Nói để ghi</button>');
try{n('#note').value=localStorage.td_note||''}catch(e){}
const keep=()=>{try{localStorage.td_note=n('#note').value}catch(e){}};n('#note').oninput=keep;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
n('#mic').hidden=!SR;
n('#mic').onclick=()=>{const r=new SR();r.lang='vi-VN';r.onresult=e=>{n('#note').value+=(n('#note').value?' ':'')+e.results[0][0].transcript;keep()};r.onerror=()=>alert('Không nghe được, hãy cho phép micro.');r.start()};

const m=card('Âm thanh tập trung','<button id="play">Bật tiếng mưa</button>');
let audio=null;
m('#play').onclick=()=>{if(audio){audio.close();audio=null;m('#play').textContent='Bật tiếng mưa';return}
  audio=new (window.AudioContext||window.webkitAudioContext)();const buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),d=buf.getChannelData(0);let last=0;
  for(let i=0;i<d.length;i++){last=(last+.02*(Math.random()*2-1))/1.02;d[i]=last*2.5+(Math.random()-.5)*.08}
  const s=audio.createBufferSource();s.buffer=buf;s.loop=true;s.connect(audio.destination);s.start();m('#play').textContent='Tắt'};

const l=card('Thư gửi ngày thi','<textarea id="msg2" rows="4" placeholder="Nhắn nhủ bản thân..." aria-label="Thư"></textarea><input type="date" id="when" aria-label="Ngày mở thư"><button id="seal">Niêm phong</button><p id="letter" style="white-space:pre-wrap"></p>');
function letter(){let x=null;try{x=JSON.parse(localStorage.td_letter)}catch(e){}
  if(!x)return;l('#letter').textContent=new Date()>=new Date(x.date+'T00:00')?'💌 '+x.text:'🔒 Thư sẽ mở vào '+x.date.split('-').reverse().join('/')}
l('#seal').onclick=()=>{const text=l('#msg2').value.trim(),date=l('#when').value;if(!text||!date)return alert('Viết thư và chọn ngày nhé.');
  if(localStorage.td_letter&&!confirm('Thay lá thư cũ?'))return;localStorage.td_letter=JSON.stringify({text,date});l('#msg2').value='';letter()};
letter();
