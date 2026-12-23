const el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
const stats=list=>{const s=el('div','');s.className='stats';list.forEach(([n,t])=>{const d=el('div','');d.append(el('b',n),t);s.append(d)});return s};
export async function start(F,db){
  const box=document.querySelector('#admin');box.hidden=false;
  const button=(text,fn)=>{const b=el('button',text);b.onclick=async()=>{if(!confirm(text+'?'))return;try{await fn();await start(F,db)}catch(e){alert('Lỗi: '+e.code)}};return b};
  try{
    const count=async n=>(await F.getCountFromServer(F.collection(db,n))).data().count;
    const [docs,reports,bans]=await Promise.all([count('docs'),F.getDocs(F.query(F.collection(db,'reports'),F.limit(30))),F.getDocs(F.collection(db,'bans'))]);
    const items=[el('b','Quản trị'),stats([[docs,'Tài liệu'],[reports.size,'Báo cáo'],[bans.size,'Bị khóa']])];
    reports.forEach(r=>{const x=r.data(),row=el('div','');row.style.marginTop='14px';
      row.append(el('p',x.title),
        button('Xóa tài liệu',async()=>{await F.deleteDoc(F.doc(db,'docs',x.docId));await F.deleteDoc(r.ref)}),
        button('Khóa người đăng',()=>F.setDoc(F.doc(db,'bans',x.owner),{time:F.serverTimestamp()})),
        button('Bỏ qua báo cáo',()=>F.deleteDoc(r.ref)));
      items.push(row)});
    bans.forEach(b=>{const row=el('p',b.id.slice(0,8)+'… ');row.append(button('Mở khóa',()=>F.deleteDoc(b.ref)));items.push(row)});
    box.replaceChildren(...items);
  }catch(e){box.textContent='Không tải được trang quản trị ('+e.code+')'}
}
