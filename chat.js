const $=s=>document.querySelector(s);
let stop=null,room='chung';
export function start(F,db,user,isAdmin){
  stop?.();stop=null;
  $('#needlogin').hidden=!!user;$('#chatbox').hidden=!user;$('#msgs').replaceChildren();
  if(!user)return;
  const col=()=>F.collection(db,'rooms',room,'messages');
  const listen=()=>{
    stop?.();let first=true;$('#msgs').replaceChildren();$('#cmsg').textContent='';
    stop=F.onSnapshot(F.query(col(),F.orderBy('time','desc'),F.limit(40)),snap=>{
      $('#msgs').replaceChildren(...snap.docs.slice().reverse().map(d=>{
        const x=d.data(),b=document.createElement('div'),n=document.createElement('small'),mine=x.uid===user.uid;
        b.className='bub'+(mine?' mine':'');n.textContent=x.name;b.append(n,x.text);
        if(mine||isAdmin()){const r=document.createElement('button');r.textContent='Xóa';r.onclick=()=>confirm('Xóa tin này?')&&F.deleteDoc(d.ref);b.append(document.createElement('br'),r)}
        return b}));
      $('#msgs').scrollTop=$('#msgs').scrollHeight;
      if(!first&&!$('#chat').classList.contains('on')&&snap.docChanges().some(c=>c.type==='added'&&c.doc.data().uid!==user.uid))$('nav [data-go=chat]').classList.add('new');
      first=false;
    },()=>{$('#cmsg').textContent='Không tải được tin nhắn. Kiểm tra lại Rules.'});
  };
  const send=async()=>{
    const text=$('#text').value.trim();if(!text)return;$('#text').value='';
    try{await F.addDoc(col(),{text,uid:user.uid,name:(user.displayName||'Bạn mới').slice(0,20),time:F.serverTimestamp()})}
    catch(e){$('#text').value=text;$('#cmsg').textContent='Không gửi được ('+e.code+')'}
  };
  $('#send').onclick=send;$('#text').onkeydown=e=>e.key==='Enter'&&!e.isComposing&&send();
  document.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>{room=b.dataset.room;document.querySelectorAll('[data-room]').forEach(x=>x.classList.toggle('sel',x===b));listen()});
  $('nav [data-go=chat]').onclick=e=>{e.currentTarget.classList.remove('new');document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id==='chat'));document.querySelectorAll('nav button').forEach(n=>n.classList.toggle('sel',n.dataset.go==='chat'));$('#msgs').scrollTop=$('#msgs').scrollHeight};
  listen();
}
