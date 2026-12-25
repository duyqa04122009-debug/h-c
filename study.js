const $=s=>document.querySelector(s);
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('td_'+k))??d}catch(e){return d}};
const set=(k,v)=>{try{localStorage.setItem('td_'+k,JSON.stringify(v))}catch(e){}};
const el=(t,x='')=>Object.assign(document.createElement(t),{textContent:x});
const day=(d=new Date())=>Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5);
let cards=get('cards',[]),days=get('days',[]);

function tree(){
  const t=day(),last=days.at(-1),gap=last===undefined?0:t-last,c=$('.hero');
  let n=0,d=days.includes(t)?t:t-1;while(days.includes(d)){n++;d--}
  c.classList.toggle('ru',gap>=2&&gap<4);c.classList.toggle('heo',gap>=4);
  c.querySelector('p').replaceChildren(el('b',gap>=4?'Cây đang héo, cần được tưới':gap>=2?'Cây hơi rũ rồi':'Cây của bạn đang xanh tốt'),el('br'),n?`Chuỗi ${n} ngày học liên tiếp`:'Học một chút để bắt đầu chuỗi ngày');
}
function studied(){if(days.at(-1)!==day()){days=[...days,day()].slice(-400);set('days',days)}tree();dispatchEvent(new Event('td-studied'))}

$('#study-app').innerHTML=`
<details class="card"><summary>Flashcard</summary><input id="front" placeholder="Mặt trước (câu hỏi)"><input id="back" placeholder="Mặt sau (đáp án)">
<button class="main" id="addcard">Thêm thẻ</button><button class="flip" id="flip"></button><p id="count"></p><button class="main" id="know">Nhớ</button> <button id="forgot">Quên</button> <button id="next">Thẻ tiếp</button> <button id="del">Xóa thẻ này</button></details>
<details class="card"><summary>Quiz từ thẻ của bạn</summary><div id="quiz"></div><button id="newq">Câu mới</button></details>
<details class="card"><summary>Sổ lỗi sai</summary><div id="wrong"></div></details>
<details class="card"><summary>Pomodoro 25 phút</summary><p id="clock">25:00</p><button class="main" id="pomo">Bắt đầu</button></details>
<details class="card"><summary>Ngày thi</summary><input type="date" id="exam" aria-label="Ngày thi"></details>`;

let i=0,back=false;
function card(){const c=cards[i];$('#flip').textContent=c?c[back?1:0]:'Chưa có thẻ. Thêm thẻ đầu tiên nhé.';$('#count').textContent=c?`Thẻ ${i+1}/${cards.length}, chạm để lật`:''}
$('#addcard').onclick=()=>{const f=$('#front').value.trim(),b=$('#back').value.trim();if(!f||!b)return;cards.push([f,b]);set('cards',cards);i=cards.length-1;back=false;$('#front').value=$('#back').value='';card()};
$('#flip').onclick=()=>{if(!cards.length)return;back=!back;if(back)studied();card()};
// ôn ngắt quãng: mỗi thẻ là [trước, sau, cấp, ngày ôn lại]
function rate(ok){const c=cards[i];if(!c)return;c[2]=ok?Math.min((c[2]||0)+1,5):0;c[3]=day()+[0,1,3,7,14,30][c[2]];set('cards',cards);studied();
  const due=cards.map((x,k)=>k).filter(k=>k!==i&&(cards[k][3]||0)<=day());back=false;
  if(due.length){i=due[0];card()}else{card();$('#count').textContent='Hôm nay đã ôn hết thẻ đến hạn.'}}
$('#know').onclick=()=>rate(true);$('#forgot').onclick=()=>rate(false);
$('#next').onclick=()=>{if(cards.length){i=(i+1)%cards.length;back=false;card()}};
$('#del').onclick=()=>{if(cards.length&&confirm('Xóa thẻ này?')){cards.splice(i,1);set('cards',cards);i=0;back=false;card()}};

const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
function quiz(){
  const q=$('#quiz'),answers=[...new Set(cards.map(c=>c[1]))];
  if(answers.length<4)return q.replaceChildren(el('p','Cần ít nhất 4 thẻ có đáp án khác nhau.'));
  const [f,right]=cards[Math.floor(Math.random()*cards.length)],note=el('p');
  const opts=mix([right,...mix(answers.filter(a=>a!==right)).slice(0,3)]).map(a=>{const b=el('button',a);b.className='opt';b.onclick=()=>{
    opts.forEach(o=>o.disabled=true);studied();
    if(a===right)note.textContent='Đúng rồi!';
    else{note.textContent='Đáp án đúng: '+right;const w=get('wrong',[]).filter(x=>x[0]!==f);set('wrong',[[f,right],...w].slice(0,50));wrong()}};return b});
  q.replaceChildren(el('p',f),...opts,note);
}
function wrong(){
  const w=get('wrong',[]);
  $('#wrong').replaceChildren(...(w.length?w.map((x,k)=>{const p=el('p',x[0]+' → '+x[1]+' '),b=el('button','Đã nhớ');b.onclick=()=>{w.splice(k,1);set('wrong',w);wrong()};p.append(b);return p}):[el('p','Chưa có câu sai nào.')]));
}
$('#newq').onclick=quiz;

let timer=null;
const stop=()=>{clearInterval(timer);timer=null;$('#pomo').textContent='Bắt đầu';$('#clock').textContent='25:00'};
$('#pomo').onclick=()=>{if(timer)return stop();const end=Date.now()+25*6e4;$('#pomo').textContent='Hủy';
  timer=setInterval(()=>{const s=Math.max(0,Math.round((end-Date.now())/1000));$('#clock').textContent=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
    if(!s){stop();studied();dispatchEvent(new Event('td-pomo'));alert('Xong 25 phút! Nghỉ 5 phút nhé.')}},500)};

function exam(){const v=$('#exam').value,box=$('#countdown');if(!v)return box.replaceChildren(el('b','Chưa đặt ngày thi'),el('br'),'Đặt ở mục Học');
  const n=day(new Date(v+'T12:00'))-day();box.replaceChildren(el('b',n>0?`Còn ${n} ngày`:n===0?'Thi hôm nay':'Kỳ thi đã qua'),el('br'),n>0?'đến kỳ thi của bạn':'')}
$('#exam').value=get('exam','');$('#exam').onchange=()=>{set('exam',$('#exam').value);exam()};
addEventListener('td-cards',()=>{cards=get('cards',[]);days=get('days',[]);i=Math.min(i,Math.max(0,cards.length-1));card();quiz();wrong();tree();$('#exam').value=get('exam','');exam()});
card();quiz();wrong();exam();tree();
