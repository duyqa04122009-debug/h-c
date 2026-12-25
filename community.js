const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const el=(t,x='')=>Object.assign(document.createElement(t),{textContent:x});
(async()=>{
  const {config}=await import('./firebase-config.js');if(!config.apiKey)return;
  const [{getApps},A,F]=await Promise.all([import(V+'app.js'),import(V+'auth.js'),import(V+'firestore.js')]);
  while(!getApps().length)await new Promise(r=>setTimeout(r,300));
  const card=el('details');card.className='card';const list=el('div');card.append(el('summary','Bảng xếp hạng'),list);
  document.querySelector('#chatbox').append(card);
  card.ontoggle=async()=>{
    const u=A.getAuth().currentUser;if(!card.open||!u)return;list.textContent='Đang tải...';
    try{const db=F.getFirestore();let xp=0;try{xp=JSON.parse(localStorage.td_pet).xp|0}catch(e){}
      await F.setDoc(F.doc(db,'board',u.uid),{name:(u.displayName||'Bạn mới').slice(0,20),avatar:u.photoURL||'',xp});
      const q=await F.getDocs(F.query(F.collection(db,'board'),F.orderBy('xp','desc'),F.limit(10)));
      list.replaceChildren(...q.docs.map((d,k)=>{const x=d.data(),p=el('p',` ${k+1}. ${x.name}: ${x.xp} điểm`);
        if(x.avatar.startsWith('https://cdn.jsdelivr.net/gh/microsoft/')){const i=new Image(28,28);i.src=x.avatar;i.alt='';p.prepend(i)}return p}));
    }catch(e){list.textContent='Chưa tải được, kiểm tra lại Rules.'}
  };
})();
