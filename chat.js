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
        b.className='bub'+(mine?' mine':'');n.textContent=x.name;
        const face=new Image(32,32);face.alt='';face.style.cssText='vertical-align:middle;margin-right:6px';
        face.src=/^https:\/\/cdn\.jsdelivr\.net\/gh\/microsoft\//.test(x.avatar)?x.avatar:'https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/Seedling/3D/seedling_3d.png';
        n.prepend(face);b.append(n,x.text);
        if(mine||isAdmin()){const r=document.createElement('button');r.textContent='Xóa';r.onclick=()=>confirm('Xóa tin này?')&&F.deleteDoc(d.ref);b.append(document.createElement('br'),r)}
        return b}));
      $('#msgs').scrollTop=$('#msgs').scrollHeight;
      if(!first&&!$('#chat').classList.contains('on')&&snap.docChanges().some(c=>c.type==='added'&&c.doc.data().uid!==user.uid))$('nav [data-go=chat]').classList.add('new');
      first=false;
    },()=>{$('#cmsg').textContent='Không tải được tin nhắn. Kiểm tra lại Rules.'});
  };
  const send=async()=>{
    const box=$('#text'),text=box.value.trim();if(!text)return;
    box.blur();box.value='';setTimeout(()=>{box.value='';box.focus()},30); // bàn phím tiếng Việt hay giữ lại chữ đang gõ
    try{await F.addDoc(col(),{text,avatar:user.photoURL||'',uid:user.uid,name:(user.displayName||'Bạn mới').slice(0,20),time:F.serverTimestamp()})}
    catch(e){$('#text').value=text;$('#cmsg').textContent='Không gửi được ('+e.code+')'}
  };
  $('#send').onclick=send;$('#text').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)send()}; // không được trả về false, nếu không phím xóa bị chặn
  document.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>{room=b.dataset.room;document.querySelectorAll('[data-room]').forEach(x=>x.classList.toggle('sel',x===b));listen()});
  $('nav [data-go=chat]').onclick=e=>{e.currentTarget.classList.remove('new');document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id==='chat'));document.querySelectorAll('nav button').forEach(n=>n.classList.toggle('sel',n.dataset.go==='chat'));$('#msgs').scrollTop=$('#msgs').scrollHeight};
  $('#group').onclick=()=>{
    const v=prompt('Nhập mã nhóm 6 ký tự để vào, hoặc để trống để tạo nhóm mới:');if(v===null)return;
    const code=v.trim().toUpperCase()||Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
    if(!/^[A-Z0-9]{6}$/.test(code))return alert('Mã gồm đúng 6 chữ hoặc số.');
    room='p_'+code;document.querySelectorAll('[data-room]').forEach(x=>x.classList.remove('sel'));listen();$('#cmsg').textContent='Mã nhóm: '+code+' (gửi mã này cho bạn bè)'};
  if(!$('#clear')){const x=document.createElement('button');x.id='clear';x.type='button';x.textContent='✕';x.setAttribute('aria-label','Xóa chữ đang gõ');x.style.cssText='margin-top:14px;padding:0 14px';
    x.onclick=()=>{const box=$('#text');box.blur();box.value='';box.focus()};$('#send').before(x)}
  listen();
}
