const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const el=(t,x='')=>Object.assign(document.createElement(t),{textContent:x});
(async()=>{
  const {config}=await import('./firebase-config.js');if(!config.apiKey)return;
  const [{getApps},A,F]=await Promise.all([import(V+'app.js'),import(V+'auth.js'),import(V+'firestore.js')]);
  while(!getApps().length)await new Promise(r=>setTimeout(r,300));
  const card=el('details');card.className='card';const input=el('textarea'),ask=el('button','Đăng câu hỏi'),list=el('div');
  input.maxLength=500;input.placeholder='Bạn đang bí câu nào?';ask.className='main';
  card.append(el('summary','Góc hỏi bài'),input,ask,list);document.querySelector('#chatbox').append(card);
  const me=()=>A.getAuth().currentUser;
  const post=async(ref,box)=>{const text=box.value.trim();if(!text||!me())return false;
    try{await F.addDoc(ref,{text,uid:me().uid,name:(me().displayName||'Bạn mới').slice(0,20),time:F.serverTimestamp()});box.value='';return true}catch(e){alert('Không đăng được ('+e.code+')');return false}};
  const del=ref=>{const b=el('button','Xóa');b.onclick=async()=>{if(confirm('Xóa?')){await F.deleteDoc(ref);load()}};return b};
  const get=ref=>F.getDocs(F.query(ref,F.orderBy('time','desc'),F.limit(20)));
  async function load(){
    if(!me())return;const db=F.getFirestore();
    try{const qs=await get(F.collection(db,'questions'));
      list.replaceChildren(...qs.docs.map(q=>{const x=q.data(),box=el('div'),sub=el('div'),open=el('button','Xem trả lời');box.style.marginTop='16px';
        box.append(el('b',x.name),el('p',x.text),open,sub);if(x.uid===me().uid)box.append(del(q.ref));
        const ans=F.collection(q.ref,'answers');
        const show=async()=>{const a=await get(ans),t=el('input'),s=el('button','Trả lời');t.placeholder='Câu trả lời của bạn';t.maxLength=500;s.onclick=async()=>{if(await post(ans,t))show()};
          sub.replaceChildren(...a.docs.reverse().map(d=>{const p=el('p',`↳ ${d.data().name}: ${d.data().text} `);if(d.data().uid===me().uid)p.append(del(d.ref));return p}),t,s)};
        open.onclick=show;return box}));
    }catch(e){list.textContent='Chưa tải được, kiểm tra lại Rules.'}
  }
  ask.onclick=async()=>{if(await post(F.collection(F.getFirestore(),'questions'),input))load()};
  card.ontoggle=()=>card.open&&load();
})();
