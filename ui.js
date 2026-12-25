// Thay ô "Chọn tệp" mặc định bằng nút bo tròn
for(const i of document.querySelectorAll('input[type=file]')){
  const l=document.createElement('label'),t=document.createElement('span'),many=i.multiple;
  const idle=many?'📷 Chọn nhiều ảnh':'📷 Chọn ảnh';
  l.className='pick';t.textContent=idle;i.before(l);l.append(t,i);
  i.addEventListener('change',()=>{const n=i.files.length;t.textContent=!n?idle:n>1?`✅ Đã chọn ${n} ảnh`:'✅ Đã chọn ảnh, bấm để đổi'});
}
const s=document.createElement('style');
s.textContent='.pick{display:flex;position:relative;align-items:center;justify-content:center;min-height:56px;margin:10px 0;border:2px dashed var(--green);border-radius:20px;font-weight:700;cursor:pointer;overflow:hidden}.pick input[type=file]{position:absolute;inset:0;opacity:0;margin:0}';
document.head.append(s);
