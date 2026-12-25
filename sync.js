// Đồng bộ thẻ, chuỗi ngày, sổ lỗi, ngày thi theo tài khoản
const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const KEYS=['cards','days','wrong','exam','pet'];
const read=()=>JSON.stringify(Object.fromEntries(KEYS.map(k=>{try{return [k,JSON.parse(localStorage['td_'+k])]}catch(e){return [k,k==='exam'?'':[]]}})));
const write=d=>{KEYS.forEach(k=>localStorage['td_'+k]=JSON.stringify(d[k]??(k==='exam'?'':[])));dispatchEvent(new Event('td-cards'))};
const union=(a,b,key)=>[...new Map([...(b||[]),...(a||[])].map(x=>[key(x),x])).values()];
(async()=>{
  const {config}=await import('./firebase-config.js');if(!config.apiKey)return;
  const [{getApps},A,F]=await Promise.all([import(V+'app.js'),import(V+'auth.js'),import(V+'firestore.js')]);
  while(!getApps().length)await new Promise(r=>setTimeout(r,300));
  let ref=null,last='',timer;
  const push=async()=>{const now=read();if(!ref||now===last)return;try{await F.setDoc(ref,{data:now,time:F.serverTimestamp()});last=now}catch(e){}};
  A.onAuthStateChanged(A.getAuth(),async u=>{
    clearInterval(timer);ref=null;if(!u)return;
    const r=F.doc(F.getFirestore(),'users',u.uid);
    try{
      const snap=await F.getDoc(r),mine=JSON.parse(read()),owner=localStorage.td_owner;
      const cloud=snap.exists()?JSON.parse(snap.data().data):null;
      if(owner&&owner!==u.uid)write(cloud||{});
      else if(cloud){
        const unchanged=owner&&localStorage.td_last===read();
        write(unchanged?cloud:{cards:union(mine.cards,cloud.cards,c=>c[0]),days:union(mine.days,cloud.days,d=>d).sort((a,b)=>a-b),wrong:union(mine.wrong,cloud.wrong,w=>w[0]),exam:mine.exam||cloud.exam,pet:(cloud.pet?.xp||0)>(mine.pet?.xp||0)?cloud.pet:mine.pet});
      }
      localStorage.td_owner=u.uid;ref=r;last=cloud?snap.data().data:'';
      await push();localStorage.td_last=read();
      timer=setInterval(async()=>{await push();localStorage.td_last=last},8000);
    }catch(e){console.warn('Chưa đồng bộ được',e.code)}
  });
  addEventListener('visibilitychange',async()=>{if(document.hidden){await push();if(ref)localStorage.td_last=last}});
})();
