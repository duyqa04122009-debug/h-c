const el=(t,x='')=>Object.assign(document.createElement(t),{textContent:x});
const B='https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/';
const img=(n,z=40)=>{const i=new Image(z,z);i.src=B+encodeURIComponent(n)+'/3D/'+n.toLowerCase().replaceAll(' ','_')+'_3d.png';i.alt='';return i};
const day=()=>{const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)};
const load=()=>{let s={};try{s=JSON.parse(localStorage.td_pet)}catch(e){}return {xp:0,coins:0,items:[],trees:0,goal:10,d:0,n:0,...s}};
const save=s=>{localStorage.td_pet=JSON.stringify(s);draw()};
const SHOP=[['Balloon',20],['Bouquet',35],['Teddy bear',60],['Crown',120]];
const BADGES=[[3,'Chăm chỉ','#A8D5A2'],[7,'Bền bỉ','#8EC5E8'],[30,'Huyền thoại','#F2C14E']];
const box=el('div');box.className='card';box.style.textAlign='center';
document.querySelector('.hero').after(box);
function streak(){let days=[];try{days=JSON.parse(localStorage.td_days)||[]}catch(e){}let d=days.includes(day())?day():day()-1,n=0;while(days.includes(d)){n++;d--}return n}
function draw(){
  const s=load(),done=s.d===day()?s.n:0,level=1+(s.xp/50|0),room=el('div'),pet=document.querySelector('#pet img')?.cloneNode();
  room.style.cssText='display:flex;justify-content:center;align-items:flex-end;gap:6px;flex-wrap:wrap;min-height:90px;border-bottom:8px solid #C9A77C;border-radius:4px';
  if(pet){pet.width=pet.height=Math.min(110,56+level*6);room.append(pet)}
  s.items.forEach(n=>room.append(img(n,44)));
  const bar=el('progress');bar.max=s.goal;bar.value=done;bar.style.width='100%';
  const shop=el('details');shop.append(el('summary','Cửa hàng trang trí'));
  SHOP.filter(([n])=>!s.items.includes(n)).forEach(([n,p])=>{const b=el('button',` ${p} xu`);b.prepend(img(n,28));b.disabled=s.coins<p;b.onclick=()=>{const x=load();if(x.coins>=p){x.coins-=p;x.items.push(n);save(x)}};shop.append(b,' ')});
  const goal=el('p',done>=s.goal?'🌸 Đạt mục tiêu hôm nay, cây nở hoa rồi!':`Mục tiêu hôm nay: ${done}/${s.goal} lượt học`);
  const set=el('button','Đổi mục tiêu');set.onclick=()=>{const x=load();x.goal={5:10,10:20,20:30,30:5}[x.goal]||10;save(x)};
  const garden=el('div');for(let k=0;k<Math.min(s.trees,30);k++)garden.append(img(k%5===4?'Deciduous tree':'Potted plant',34));
  if(done>=s.goal)garden.append(img('Blossom',34));
  box.replaceChildren(el('b',`Pet cấp ${level}, ${s.coins} xu`),room,goal,bar,set,el('p',`Vườn của bạn: ${s.trees} cây`),garden,shop);
  const n=streak(),badge=BADGES.filter(([need])=>n>=need).at(-1),ava=document.querySelector('.ava');
  if(badge){box.append(el('p',`🏅 Huy hiệu ${badge[1]} (chuỗi ${n} ngày)`));if(ava)ava.style.borderColor=badge[2]}else{box.append(el('p','Học 3 ngày liên tiếp để mở huy hiệu đầu tiên.'));if(ava)ava.style.borderColor=''}
}
// mỗi lượt học: +1 xu, +2 kinh nghiệm cho pet; xong Pomodoro: trồng 1 cây
addEventListener('td-studied',()=>{const s=load();if(s.d!==day()){s.d=day();s.n=0}s.n++;s.coins++;s.xp+=2;save(s)});
addEventListener('td-pomo',()=>{const s=load();s.trees++;s.coins+=10;s.xp+=20;save(s)});
addEventListener('td-cards',draw);
document.querySelectorAll('.pet').forEach(b=>b.addEventListener('click',()=>setTimeout(draw)));
draw();
