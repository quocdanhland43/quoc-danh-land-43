const SUPABASE_READY = !!(
  window.supabase &&
  window.SUPABASE_URL &&
  window.SUPABASE_KEY &&
  !String(window.SUPABASE_URL).startsWith("DAN_") &&
  !String(window.SUPABASE_KEY).startsWith("DAN_")
);

var sb = SUPABASE_READY
  ? window.supabase.createClient(
      window.SUPABASE_URL,
      window.SUPABASE_KEY
    )
  : null;

const legacyHomes = [
  {id:1,title:"NHÀ SIÊU HOT – GIÁ CHỈ 4 TỶ 050 TRIỆU!",price:"4,05 tỷ",beds:3,baths:3,area:"Nhà gác lửng",location:"Gần 500 Tôn Đản – Đà Nẵng",desc:"Kiệt ô tô 7 chỗ vào tận nhà, đậu ngay trước cửa. Gác lửng đúc kiên cố, 3 phòng ngủ, phòng thờ riêng, 3 WC, sân để xe rộng rãi, khu giặt phơi riêng biệt. Giá thương lượng nhẹ.",phone:"0367420078",sold:false,imgs:["images/nha-1.jpg","images/nha-2.jpg","images/nha-3.jpg","images/nha-4.jpg","images/nha-5.jpg","images/nha-6.jpg"]},
  {id:2,title:"NHÀ 2 TẦNG – 3PN – FULL NỘI THẤT – TRƯỜNG CHINH",price:"4,75 tỷ",beds:3,baths:3,area:"Nhà 2 tầng, 2 mê kiên cố",location:"400/10 Trường Chinh – khu vực Tôn Đản",desc:"Nhà 2 tầng, 2 mê kiên cố. 3 phòng ngủ, 3 WC, full nội thất đẹp, chỉ xách vali vào ở. Khu dân cư văn minh, gần chợ, trường học, siêu thị và nhiều tiện ích.",phone:"0367420078",sold:false,imgs:Array.from({length:15},(_,i)=>`images/nha-truong-chinh-${i+1}.jpg`)},
  {id:3,title:"MẶT TIỀN LÊ ĐẠI HÀNH – NGAY NGÃ TƯ ÔNG ÍCH ĐƯỜNG",price:"13 tỷ",beds:0,baths:0,area:"154,7m² – 2 lô – 2 sổ",location:"Mặt tiền Lê Đại Hành – ngay ngã tư Ông Ích Đường – Cẩm Lệ",desc:"Cơ hội sở hữu bất động sản mặt tiền tại khu vực kinh doanh sầm uất của Cẩm Lệ. Tổng diện tích 154,7m², gồm 2 lô, 2 sổ riêng. Nhà 2 tầng hiện đang kinh doanh, có thể khai thác dòng tiền ngay. Phù hợp showroom, văn phòng, cửa hàng, spa, quán ăn hoặc giữ tài sản lâu dài. Giá 13 tỷ, thương lượng nhẹ.",phone:"0367420078",sold:false,imgs:Array.from({length:8},(_,i)=>`images/le-dai-hanh-${i+1}.jpg`)}
];

let homes=[];
let currentGallery=[];
let currentGalleryIndex=0;

function normalizeHome(h){
  return {...h, id:h.id, imgs:Array.isArray(h.imgs)?h.imgs:[], sold:!!h.sold};
}

function esc(v){
  return String(v ?? '').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
}

async function loadHomes(){
  if(!sb){ homes=legacyHomes.map(normalizeHome); render(homes); return; }
  const {data,error}=await sb.from('properties').select('*').order('created_at',{ascending:false});
  if(error){
    console.error(error);
    homes=legacyHomes.map(normalizeHome); render(homes);
    showCloudNotice('Chưa kết nối được cơ sở dữ liệu. Website đang hiển thị dữ liệu cũ.');
    return;
  }
  homes=(data||[]).map(normalizeHome);
  render(homes);
}

function showCloudNotice(text){
  const old=document.getElementById('cloudNotice'); if(old) old.remove();
  const n=document.createElement('div'); n.id='cloudNotice'; n.textContent=text;
  n.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;background:#fff3cd;color:#664d03;padding:12px 16px;border:1px solid #ffecb5;border-radius:10px;font-size:13px;text-align:center';
  document.body.appendChild(n); setTimeout(()=>n.remove(),5000);
}

function render(list){
  const el=document.getElementById('homes'); if(!el) return;
  el.innerHTML=list.length?list.map(h=>`
    <article class="card ${h.sold?'sold':''}" onclick="openDetail('${esc(h.id)}')">
      <div class="cover" style="background-image:url('${esc(h.imgs[0]||'')}')">
        <span class="badge">${h.title.includes('LÊ ĐẠI HÀNH')?'Mặt tiền':'Nhà riêng'}</span>
        ${h.sold?'<span class="sold-badge">ĐÃ BÁN</span>':''}
        <button class="fav" onclick="event.stopPropagation();this.textContent=this.textContent==='♡'?'♥':'♡'">♡</button>
      </div>
      <div class="body"><div class="price">${esc(h.price)}</div><h3>${esc(h.title)}</h3>
      <div class="meta">${h.beds?`<span>🛏 ${h.beds} PN</span>`:''}${h.baths?`<span>🚿 ${h.baths} WC</span>`:''}<span>🏡 ${esc(h.area)}</span></div>
      <div class="loc">📍 ${esc(h.location)}</div></div>
    </article>`).join(''):'<div style="grid-column:1/-1;text-align:center;padding:50px">🏠<br><b>Không tìm thấy bất động sản</b></div>';
}

function filterHomes(){
  const q=(document.getElementById('q')?.value||'').toLowerCase().trim();
  const p=document.getElementById('price')?.value||'';
  const list=homes.filter(h=>{
    const text=`${h.title} ${h.location} ${h.desc} ${h.area}`.toLowerCase();
    const mt=!q||text.includes(q);
    let mp=true; if(p==='under6') mp=/4,05|4,75/.test(h.price); if(p==='6plus') mp=!/4,05|4,75/.test(h.price);
    return mt&&mp;
  });
  render(list); document.getElementById('tin-noi-bat')?.scrollIntoView({behavior:'smooth'});
}

function openDetail(id){
  const h=homes.find(x=>String(x.id)===String(id)); if(!h) return;
  currentGallery=h.imgs||[]; currentGalleryIndex=0;
  const gallery=currentGallery.map((x,i)=>`<img src="${esc(x)}" alt="Ảnh ${i+1}" loading="lazy" onclick="viewImage(${i})">`).join('');
  document.getElementById('detail').innerHTML=`<div class="gallery">${gallery}</div>
    <small style="display:block;margin-top:22px;color:#d71920;font-weight:800">${h.title.includes('LÊ ĐẠI HÀNH')?'MẶT TIỀN • CẨM LỆ • ĐÀ NẴNG':'NHÀ RIÊNG • ĐÀ NẴNG'}</small>
    <h2>${esc(h.title)}</h2><div class="detail-price">${esc(h.price)}</div>
    <div class="detail-meta">${h.beds?`🛏 ${h.beds} phòng ngủ`:''}${h.baths?`🚿 ${h.baths} WC`:''}🏡 ${esc(h.area)}</div>
    <p><b>📍 ${esc(h.location)}</b></p><p style="line-height:1.8;color:#444">${esc(h.desc)}</p>
    ${h.sold?'<p><b>🔴 CĂN NÀY ĐÃ BÁN</b></p>':''}
    <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="call" href="tel:${esc(h.phone)}">📞 Gọi xem nhà</a><a class="call" href="https://zalo.me/${encodeURIComponent(h.phone||'')}" target="_blank" rel="noopener">💬 Nhắn Zalo</a></div>`;
  document.getElementById('modal').classList.add('show'); document.body.style.overflow='hidden';
}

function viewImage(index){
  if(!currentGallery.length) return;
  currentGalleryIndex=Math.max(0,Math.min(index,currentGallery.length-1));
  const lb=document.getElementById('lightbox'); if(!lb) return;
  lb.querySelector('img').src=currentGallery[currentGalleryIndex];
  lb.querySelector('.lb-count').textContent=`${currentGalleryIndex+1} / ${currentGallery.length}`;
  lb.classList.add('show');
}
function galleryPrev(){ if(currentGallery.length){currentGalleryIndex=(currentGalleryIndex-1+currentGallery.length)%currentGallery.length;viewImage(currentGalleryIndex);} }
function galleryNext(){ if(currentGallery.length){currentGalleryIndex=(currentGalleryIndex+1)%currentGallery.length;viewImage(currentGalleryIndex);} }
function closeLightbox(){document.getElementById('lightbox')?.classList.remove('show');}
function closeDetail(){document.getElementById('modal')?.classList.remove('show');closeLightbox();document.body.style.overflow='';}

function openAdmin(){
  document.getElementById('adminModal')?.classList.add('show');
  if(!sb){showLoginBox();return;}
  sb.auth.getSession().then(async({data})=>{
    if(data.session){ if(await isAdmin(data.session.user.id)) showAdminPanel(); else {await sb.auth.signOut(); alert('Tài khoản này chưa được cấp quyền quản trị.'); showLoginBox();} }
    else showLoginBox();
  });
}
function closeAdmin(){document.getElementById('adminModal')?.classList.remove('show');}
function showLoginBox(){document.getElementById('loginBox')?.classList.remove('hidden');document.getElementById('adminPanel')?.classList.add('hidden');}
function showAdminPanel(){document.getElementById('loginBox')?.classList.add('hidden');document.getElementById('adminPanel')?.classList.remove('hidden');renderAdmin();}

async function isAdmin(userId){
  const {data,error}=await sb.from('admins').select('user_id').eq('user_id',userId).maybeSingle();
  if(error){console.error(error);return false;} return !!data;
}
async function loginAdmin(){
  if(!sb)return alert('Chưa cấu hình Supabase. Hãy điền config.js.');
  const email=document.getElementById('adminEmail').value.trim(); const password=document.getElementById('adminPassword').value;
  if(!email||!password)return alert('Vui lòng nhập email và mật khẩu.');
  const {data,error}=await sb.auth.signInWithPassword({email,password});
  if(error)return alert('Đăng nhập thất bại: '+error.message);
  if(!await isAdmin(data.user.id)){await sb.auth.signOut();return alert('Tài khoản đăng nhập đúng nhưng chưa có quyền Admin.');}
  showAdminPanel();
}
async function logoutAdmin(){if(sb)await sb.auth.signOut();showLoginBox();}

function renderAdmin(){
  const box=document.getElementById('adminList'); if(!box)return;
  box.innerHTML=homes.map(h=>`<div class="admin-item"><span><b>${esc(h.title)}</b><br>${esc(h.price)} ${h.sold?'🔴 ĐÃ BÁN':'🟢 ĐANG BÁN'}</span><button class="sold" onclick="toggleSold('${esc(h.id)}')">${h.sold?'Mở bán':'Đánh dấu đã bán'}</button><button class="delete" onclick="deleteHome('${esc(h.id)}')">Xóa</button></div>`).join('');
}
async function toggleSold(id){
  if(!sb)return alert('Chưa cấu hình Supabase.'); const h=homes.find(x=>String(x.id)===String(id)); if(!h)return;
  const {error}=await sb.from('properties').update({sold:!h.sold}).eq('id',h.id); if(error)return alert(error.message);
  await loadHomes();renderAdmin();
}
async function deleteHome(id){
  if(!sb)return alert('Chưa cấu hình Supabase.'); const h=homes.find(x=>String(x.id)===String(id)); if(!h||!confirm('Xóa căn này khỏi website?'))return;
  const {error}=await sb.from('properties').delete().eq('id',h.id); if(error)return alert(error.message);
  if(Array.isArray(h.storage_paths)&&h.storage_paths.length) await sb.storage.from(window.STORAGE_BUCKET).remove(h.storage_paths);
  await loadHomes();renderAdmin();
}

function showAddForm(){
  const f=document.getElementById('addForm'); if(!f)return; f.classList.toggle('hidden'); if(f.classList.contains('hidden'))return;
  f.innerHTML=`<div class="add-form"><h3>➕ Đăng bất động sản mới</h3>
  <input id="aTitle" placeholder="Tiêu đề" required><input id="aPrice" placeholder="Giá bán" required>
  <div class="add-row"><input id="aBeds" type="number" min="0" placeholder="Phòng ngủ"><input id="aBaths" type="number" min="0" placeholder="WC"></div>
  <input id="aArea" placeholder="Diện tích / kết cấu"><input id="aLocation" placeholder="Địa chỉ / vị trí"><textarea id="aDesc" placeholder="Mô tả"></textarea><input id="aPhone" value="0367420078" placeholder="Số điện thoại">
  <label class="upload-device">📱 Chọn ảnh từ điện thoại / máy tính<input id="aImages" type="file" accept="image/*" multiple></label><div id="aPreview" class="upload-preview"></div>
  <button onclick="addHome()">☁️ ĐĂNG TIN LÊN WEBSITE</button></div>`;
  document.getElementById('aImages').addEventListener('change',previewAdminImages);
}
function previewAdminImages(e){
  const box=document.getElementById('aPreview'); box.innerHTML='';
  [...e.target.files].forEach((f,i)=>{const d=document.createElement('div');d.className='upload-thumb';d.innerHTML=`<img alt="Ảnh ${i+1}"><span>${i+1}</span>`;d.querySelector('img').src=URL.createObjectURL(f);box.appendChild(d);});
}
function safeFileName(name){return name.toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/-+/g,'-').slice(-120);}
async function addHome(){
  if(!sb)return alert('Chưa cấu hình Supabase.');
  const {data:{session}}=await sb.auth.getSession(); if(!session)return showLoginBox();
  if(!await isAdmin(session.user.id)){await sb.auth.signOut();return showLoginBox();}
  const title=document.getElementById('aTitle').value.trim(); const files=[...(document.getElementById('aImages').files||[])];
  if(!title)return alert('Vui lòng nhập tiêu đề.'); if(!files.length)return alert('Vui lòng chọn ít nhất 1 ảnh.');
  const storagePaths=[],publicUrls=[];
  for(const file of files){
    if(!file.type.startsWith('image/')){alert('Có file không phải ảnh.');return;}
    if(file.size>50*1024*1024){alert(`Ảnh ${file.name} vượt quá 50MB.`);return;}
    const uuid=(crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(16).slice(2));
    const path=`${uuid}-${safeFileName(file.name)}`;
    const {error:uploadError}=await sb.storage.from(window.STORAGE_BUCKET).upload(path,file,{upsert:false,contentType:file.type,cacheControl:'3600'});
    if(uploadError){alert('Tải ảnh thất bại: '+uploadError.message);if(storagePaths.length)await sb.storage.from(window.STORAGE_BUCKET).remove(storagePaths);return;}
    storagePaths.push(path); publicUrls.push(sb.storage.from(window.STORAGE_BUCKET).getPublicUrl(path).data.publicUrl);
  }
  const row={title,price:document.getElementById('aPrice').value.trim()||'Liên hệ',beds:Number(document.getElementById('aBeds').value)||0,baths:Number(document.getElementById('aBaths').value)||0,area:document.getElementById('aArea').value.trim(),location:document.getElementById('aLocation').value.trim(),desc:document.getElementById('aDesc').value.trim(),phone:document.getElementById('aPhone').value.trim()||'0367420078',sold:false,imgs:publicUrls,storage_paths:storagePaths,created_by:session.user.id};
  const {error}=await sb.from('properties').insert(row); if(error){await sb.storage.from(window.STORAGE_BUCKET).remove(storagePaths);return alert('Lưu tin thất bại: '+error.message);}
  alert('✅ Đã đăng. Tất cả khách hàng sẽ thấy tin online.');document.getElementById('addForm').classList.add('hidden');await loadHomes();renderAdmin();
}

document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeDetail();closeAdmin();closeLightbox();}if(e.key==='ArrowLeft'&&document.getElementById('lightbox')?.classList.contains('show'))galleryPrev();if(e.key==='ArrowRight'&&document.getElementById('lightbox')?.classList.contains('show'))galleryNext();});
document.addEventListener('DOMContentLoaded',async()=>{const q=document.getElementById('q');if(q)q.addEventListener('keydown',e=>{if(e.key==='Enter')filterHomes();});await loadHomes();if(location.hash==='#admin')openAdmin();});
