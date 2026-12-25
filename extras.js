const el=(t,x='')=>Object.assign(document.createElement(t),{textContent:x});
const host=document.querySelector('#study');
function card(title,html){const d=el('details');d.className='card';d.innerHTML=`<summary>${title}</summary>${html}`;host.append(d);return s=>d.querySelector(s)}

// Máy tính và đồ thị: chỉ cho phép số, phép toán và vài hàm quen thuộc
function compile(src,deg){
  const t=src.toLowerCase().replaceAll(',','.'),re=/sqrt|sin|cos|tan|abs|log|ln|pi|x|\d+(\.\d+)?|[-+*/^()]|\s+/g,parts=t.match(re)||[];
  if(!parts.length||parts.join('')!==t)throw 0;
  const map={sqrt:'Math.sqrt',sin:'Math.sin',cos:'Math.cos',tan:'Math.tan',abs:'Math.abs',log:'Math.log10',ln:'Math.log',pi:'Math.PI','^':'**'};
  if(deg)for(const f of ['sin','cos','tan'])map[f]=`(a=>Math.${f}(a*Math.PI/180))`;
  return Function('x','return '+parts.map(p=>map[p]||p).join(''));
}
const k=card('Máy tính','<input id="e" readonly aria-label="Phép tính" style="text-align:right;font-size:24px"><p id="r" role="status" style="text-align:right;font-size:28px;font-weight:900;margin:4px 0;min-height:40px"></p><div id="keys" style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px"></div><small>sin, cos, tan tính theo độ.</small>');
const show=k('#e'),res=k('#r');
'7 8 9 ÷ ⌫ 4 5 6 × ( 1 2 3 − ) 0 , x² √ + sin cos tan π C ='.split(' ').forEach(t=>{
  const b=el('button',t);b.style.cssText='padding:0;margin:0'+(t==='='?';grid-column:1/-1;background:var(--green)':'');k('#keys').append(b);
  b.onclick=()=>{
    if(t==='C'){show.value='';res.textContent=''}
    else if(t==='⌫')show.value=show.value.replace(/(sin\(|cos\(|tan\(|√\(|.)$/,'');
    else if(t==='='){try{
        let s=show.value.replaceAll('÷','/').replaceAll('×','*').replaceAll('−','-').replaceAll('√','sqrt').replaceAll('π','pi').replaceAll('²','^2');
        s=s.replace(/(\d|\)|pi)(?=sqrt|sin|cos|tan|pi|\()/g,'$1*');
        s+=')'.repeat(Math.max(0,s.split('(').length-s.split(')').length));
        const v=compile(s,true)(0);res.textContent=Number.isFinite(v)?'= '+String(+v.toFixed(10)).replace('.',','):'Không tính được'
      }catch(e){res.textContent='Phép tính chưa đúng'}}
    else show.value+=t==='x²'?'²':['sin','cos','tan','√'].includes(t)?t+'(':t;
  };
});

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

const l=card('Thư gửi ngày thi','<textarea id="msg2" rows="4" placeholder="Nhắn nhủ bản thân..." aria-label="Thư"></textarea><input type="date" id="when" aria-label="Ngày mở thư"><button id="seal">Niêm phong</button><p id="letter" style="white-space:pre-wrap"></p>');
function letter(){let x=null;try{x=JSON.parse(localStorage.td_letter)}catch(e){}
  if(!x)return;l('#letter').textContent=new Date()>=new Date(x.date+'T00:00')?'💌 '+x.text:'🔒 Thư sẽ mở vào '+x.date.split('-').reverse().join('/')}
l('#seal').onclick=()=>{const text=l('#msg2').value.trim(),date=l('#when').value;if(!text||!date)return alert('Viết thư và chọn ngày nhé.');
  if(localStorage.td_letter&&!confirm('Thay lá thư cũ?'))return;localStorage.td_letter=JSON.stringify({text,date});l('#msg2').value='';letter()};
letter();
