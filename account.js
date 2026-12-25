const V='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const b=document.createElement('button');b.textContent='Xóa tài khoản';b.style.cssText='width:100%;margin-top:10px;border:2px solid #E5735C;background:none;color:#E5735C';b.hidden=true;
document.querySelector('#signout').after(b);
(async()=>{
  const {config}=await import('./firebase-config.js');if(!config.apiKey)return;
  const [{getApps},A,F]=await Promise.all([import(V+'app.js'),import(V+'auth.js'),import(V+'firestore.js')]);
  while(!getApps().length)await new Promise(r=>setTimeout(r,300));
  A.onAuthStateChanged(A.getAuth(),u=>b.hidden=!u);
  b.onclick=async()=>{
    const u=A.getAuth().currentUser;if(!u)return;
    // Firebase chỉ cho xóa khi vừa đăng nhập, kiểm tra trước để không xóa dữ liệu nửa chừng
    if(Date.now()-new Date(u.metadata.lastSignInTime)>4*6e4)return alert('Để an toàn, hãy Đăng xuất, đăng nhập lại rồi bấm Xóa tài khoản ngay.');
    if(!confirm('Xóa tài khoản, tài liệu đã đăng và dữ liệu học? Không khôi phục được.'))return;
    b.disabled=true;
    try{const db=F.getFirestore();
      const mine=await F.getDocs(F.query(F.collection(db,'docs'),F.where('uid','==',u.uid)));
      await Promise.all(mine.docs.map(d=>F.deleteDoc(d.ref)));
      await F.deleteDoc(F.doc(db,'users',u.uid));
      await F.deleteDoc(F.doc(db,'board',u.uid));
      await A.deleteUser(u);
      Object.keys(localStorage).filter(k=>k.startsWith('td_')||k==='pet').forEach(k=>localStorage.removeItem(k));
      alert('Đã xóa tài khoản.');location.reload();
    }catch(e){alert('Chưa xóa được ('+e.code+')');b.disabled=false}
  };
})();
