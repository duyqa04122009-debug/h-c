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

// Trong APK: Google bị đẩy sang trình duyệt ngoài nên ẩn đi, chỉ dùng email
(async()=>{
  const {config}=await import('./firebase-config.js');if(!config.apiKey)return;
  const [{getApps},A]=await Promise.all([import(V+'app.js'),import(V+'auth.js')]);
  while(!getApps().length)await new Promise(r=>setTimeout(r,300));
  const q=s=>document.querySelector(s),inApp=!!window.Capacitor?.isNativePlatform?.()||/; wv\)/.test(navigator.userAgent);
  const forgot=document.createElement('button');forgot.type='button';forgot.textContent='Quên / đặt mật khẩu';forgot.style.cssText='width:100%;margin-bottom:8px';
  q('#signin').after(forgot);
  forgot.onclick=async()=>{const mail=q('#login input[type=email]').value.trim();if(!mail)return alert('Nhập email vào ô Email trước nhé.');
    try{await A.sendPasswordResetEmail(A.getAuth(),mail);alert('Nếu email này đã đăng ký, thư đặt mật khẩu sẽ được gửi tới. Nhớ xem cả mục Spam.')}catch(e){alert('Chưa gửi được ('+e.code+')')}};
  const native=window.Capacitor?.PluginHeaders?.some(p=>p.name==='FirebaseAuthentication');
  if(native){q('#google').onclick=async()=>{const msg=q('#msg');msg.textContent='Đang mở Google...';
    try{const r=await window.Capacitor.nativePromise('FirebaseAuthentication','signInWithGoogle',{skipNativeAuth:true,useCredentialManager:false});
      await A.signInWithCredential(A.getAuth(),A.GoogleAuthProvider.credential(r.credential.idToken));msg.textContent=''}
    catch(e){msg.textContent='Chưa đăng nhập Google được: '+(e.message||e.code)}}}
  else if(inApp){const g=q('#google'),note=document.createElement('p');note.style.textAlign='center';
    note.textContent='Trong app, hãy đăng nhập bằng email. Từng dùng Google thì bấm "Quên / đặt mật khẩu".';g.replaceWith(note);
    const hidden=document.createElement('button');hidden.id='google';hidden.style.display='none';note.after(hidden);
    A.onAuthStateChanged(A.getAuth(),u=>note.hidden=!!u)}
  A.onAuthStateChanged(A.getAuth(),u=>forgot.hidden=!!u);
})();
