const box=document.querySelector('#tools');
box.innerHTML=`<h2>Công cụ</h2>
<div class="card"><b>Làm nét bài chụp</b><input type="file" accept="image/*" id="f1"><div id="o1"></div></div>
<div class="card"><b>Ảnh thành PDF</b><input type="file" accept="image/*" multiple id="f2"><p id="o2"></p></div>
<div class="card"><b>Lấy chữ từ ảnh (OCR)</b><input type="file" accept="image/*" id="f3">
<p id="warn" role="status"></p>
<textarea id="o3" rows="6" placeholder="Chữ sẽ hiện ở đây, bạn cũng có thể tự dán vào" aria-label="Văn bản"></textarea>
<button id="say">Đọc thành tiếng</button> <button id="hush">Dừng</button></div>
<div class="card"><b>Tính điểm trung bình môn</b><input id="g1" inputmode="decimal" placeholder="Điểm thường xuyên, VD: 8 9 7,5"><button type="button" id="addg">+ Thêm điểm tiếp theo</button>
<input id="g2" inputmode="decimal" placeholder="Điểm giữa kỳ"><input id="g3" inputmode="decimal" placeholder="Điểm cuối kỳ"><p id="o4" role="status"></p></div>`;
const $=s=>box.querySelector(s);
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no()};document.head.append(s)});
function load(file){return new Promise((ok,no)=>{const i=new Image(),u=URL.createObjectURL(file);
  i.onload=()=>{const k=Math.min(1,2000/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;
    c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c)};i.onerror=no;i.src=u})}
$('#f1').onchange=async e=>{const f=e.target.files[0];if(!f)return;const o=$('#o1');o.textContent='Đang xử lý...';
  try{const c=await load(f),x=c.getContext('2d'),{width:w,height:h}=c,img=x.getImageData(0,0,w,h),d=img.data,g=new Float32Array(w*h);
    for(let i=0;i<g.length;i++)g[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];
    for(let y=0;y<h;y++)for(let X=0;X<w;X++){const i=y*w+X;let v=g[i];
      if(X&&y&&X<w-1&&y<h-1)v=3*v-.5*(g[i-1]+g[i+1]+g[i-w]+g[i+w]);
      v=(v-128)*1.3+145;d[i*4]=d[i*4+1]=d[i*4+2]=v}
    x.putImageData(img,0,0);const url=c.toDataURL('image/jpeg',.9),p=new Image(),a=document.createElement('a');
    p.src=url;p.style.maxWidth='100%';a.href=url;a.download='bai-ro-net.jpg';a.textContent='Tải ảnh về';o.replaceChildren(p,a)
  }catch(err){o.textContent='Không đọc được ảnh này.'}};
$('#f2').onchange=async e=>{const files=[...e.target.files],o=$('#o2');if(!files.length)return;o.textContent='Đang tạo PDF...';
  try{if(!window.jspdf)await script('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
    const pdf=new window.jspdf.jsPDF();
    for(let i=0;i<files.length;i++){const c=await load(files[i]),k=Math.min(190/c.width,277/c.height);if(i)pdf.addPage();
      pdf.addImage(c.toDataURL('image/jpeg',.85),'JPEG',10,10,c.width*k,c.height*k)}
    pdf.save('tu-de.pdf');o.textContent=`Đã tạo PDF ${files.length} trang.`
  }catch(err){o.textContent='Chưa tạo được PDF, thử lại nhé.'}};
$('#f3').onchange=async e=>{const f=e.target.files[0];if(!f)return;const t=$('#o3');t.value='Đang đọc chữ, lần đầu hơi lâu...';
  try{if(!window.Tesseract)await script('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');
    $('#warn').textContent='';const c=await load(f),x=c.getContext('2d'),img=x.getImageData(0,0,c.width,c.height),d=img.data;
    for(let i=0;i<d.length;i+=4){const v=(.3*d[i]+.59*d[i+1]+.11*d[i+2]-128)*1.4+128;d[i]=d[i+1]=d[i+2]=v}
    x.putImageData(img,0,0);const r=await window.Tesseract.recognize(c,'vie+eng');t.value=r.data.text.trim()||'Không thấy chữ trong ảnh.';
    if(r.data.confidence<60)$('#warn').textContent='Ảnh khó đọc nên chữ có thể sai nhiều. Hãy chụp thẳng, đủ sáng, gần và chỉ lấy phần chữ in.'
  }catch(err){t.value='Chưa đọc được, kiểm tra mạng rồi thử lại.'}};
$('#say').onclick=()=>{if(!window.speechSynthesis)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance($('#o3').value);u.lang='vi-VN';speechSynthesis.speak(u)};
$('#hush').onclick=()=>window.speechSynthesis?.cancel();
$('#addg').onclick=()=>{const i=$('#g1');if(i.value.trim())i.value=i.value.trim()+' ';i.focus();i.setSelectionRange(i.value.length,i.value.length)};
const nums=s=>s.trim()?s.trim().split(/[\s;\/]+/).map(n=>Number(n.replace(',','.'))):[];
['#g1','#g2','#g3'].forEach(i=>$(i).oninput=()=>{const a=nums($('#g1').value),b=nums($('#g2').value),c=nums($('#g3').value),all=[...a,...b,...c];
  if(all.some(n=>!(n>=0&&n<=10)))return $('#o4').textContent='Điểm phải từ 0 đến 10.';
  $('#o4').textContent=a.length&&b.length===1&&c.length===1?'Trung bình môn: '+((a.reduce((x,y)=>x+y,0)+2*b[0]+3*c[0])/(a.length+5)).toFixed(1):''});
