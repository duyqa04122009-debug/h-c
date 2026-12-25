import {WORKER_URL} from './ai-config.js';
const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const el=(t,x='')=>Object.assign(document.createElement(t),{textContent:x});
function card(host,title,html){const d=el('details');d.className='card';d.innerHTML=`<summary>${title}</summary>${html}`;document.querySelector(host).append(d);return d}
const get=(k,x)=>{try{return JSON.parse(localStorage['td_'+k])??x}catch(e){return x}};
const day=d=>Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5);

// Bảng tuần hoàn (tên IUPAC)
const S='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
const N='Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminium Silicon Phosphorus Sulfur Chlorine Argon Potassium Calcium Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc Gallium Germanium Arsenic Selenium Bromine Krypton Rubidium Strontium Yttrium Zirconium Niobium Molybdenum Technetium Ruthenium Rhodium Palladium Silver Cadmium Indium Tin Antimony Tellurium Iodine Xenon Caesium Barium Lanthanum Cerium Praseodymium Neodymium Promethium Samarium Europium Gadolinium Terbium Dysprosium Holmium Erbium Thulium Ytterbium Lutetium Hafnium Tantalum Tungsten Rhenium Osmium Iridium Platinum Gold Mercury Thallium Lead Bismuth Polonium Astatine Radon Francium Radium Actinium Thorium Protactinium Uranium Neptunium Plutonium Americium Curium Berkelium Californium Einsteinium Fermium Mendelevium Nobelium Lawrencium Rutherfordium Dubnium Seaborgium Bohrium Hassium Meitnerium Darmstadtium Roentgenium Copernicium Nihonium Flerovium Moscovium Livermorium Tennessine Oganesson'.split(' ');
const pt=card('#study','Bảng tuần hoàn','<input placeholder="Tìm ký hiệu, tên hoặc số hiệu" aria-label="Tìm nguyên tố"><div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;max-height:260px;overflow:auto"></div><p></p>');
const [pi,pg,pp]=['input','div','p'].map(s=>pt.querySelector(s));
const cells=S.map((s,k)=>{const b=el('button',s);b.style.cssText='padding:0;margin:0';b.onclick=()=>pp.textContent=`${k+1}. ${s}: ${N[k]}`;pg.append(b);return b});
pi.oninput=()=>{const q=pi.value.trim().toLowerCase();cells.forEach((b,k)=>b.hidden=q&&!(S[k].toLowerCase()===q||N[k].toLowerCase().startsWith(q)||String(k+1)===q))};

// Biểu đồ và tổng kết tuần
const wk=card('#study','Tổng kết tuần','<canvas width="600" height="420" style="width:100%;border-radius:16px"></canvas><a download="tong-ket-tuan.png">Tải ảnh</a>');
wk.ontoggle=()=>{const cv=wk.querySelector('canvas'),c=cv.getContext('2d'),days=get('days',[]),today=day(new Date());
  c.fillStyle='#FFF8E7';c.fillRect(0,0,600,420);c.fillStyle='#2F3B2F';c.textAlign='center';c.font='bold 30px sans-serif';
  const last=[...Array(7)].map((_,k)=>today-6+k),n=last.filter(d=>days.includes(d)).length;
  c.fillText(`Tuần này học ${n}/7 ngày`,300,55);c.font='22px sans-serif';
  last.forEach((d,k)=>{const h=days.includes(d)?200:14,x=40+k*76;c.fillStyle=days.includes(d)?'#A8D5A2':'#EADFC2';c.fillRect(x,300-h,56,h);c.fillStyle='#2F3B2F';c.fillText(['CN','T2','T3','T4','T5','T6','T7'][new Date(d*864e5).getUTCDay()],x+28,332)});
  c.fillText(`${get('cards',[]).length} flashcard, ${get('pet',{}).trees||0} cây trong vườn`,300,385);
  wk.querySelector('a').href=cv.toDataURL()};

(async()=>{
  const {config}=await import('./firebase-config.js');if(!config.apiKey)return;
  const [{getApps},A,F]=await Promise.all([import(V+'app.js'),import(V+'auth.js'),import(V+'firestore.js')]);
  while(!getApps().length)await new Promise(r=>setTimeout(r,300));
  const me=()=>A.getAuth().currentUser,db=F.getFirestore(),name=()=>(me().displayName||'Bạn mới').slice(0,20);
  const fail=e=>alert('Chưa được. Hãy kiểm tra đăng nhập và Rules ('+(e.code||e.message)+')');

  // Luyện nói tiếng Anh
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const sp=card('#study','Luyện nói tiếng Anh',SR?'<button class="main">🎤 Bấm rồi nói</button><p></p><p></p>':'<p>Trình duyệt này không hỗ trợ micro. Hãy mở bằng Chrome.</p>');
  if(SR)sp.querySelector('button').onclick=()=>{if(!me())return alert('Đăng nhập trước nhé.');const [mine,ai]=sp.querySelectorAll('p'),r=new SR();r.lang='en-US';
    r.onerror=()=>alert('Không nghe được, hãy cho phép micro.');
    r.onresult=async e=>{const text=e.results[0][0].transcript;mine.textContent='Bạn: '+text;ai.textContent='Đang nghĩ...';
      try{const res=await fetch(WORKER_URL,{method:'POST',headers:{authorization:'Bearer '+await me().getIdToken(),'content-type':'application/json'},body:JSON.stringify({configPath:new URL('./firebase-config.js',location.href).pathname,mode:'speak',text})});
        const d=await res.json();ai.textContent=d.answer||d.error;
        if(d.answer&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(d.answer.split('\n')[0]);u.lang='en-US';speechSynthesis.cancel();speechSynthesis.speak(u)}
      }catch(x){ai.textContent='Chưa gọi được AI.'}};r.start()};

  // Đấu 1v1
  const du=card('#chatbox','Đấu quiz 1v1','<button class="main">Tạo trận từ thẻ của tôi</button> <button>Vào bằng mã</button><div></div>');
  const [mk,join]=du.querySelectorAll('button'),area=du.querySelector('div');let off=null;
  const play=code=>{off?.();area.replaceChildren(el('p','Đang tải...'));const ref=F.doc(db,'duels',code);let started=false;
    const game=el('div'),board=el('div');
    off=F.onSnapshot(ref,s=>{if(!s.exists())return area.replaceChildren(el('p','Không có trận này.'));const x=s.data();
      board.replaceChildren(el('b','Mã trận: '+code),...Object.values(x.scores).map(p=>el('p',`${p.name}: ${p.score} điểm`)));
      if(started)return;started=true;area.replaceChildren(board,game);
      if(x.scores[me().uid])return;const qs=JSON.parse(x.q);let k=0,score=0;
      const next=async()=>{if(k>=qs.length){game.textContent='Đã nộp bài.';return F.updateDoc(ref,{['scores.'+me().uid]:{name:name(),score}}).catch(fail)}
        const q=qs[k];game.replaceChildren(el('p',`Câu ${k+1}: ${q.q}`),...q.o.map(o=>{const b=el('button',o);b.className='opt';b.onclick=()=>{if(o===q.a)score++;k++;next()};return b}))};next()},fail)};
  mk.onclick=async()=>{const cards=get('cards',[]),ans=[...new Set(cards.map(c=>c[1]))];if(ans.length<4)return alert('Cần ít nhất 4 thẻ có đáp án khác nhau.');
    const mix=a=>[...a].sort(()=>Math.random()-.5),q=mix(cards).slice(0,5).map(c=>({q:c[0],a:c[1],o:mix([c[1],...mix(ans.filter(a=>a!==c[1])).slice(0,3)])}));
    const code=Math.random().toString(36).slice(2,8).toUpperCase();try{await F.setDoc(F.doc(db,'duels',code),{q:JSON.stringify(q),host:me().uid,scores:{}});play(code)}catch(e){fail(e)}};
  join.onclick=()=>{const c=prompt('Nhập mã trận')?.trim().toUpperCase();if(c&&/^[A-Z0-9]+$/.test(c))play(c)};

  // Bảng trắng chung
  const wb=card('#chatbox','Bảng trắng chung','<button>Đổi mã bảng</button> <button>Xóa nét của tôi</button><p></p><canvas width="600" height="600" style="width:100%;background:#fff;border-radius:16px;touch-action:none"></canvas>');
  const [room,wipe]=wb.querySelectorAll('button'),cv=wb.querySelector('canvas'),c=cv.getContext('2d');let code='CHUNG',stop=null,strokes=[],pts=null;
  const col=()=>F.collection(db,'boards',code,'strokes');
  const line=a=>{c.beginPath();c.lineWidth=4;c.lineCap='round';c.strokeStyle='#2F3B2F';a.forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p));c.stroke()};
  const open=()=>{stop?.();stop=null;if(!wb.open||!me())return;wb.querySelector('p').textContent='Mã bảng: '+code;
    stop=F.onSnapshot(F.query(col(),F.orderBy('time'),F.limitToLast(200)),s=>{strokes=s.docs;c.clearRect(0,0,600,600);s.docs.forEach(d=>{try{line(JSON.parse(d.data().p))}catch(e){}})},fail)};
  wb.ontoggle=open;
  room.onclick=()=>{const v=prompt('Mã bảng (bạn bè nhập cùng mã)')?.trim().toUpperCase();if(v&&/^[A-Z0-9]{3,12}$/.test(v)){code=v;open()}};
  wipe.onclick=()=>strokes.filter(d=>d.data().uid===me()?.uid).forEach(d=>F.deleteDoc(d.ref));
  const at=e=>{const r=cv.getBoundingClientRect();return [Math.round((e.clientX-r.left)*600/r.width),Math.round((e.clientY-r.top)*600/r.height)]};
  cv.onpointerdown=e=>{pts=[at(e)];cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(pts&&pts.length<300){pts.push(at(e));line(pts.slice(-2))}};
  cv.onpointerup=cv.onpointercancel=()=>{if(pts?.length>1&&me())F.addDoc(col(),{p:JSON.stringify(pts),uid:me().uid,time:F.serverTimestamp()}).catch(fail);pts=null};

  // Đánh giá tài liệu
  const rv=card('#docs','Đánh giá tài liệu','<select aria-label="Tài liệu"></select><select aria-label="Số sao"><option value="5">⭐⭐⭐⭐⭐</option><option value="4">⭐⭐⭐⭐</option><option value="3">⭐⭐⭐</option><option value="2">⭐⭐</option><option value="1">⭐</option></select><input maxlength="300" placeholder="Nhận xét"><button class="main">Gửi đánh giá</button><div></div>');
  const [pick,star]=rv.querySelectorAll('select'),note=rv.querySelector('input'),out=rv.querySelector('div');
  const show=async()=>{if(!pick.value)return out.replaceChildren(el('p','Chưa có tài liệu nào.'));
    try{const q=await F.getDocs(F.query(F.collection(db,'ratings'),F.where('docId','==',pick.value))),all=q.docs.map(d=>d.data());
      out.replaceChildren(el('b',all.length?`Trung bình ${(all.reduce((a,x)=>a+x.stars,0)/all.length).toFixed(1)}/5 (${all.length} lượt)`:'Chưa có đánh giá.'),...all.map(x=>el('p',`${x.name} (${x.stars}⭐): ${x.text}`)))}catch(e){fail(e)}};
  rv.ontoggle=async()=>{if(!rv.open||!me())return;try{const q=await F.getDocs(F.query(F.collection(db,'docs'),F.limit(50)));pick.replaceChildren(...q.docs.map(d=>new Option(d.data().title,d.id)));show()}catch(e){fail(e)}};
  pick.onchange=show;
  rv.querySelector('button').onclick=async()=>{if(!me()||!pick.value)return alert('Đăng nhập và chọn tài liệu trước.');
    try{await F.setDoc(F.doc(db,'ratings',pick.value+'_'+me().uid),{docId:pick.value,uid:me().uid,name:name(),stars:+star.value,text:note.value.trim()});note.value='';show()}catch(e){fail(e)}};
})();
