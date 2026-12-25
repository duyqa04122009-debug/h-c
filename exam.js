const el=(t,x='')=>Object.assign(document.createElement(t),{textContent:x});
const get=k=>{try{return JSON.parse(localStorage['td_'+k])||[]}catch(e){return []}};
const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const card=el('details');card.className='card';
const body=el('div');card.append(el('summary','Thi thử bấm giờ'),body);
document.querySelector('#study-app').prepend(card);
let timer;
function menu(msg=''){
  const b=el('button','Bắt đầu (tối đa 10 câu, 30 giây mỗi câu)');b.className='main';b.onclick=start;
  body.replaceChildren(el('p',msg||'Đề lấy từ flashcard của bạn.'),b);
}
function start(){
  const cards=get('cards'),answers=[...new Set(cards.map(c=>c[1]))];
  if(answers.length<4)return menu('Cần ít nhất 4 thẻ có đáp án khác nhau.');
  const list=mix(cards).slice(0,10),missed=[];let n=0,end=Date.now()+list.length*3e4;
  const clock=el('b'),box=el('div');body.replaceChildren(clock,box);
  const finish=()=>{clearInterval(timer);const rest=list.slice(n);missed.push(...rest);
    const wrong=new Map([...missed.map(c=>[c[0],[c[0],c[1]]]),...get('wrong').map(w=>[w[0],w])]);
    localStorage.td_wrong=JSON.stringify([...wrong.values()].slice(0,50));
    const score=((list.length-missed.length)*10/list.length).toFixed(1);
    if(n){const d=new Date(),today=Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5),days=get('days');if(days.at(-1)!==today)localStorage.td_days=JSON.stringify([...days,today])}
    dispatchEvent(new Event('td-cards'));
    menu(`Điểm: ${score}/10`);missed.forEach(c=>body.append(el('p',c[0]+' → '+c[1])))};
  const show=()=>{if(n>=list.length)return finish();const [q,right]=list[n];
    box.replaceChildren(el('p',`Câu ${n+1}/${list.length}: ${q}`),...mix([right,...mix(answers.filter(a=>a!==right)).slice(0,3)]).map(a=>{const b=el('button',a);b.className='opt';b.onclick=()=>{if(a!==right)missed.push(list[n]);n++;show()};return b}))};
  const tick=()=>{const s=Math.max(0,Math.round((end-Date.now())/1000));clock.textContent=`Còn ${s/60|0}:${String(s%60).padStart(2,'0')}`;if(!s)finish()};
  clearInterval(timer);timer=setInterval(tick,500);tick();show();
}
menu();
