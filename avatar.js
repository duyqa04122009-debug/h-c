const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const B='https://cdn.jsdelivr.net/gh/microsoft/fluentui-emoji@1ffb34c752ecf5d402f04cfb4b392c77f57c54bc/assets/';
const url=n=>B+encodeURIComponent(n)+'/3D/'+n.toLowerCase().replaceAll(' ','_')+'_3d.png';
const LIST=['Cat face','Dog face','Rabbit face','Hamster','Panda','Fox','Tiger face','Bear','Koala','Penguin','Frog','Unicorn'];
const ava=document.querySelector('.ava');
(async()=>{
  const {config}=await import('./firebase-config.js');if(!config.apiKey||!ava)return;
  const [{getApps},A]=await Promise.all([import(V+'app.js'),import(V+'auth.js')]);
  while(!getApps().length)await new Promise(r=>setTimeout(r,300));
  const box=document.createElement('details');box.innerHTML='<summary>Đổi avatar</summary>';
  const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:8px';
  box.append(grid);ava.parentElement.append(box);
  let photo='';
  const show=()=>{if(photo&&ava.querySelector('img')?.src!==photo){const i=new Image(84,84);i.src=photo;i.alt='Avatar';ava.replaceChildren(i)}};
  new MutationObserver(show).observe(ava,{childList:true});
  LIST.forEach(n=>{const b=document.createElement('button'),i=new Image(40,40);i.src=url(n);i.alt=n;b.style.cssText='padding:4px;margin:0;width:100%';b.append(i);
    b.onclick=async()=>{const u=A.getAuth().currentUser;if(!u)return;try{await A.updateProfile(u,{photoURL:url(n)});photo=url(n);show();box.open=false}catch(e){alert('Chưa đổi được avatar.')}};grid.append(b)});
  A.onAuthStateChanged(A.getAuth(),u=>{box.hidden=!u;photo=u?.photoURL?.startsWith(B)?u.photoURL:'';show()});
})();
