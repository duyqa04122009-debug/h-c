import {WORKER_URL} from './ai-config.js';
const el=(t,x='')=>Object.assign(document.createElement(t),{textContent:x});
const card=el('details');card.className='card';
card.innerHTML=`<summary>Trợ lý AI</summary><input type="file" accept="image/*" id="aiimg" aria-label="Ảnh đề">
<textarea id="aitext" rows="3" placeholder="Hoặc gõ, dán đề vào đây"></textarea>
<button class="main" id="aisolve">Giải bài</button> <button id="aiquiz">Tạo câu hỏi</button><div id="aiout" aria-live="polite"></div>`;
document.querySelector('#study h1').after(card);
const $=s=>card.querySelector(s),out=$('#aiout');
const shrink=f=>new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const k=Math.min(1,1400/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.8))};i.onerror=no;i.src=u});
const norm=s=>String(s).trim().toLowerCase().replace(/[.\s]+$/,'');
function question(x,n){
  const box=el('div'),note=el('p');box.append(el('p',`Câu ${n+1}. ${x.q}`));
  const done=text=>{note.textContent=text+' '+(x.explain||'');box.querySelectorAll('button,input').forEach(e=>e.disabled=true)};
  if(x.type==='short'){const i=el('input'),b=el('button','Kiểm tra');i.placeholder='Câu trả lời';b.onclick=()=>done(norm(i.value)===norm(x.answer)?'Đúng rồi!':'Đáp án gợi ý: '+x.answer+'.');box.append(i,b)}
  else (x.options||[]).forEach(o=>{const b=el('button',o);b.className='opt';b.onclick=()=>done(norm(o)===norm(x.answer)?'Đúng rồi!':'Đáp án: '+x.answer+'.');box.append(b)});
  box.append(note);return box;
}
async function ask(mode){
  const file=$('#aiimg').files[0],text=$('#aitext').value.trim();
  const say=t=>out.replaceChildren(el('p',t));
  if(!file&&!text)return say('Hãy chọn ảnh đề hoặc gõ đề vào.');
  if(!WORKER_URL)return say('Chưa gắn Worker trong ai-config.js.');
  const btns=[$('#aisolve'),$('#aiquiz')];btns.forEach(b=>b.disabled=true);say('Đang nghĩ...');
  try{
    const {getAuth}=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');
    const user=getAuth().currentUser;if(!user)return say('Đăng nhập để dùng AI nhé.');
    const r=await fetch(WORKER_URL,{method:'POST',headers:{authorization:'Bearer '+await user.getIdToken(),'content-type':'application/json'},body:JSON.stringify({mode,text,image:file?await shrink(file):null})});
    const d=await r.json();if(!r.ok)return say(d.error);
    if(mode==='solve'){const p=el('p',d.answer);p.style.whiteSpace='pre-wrap';out.replaceChildren(p)}
    else{const q=JSON.parse(d.answer.slice(d.answer.indexOf('{'),d.answer.lastIndexOf('}')+1)).questions;out.replaceChildren(...q.map(question))}
    out.append(el('small','AI có thể sai, hãy kiểm tra lại đáp án.'));
  }catch(e){say('Chưa được, thử lại hoặc chụp ảnh rõ hơn.')}
  finally{btns.forEach(b=>b.disabled=false)}
}
$('#aisolve').onclick=()=>ask('solve');$('#aiquiz').onclick=()=>ask('quiz');
