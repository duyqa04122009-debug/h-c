const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const el=(t,x='')=>Object.assign(document.createElement(t),{textContent:x});
const card=el('details');card.className='card';card.append(el('summary','Âm thanh tập trung'));
const rain=el('button','Bật tiếng mưa'),list=el('div'),admin=el('div');card.append(rain,list,admin);
document.querySelector('#study').append(card);
let ctx=null;const player=new Audio();player.loop=true;let playing=null;
function stop(){player.pause();if(playing){playing.textContent=playing.dataset.name;playing=null}if(ctx){ctx.close();ctx=null;rain.textContent='Bật tiếng mưa'}}
rain.onclick=()=>{if(ctx)return stop();stop();ctx=new (window.AudioContext||window.webkitAudioContext)();
  const buf=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=buf.getChannelData(0);let last=0;
  for(let i=0;i<d.length;i++){last=(last+.02*(Math.random()*2-1))/1.02;d[i]=last*2.5+(Math.random()-.5)*.08}
  const s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.connect(ctx.destination);s.start();rain.textContent='Tắt tiếng mưa'};
(async()=>{
  const {config}=await import('./firebase-config.js');if(!config.apiKey)return;
  const [{getApps},A,F]=await Promise.all([import(V+'app.js'),import(V+'auth.js'),import(V+'firestore.js')]);
  while(!getApps().length)await new Promise(r=>setTimeout(r,300));
  const db=F.getFirestore();let isAdmin=false;
  async function load(){
    try{const q=await F.getDocs(F.collection(db,'sounds'));
      list.replaceChildren(...q.docs.map(d=>{const x=d.data(),row=el('div'),b=el('button',x.name);b.dataset.name=x.name;row.style.marginTop='8px';
        b.onclick=()=>{const same=playing===b;stop();if(same)return;player.src=x.url;player.play().then(()=>{playing=b;b.textContent='⏸ '+x.name}).catch(()=>alert('Không phát được, kiểm tra lại file mp3.'))};
        row.append(b);if(isAdmin){const r=el('button','Xóa');r.onclick=async()=>{if(confirm('Xóa âm thanh này?')){stop();await F.deleteDoc(d.ref);load()}};row.append(' ',r)}return row}));
    }catch(e){list.textContent=''}
  }
  A.onAuthStateChanged(A.getAuth(),async u=>{
    isAdmin=false;admin.replaceChildren();
    if(u){try{isAdmin=(await F.getDoc(F.doc(db,'admins',u.uid))).exists()}catch(e){}}
    if(isAdmin){const name=el('input'),url=el('input'),add=el('button','Thêm âm thanh');name.placeholder='Tên, VD: Sóng biển';url.placeholder='Tên file (song.mp3) hoặc link https';name.maxLength=40;add.className='main';
      add.onclick=async()=>{const n=name.value.trim(),v=url.value.trim();if(!n||!(v.startsWith('https://')||/^[\w-]+\.(mp3|m4a|ogg)$/i.test(v)))return alert('Nhập tên và file mp3 hợp lệ (không dấu, không cách).');
        try{await F.addDoc(F.collection(db,'sounds'),{name:n,url:v});name.value=url.value='';load()}catch(e){alert('Chưa thêm được ('+e.code+')')}};
      admin.append(el('p','Dành cho admin'),name,url,add)}
    load();
  });
})();
