const $=s=>document.querySelector(s);
const SUPABASE_URL="https://zuuzrudntfznajsntgsf.supabase.co";
const SUPABASE_ANON_KEY="sb_publishable_j848GSl6_VJP_sS3nmSqGw_OEY6m1iK";
if(!window.supabase?.createClient) throw new Error("Library Supabase tidak termuat. Periksa koneksi internet.");
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
const menus={admin:[["UTAMA",[["dashboard","⌂","Dashboard"],["accounts","♙","Manajemen Akun"]]],["AKADEMIK",[["classes","▦","Kelas"],["subjects","▤","Mata Pelajaran"],["schedules","◷","Jadwal"],["attendance","✓","Absensi"],["grades","★","Nilai & Raport"]]],["OPERASIONAL",[["payments","＄","Pembayaran"],["membership","◇","Membership"]]]],guru:[["UTAMA",[["dashboard","⌂","Dashboard"],["classes","▦","Kelas Saya"]]],["PEMBELAJARAN",[["attendance","✓","Absensi"],["grades","★","Penilaian"],["materials","▤","Materi"],["exams","✎","Ujian"],["assignments","▣","Tugas"],["progress","↗","Perkembangan"]]]],siswa:[["UTAMA",[["dashboard","⌂","Beranda"],["schedules","◷","Jadwal"],["attendance","✓","Absensi"]]],["BELAJAR",[["materials","▤","Materi"],["exams","✎","Ujian & Tryout"],["grades","★","Nilai Harian"],["report","▧","Raport Semester"]]],["AKUN",[["profile","♙","Profil Saya"]]]]};
const titles={dashboard:"Dashboard",accounts:"Manajemen Akun",classes:"Kelas",subjects:"Mata Pelajaran",schedules:"Jadwal",attendance:"Absensi",grades:"Nilai & Raport",payments:"Pembayaran",membership:"Membership",materials:"Materi",exams:"Ujian & Tryout",assignments:"Tugas",progress:"Perkembangan",report:"Raport Semester",profile:"Profil Saya"};
const descriptions={accounts:"Kelola akun administrator, guru, dan siswa.",classes:"Atur kelas belajar.",subjects:"Kelola daftar mata pelajaran.",schedules:"Atur jadwal kegiatan belajar.",attendance:"Catat dan pantau kehadiran.",grades:"Kelola penilaian dan laporan hasil belajar.",payments:"Pantau administrasi pembayaran.",membership:"Kelola paket membership.",materials:"Kelola materi pembelajaran.",exams:"Buat dan kelola ujian.",assignments:"Kelola tugas pembelajaran.",progress:"Catatan perkembangan belajar siswa.",report:"Lihat laporan hasil belajar.",profile:"Informasi akun pengguna."};
let currentRole="",currentPage="dashboard",displayName="Pengguna",toastTimer,profileId=null,teacherId=null,studentId=null;
const data={students:[],teachers:[],classes:[],subjects:[],schedules:[],attendance:[],grades:[],materials:[],exams:[],assignments:[],payments:[],accounts:[],progress:[],membership:[],enrollments:[],submissions:[]};
const specs={
 subjects:{table:"subjects",title:"Mata Pelajaran",columns:[["subject_name","Nama Mata Pelajaran"],["description_name","Keterangan"]],fields:[{name:"subject_name",label:"Nama mata pelajaran",required:true},{name:"description_name",label:"Keterangan"}]},
 classes:{table:"classes",title:"Kelas",columns:[["class_name","Nama Kelas"],["subject_id","Mata Pelajaran","subject"],["teacher_id","Guru","teacher"],["price","Biaya"]],fields:[{name:"class_name",label:"Nama kelas",required:true},{name:"subject_id",label:"Mata pelajaran",ref:"subjects",required:true},{name:"teacher_id",label:"Guru pengajar",ref:"teachers",required:true},{name:"description",label:"Deskripsi"},{name:"price",label:"Biaya",type:"number"}]},
 schedules:{table:"class_schedule",title:"Jadwal",columns:[["day_of_week","Hari"],["start_time","Mulai"],["end_time","Selesai"],["class_id","Kelas","class"]],fields:[{name:"class_id",label:"Kelas",ref:"classes",required:true},{name:"day_of_week",label:"Hari",type:"select",options:["Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"]},{name:"start_time",label:"Jam mulai",type:"time",required:true},{name:"end_time",label:"Jam selesai",type:"time",required:true}]},
 attendance:{table:"attedance",title:"Absensi",columns:[["enrollment_id","Pendaftaran","enrollment"],["status","Status"],["notes","Catatan"]],fields:[{name:"enrollment_id",label:"Siswa / kelas",ref:"enrollments",required:true},{name:"status",label:"Status",type:"select",options:["Hadir","Izin","Sakit","Alpa"]},{name:"notes",label:"Catatan"}]},
 grades:{table:"grades",title:"Nilai",columns:[["student_id","Siswa","student"],["subject_id","Mata Pelajaran","subject"],["assessment_type","Jenis"],["score","Nilai"]],fields:[{name:"student_id",label:"Siswa",ref:"students",required:true},{name:"subject_id",label:"Mata pelajaran",ref:"subjects",required:true},{name:"class_id",label:"Kelas",ref:"classes"},{name:"assessment_type",label:"Jenis penilaian",required:true},{name:"score",label:"Nilai",type:"number",required:true},{name:"notes",label:"Catatan"}]},
 payments:{table:"payments",title:"Pembayaran",columns:[["student_id","Siswa","student"],["amount","Nominal"],["payment_method","Metode"],["status","Status"]],fields:[{name:"student_id",label:"Siswa",ref:"students",required:true},{name:"enrollment_id",label:"Pendaftaran",ref:"enrollments"},{name:"amount",label:"Nominal",required:true},{name:"payment_method",label:"Metode pembayaran"},{name:"status",label:"Status",type:"select",options:["Lunas","Belum Lunas"]},{name:"notes",label:"Catatan"}]},
 membership:{table:"membership",title:"Membership",columns:[["package_name","Nama Paket"],["duration","Durasi"],["price","Harga"],["status","Status"]],fields:[{name:"package_name",label:"Nama paket",required:true},{name:"duration",label:"Durasi",required:true},{name:"price",label:"Harga",type:"number",required:true},{name:"status",label:"Status",type:"select",options:["Aktif","Nonaktif"]}]},
 materials:{table:"materials",title:"Materi",columns:[["title","Judul"],["subject_id","Mata Pelajaran","subject"],["class_id","Kelas","class"],["material_date","Tanggal"]],fields:[{name:"title",label:"Judul materi",required:true},{name:"subject_id",label:"Mata pelajaran",ref:"subjects",required:true},{name:"class_id",label:"Kelas",ref:"classes",required:true},{name:"teacher_id",label:"Guru",ref:"teachers"},{name:"description",label:"Deskripsi"},{name:"material_url",label:"Tautan materi",type:"url"},{name:"material_date",label:"Tanggal",type:"date"}]},
 exams:{table:"exams",title:"Ujian",columns:[["title","Judul"],["subject_id","Mata Pelajaran","subject"],["class_id","Kelas","class"],["exam_date","Tanggal"]],fields:[{name:"title",label:"Nama ujian",required:true},{name:"subject_id",label:"Mata pelajaran",ref:"subjects",required:true},{name:"class_id",label:"Kelas",ref:"classes",required:true},{name:"teacher_id",label:"Guru",ref:"teachers"},{name:"description",label:"Deskripsi"},{name:"exam_date",label:"Tanggal",type:"datetime-local"},{name:"duration_minutes",label:"Durasi (menit)",type:"number"}]},
 assignments:{table:"assignments",title:"Tugas",columns:[["title","Judul"],["class_id","Kelas","class"],["teacher_id","Guru","teacher"],["due_date","Batas Waktu"]],fields:[{name:"title",label:"Nama tugas",required:true},{name:"class_id",label:"Kelas",ref:"classes",required:true},{name:"teacher_id",label:"Guru",ref:"teachers"},{name:"description",label:"Deskripsi"},{name:"due_date",label:"Batas waktu",type:"datetime-local"}]},
 progress:{table:"learning_progress",title:"Perkembangan",columns:[["student_id","Siswa","student"],["progress_date","Tanggal"],["note","Catatan"],["status","Status"]],fields:[{name:"student_id",label:"Siswa",ref:"students",required:true},{name:"teacher_id",label:"Guru",ref:"teachers"},{name:"progress_date",label:"Tanggal",type:"date",required:true},{name:"note",label:"Catatan"},{name:"status",label:"Status",type:"select",options:["Baik","Perlu Pendampingan"]}]}
};
function toast(m){const t=$("#toast");if(!t)return;t.textContent=m;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),3200)}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function roleName(){return {admin:"Administrator",guru:"Guru",siswa:"Siswa"}[currentRole]||currentRole}
function refLabel(type,id){
 const arr=data[type]||[];
 const row=arr.find(x=>String(x.id)===String(id));
 if(!row)return "—";

 if(type==="students")return row.full_name||row.name||row.email||"Siswa";
 if(type==="teachers")return row.full_name||row.name||row.email||"Guru";
 if(type==="classes")return row.class_name||"Kelas";
 if(type==="subjects")return row.subject_name||"Mata Pelajaran";
 if(type==="enrollments"){
  const student=data.students.find(s=>s.id===row.student_id);
  return student?.full_name||"Pendaftaran";
 }

 return row.full_name||row.class_name||row.subject_name||row.package_name||row.email||"Data";
}

function displayVal(row,col){
 const [key,label,ref]=col;

 if(ref==="subject"){
  const item=data.subjects.find(x=>String(x.id)===String(row[key]));
  return item?.subject_name||"—";
 }

 if(ref==="class"){
  const item=data.classes.find(x=>String(x.id)===String(row[key]));
  return item?.class_name?.trim()||"—";
 }

 if(ref==="teacher"){
  const item=data.teachers.find(x=>String(x.id)===String(row[key]));
  return item?.full_name||item?.name||"—";
 }

 return ref?refLabel(ref,row[key]):(row[key]??"—");
}
async function loadAll(){const jobs={students:"Students",teachers:"teachers",classes:"classes",subjects:"subjects",schedules:"class_schedule",attendance:"attedance",grades:"grades",materials:"materials",exams:"exams",assignments:"assignments",payments:"payments",membership:"membership",progress:"learning_progress",enrollments:"enrollments",submissions:"exam_submissions"};const results=await Promise.all(Object.entries(jobs).map(async([k,t])=>{const {data:d,error}=await db.from(t).select("*").limit(500);if(error){console.error("Load "+t,error);if(k==="classes")data.classes=[];return [k,[]]}return [k,d||[]]}));results.forEach(([k,v])=>data[k]=v);if(currentRole==="admin"&&currentPage==="classes"&&data.classes.length===0){const {data:check,error}=await db.from("classes").select("id,class_name").limit(5);if(error){toast("Gagal membaca kelas: "+error.message)}else if(check?.length){data.classes=check;renderPage()}else{toast("Pembacaan berhasil, tetapi akun ini tidak menerima baris kelas.")}}}
function enterApp(role,name){currentRole=role;displayName=name||"Pengguna";$("#loginView").classList.add("hidden");$("#appView").classList.remove("hidden");$("#roleChip").textContent=role.toUpperCase();$("#sideName").textContent=displayName;$("#sideRole").textContent=roleName();$("#sideAvatar").textContent=displayName[0].toUpperCase();$("#profileButton").textContent=displayName[0].toUpperCase();renderNav();go("dashboard")}
function renderNav(){let html="";menus[currentRole].forEach(([g,items])=>{html+=`<div class="nav-label">${g}</div>`;items.forEach(([id,ic,l])=>html+=`<button class="nav-item ${id===currentPage?"active":""}" data-page="${id}"><span class="nav-icon">${ic}</span>${l}</button>`)});$("#sideNav").innerHTML=html;$("#sideNav").querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>{go(b.dataset.page);$(".sidebar").classList.remove("open")});const flat=menus[currentRole].flatMap(x=>x[1]);$("#mobileNav").innerHTML=flat.slice(0,5).map(([id,ic,l])=>`<button data-page="${id}" class="${id===currentPage?"active":""}"><span>${ic}</span>${l}</button>`).join("");$("#mobileNav").querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>go(b.dataset.page))}
function stat(l,v,ic,f){return `<div class="stat-card"><div class="stat-top"><span>${l}</span><span class="stat-icon">${ic}</span></div><div class="stat-value">${v}</div><div class="stat-foot">${f}</div></div>`}
function emptyBox(t,d,ic="▤"){return `<div class="empty-state"><div class="empty-icon">${ic}</div><b>${t}</b>${d}</div>`}
function dashboard(){const stats=currentRole==="admin"?[["Total Siswa",data.students.length,"♙","Data siswa"],["Total Guru",data.teachers.length,"♟","Data guru"],["Total Kelas",data.classes.length,"▦","Data kelas"],["Mata Pelajaran",data.subjects.length,"▤","Data mapel"]]:[["Kelas",data.classes.length,"▦","Data yang dapat diakses"],["Materi",data.materials.length,"▤","Materi tersedia"],["Ujian",data.exams.length,"✎","Ujian tersedia"],["Nilai",data.grades.length,"★","Data nilai"]];return `<div class="welcome-card"><h2>Halo, ${esc(displayName)} 👋</h2><p>${currentRole==="admin"?"Pantau dan kelola aktivitas lembaga.":currentRole==="guru"?"Kelola kegiatan mengajar dan penilaian.":"Akses kegiatan dan hasil belajarmu."} Data ditampilkan langsung dari database sesuai izin akun.</p></div><div class="stat-grid">${stats.map(x=>stat(...x)).join("")}</div><section class="panel"><h3>Status koneksi</h3><p class="panel-sub">Data berhasil dimuat dari Supabase sesuai kebijakan akses akun.</p>${emptyBox("Koneksi aktif","Dashboard menggunakan data database.","✓")}</section>`}

function listPage(page){
 const s=specs[page];
 if(!s)return simplePage(page);

 const rows=data[page]||[];
 const canWrite=currentRole==="admin"||
  (currentRole==="guru"&&!['membership','payments'].includes(page));

 const heads=s.columns.map(c=>`<th>${c[1]}</th>`).join("");

 const body=rows.length?rows.map(r=>{
  const cells=s.columns.map(c=>`<td>${esc(displayVal(r,c))}</td>`).join("");

  const materialAction=page==="materials"&&r.material_url
   ?`<button class="primary" data-open-material="${esc(r.material_url)}">Buka Materi</button>`
   : "—";

  const action=page==="materials"
   ?materialAction
   :(canWrite?`<button class="secondary" data-del="${esc(r.id)}">Hapus</button>`:"—");

  return `<tr>${cells}<td>${action}</td></tr>`;
 }).join("")
 :`<tr><td colspan="${s.columns.length+1}" class="empty-row">Belum ada data atau data tidak dapat diakses.</td></tr>`;

 return `
 <div class="toolbar">
  <input class="search-input" id="tableSearch" placeholder="Cari data...">
  ${canWrite?`<button class="primary" id="addRecord">＋ Tambah ${s.title}</button>`:""}
 </div>
 <div class="table-wrap">
  <table class="data-table">
   <thead><tr>${heads}<th>Aksi</th></tr></thead>
   <tbody id="tableBody">${body}</tbody>
  </table>
 </div>`;
}
function simplePage(p){if(p==="profile")return `<section class="panel"><h3>Profil Saya</h3><p>${esc(displayName)} · ${esc(roleName())}</p></section>`;if(p==="report")return `<section class="panel"><h3>Raport Semester</h3>${emptyBox("Raport berdasarkan data nilai","Data nilai dapat dilihat pada menu Nilai Harian.")}</section>`;if(p==="accounts")return `<section class="panel"><h3>Manajemen Akun</h3>${emptyBox("Pengelolaan akun melalui server aman","Pembuatan akun Auth tidak dilakukan dari browser menggunakan publishable key.")}</section>`;return `<section class="panel"><h3>${titles[p]||p}</h3>${emptyBox("Fitur belum tersedia","Tabel atau relasi fitur ini belum dapat dipastikan aman untuk operasi ini.")}</section>`}
function renderPage(){const p=currentPage;const html=`<div class="page-head"><div><h1>${titles[p]||"Dashboard"}</h1><p>${descriptions[p]||"Selamat datang di SMART EDU CLASS."}</p></div><div class="page-actions">${p!=="dashboard"?'<button class="secondary" id="backDashboard">← Dashboard</button>':""}</div></div>`+(p==="dashboard"?dashboard():specs[p]?listPage(p):simplePage(p));$("#pageContent").innerHTML=html;$("#backDashboard")?.addEventListener("click",()=>go("dashboard"));$("#addRecord")?.addEventListener("click",()=>openForm(p));$("#tableSearch")?.addEventListener("input",e=>{$("#tableBody").querySelectorAll("tr").forEach(tr=>tr.style.display=tr.textContent.toLowerCase().includes(e.target.value.toLowerCase())?"":"none")});$("#tableBody")?.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>deleteRow(p,b.dataset.del));
$("#tableBody")?.querySelectorAll("[data-open-material]").forEach(b=>b.onclick=()=>{
 const url=b.dataset.openMaterial;
 if(/^https?:\/\//i.test(url))window.open(url,"_blank","noopener");
 else toast("Tautan materi tidak valid.");
});
async function go(p){currentPage=p;renderNav();renderPage();if(p==="classes"){const {data:rows,error}=await db.from("classes").select("*").order("created_at",{ascending:false}).limit(500);if(error){toast("Gagal memuat kelas: "+error.message);console.error("Classes query:",error);return}data.classes=rows||[];renderPage()}}
function openForm(page){const s=specs[page];const fields=s.fields.map(f=>{let el;if(f.ref){const arr=data[f.ref]||[];const label=x=>{
 if(f.ref==="students")return x.full_name||x.name||x.email||"Siswa";
 if(f.ref==="teachers")return x.full_name||x.name||x.email||"Guru";
 if(f.ref==="classes")return x.class_name||"Kelas";
 if(f.ref==="subjects")return x.subject_name||"Mata Pelajaran";
 return x.full_name||x.class_name||x.subject_name||x.package_name||x.email||"Data";
};el=`<select name="${f.name}" ${f.required?"required":""}><option value="">Pilih ${f.label}</option>${arr.map(x=>`<option value="${esc(x.id)}">${esc(label(x))}</option>`).join("")}</select>`}else if(f.type==="select"){el=`<select name="${f.name}" ${f.required?"required":""}><option value="">Pilih ${f.label}</option>${f.options.map(o=>`<option>${esc(o)}</option>`).join("")}</select>`}else{el=`<input name="${f.name}" type="${f.type||"text"}" placeholder="${esc(f.label)}" ${f.required?"required":""}>`}return `<div class="field"><label>${esc(f.label)}</label>${el}</div>`}).join("");const w=document.createElement("div");w.className="modal-backdrop";w.id="modalBackdrop";w.innerHTML=`<form class="modal" id="recordForm"><div class="modal-head"><h3>Tambah ${s.title}</h3><button type="button" class="close" id="closeModal">×</button></div><div class="form-grid">${fields}</div><div class="modal-actions"><button type="button" class="secondary" id="cancelModal">Batal</button><button class="primary" type="submit">Simpan ke Database</button></div></form>`;document.body.appendChild(w);const close=()=>w.remove();$("#closeModal").onclick=close;$("#cancelModal").onclick=close;$("#recordForm").onsubmit=async e=>{e.preventDefault();const btn=e.submitter;btn.disabled=true;const obj=Object.fromEntries(new FormData(e.target).entries());for(const k of Object.keys(obj))if(obj[k]==="")delete obj[k];if(page==="classes"){obj.price=obj.price?Number(obj.price):0}if(["grades","membership"].includes(page)&&obj.score)obj.score=Number(obj.score);if(page==="membership"&&obj.price)obj.price=Number(obj.price);if(page==="exams"&&obj.duration_minutes)obj.duration_minutes=Number(obj.duration_minutes);if(page==="grades"&&obj.score)obj.score=Number(obj.score);if(currentRole==="guru"&&teacherId&&"teacher_id" in Object.fromEntries(s.fields.map(f=>[f.name,1])))obj.teacher_id=teacherId;const {error}=await db.from(s.table).insert(obj);if(error){toast("Gagal menyimpan: "+error.message);btn.disabled=false;return}close();await loadAll();renderPage();toast("Data berhasil disimpan ke Supabase")}}
async function deleteRow(page,id){if(!confirm("Hapus data ini dari database?"))return;const {error}=await db.from(specs[page].table).delete().eq("id",id);if(error){toast("Gagal menghapus: "+error.message);return}await loadAll();renderPage();toast("Data berhasil dihapus")}
$("#loginForm").onsubmit=async e=>{e.preventDefault();const btn=e.submitter;btn.disabled=true;btn.textContent="Memeriksa akun...";try{const {data:a,error:ae}=await db.auth.signInWithPassword({email:$("#username").value.trim(),password:$("#password").value});if(ae)throw ae;profileId=a.user.id;const {data:p,error:pe}=await db.from("profiles").select("full_name,role").eq("id",profileId).single();if(pe)throw pe;currentRole=String(p.role||"").toLowerCase();if(!["admin","guru","siswa"].includes(currentRole))throw new Error("Role akun tidak valid di tabel profiles.");const {data:t}=await db.from("teachers").select("id").eq("profile_id",profileId).maybeSingle();teacherId=t?.id||null;const {data:st}=await db.from("Students").select("id").eq("profile_id",profileId).maybeSingle();studentId=st?.id||null;await loadAll();enterApp(currentRole,p.full_name||$("#username").value.trim())}catch(err){toast("Login gagal: "+err.message);await db.auth.signOut()}finally{btn.disabled=false;btn.innerHTML='Masuk ke Prototype <span>→</span>'}};
$("#logoutButton").onclick=async()=>{await db.auth.signOut();$("#appView").classList.add("hidden");$("#loginView").classList.remove("hidden");$("#username").value="";$("#password").value=""};$("#menuToggle").onclick=()=>$(".sidebar").classList.toggle("open");$("#brandHome").onclick=()=>go("dashboard");$("#profileButton").onclick=()=>go(currentRole==="siswa"?"profile":"dashboard");document.addEventListener("click",e=>{const side=$(".sidebar"),toggle=$("#menuToggle");if(side?.classList.contains("open")&&!side.contains(e.target)&&toggle&&!toggle.contains(e.target))side.classList.remove("open")});document.addEventListener("keydown",e=>{if(e.key==="Escape")$(".sidebar")?.classList.remove("open")});
