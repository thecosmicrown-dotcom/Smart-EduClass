const $=s=>document.querySelector(s);
const SUPABASE_URL = "https://zuuzrudntfznajsntgsf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_j848GSl6_VJP_sS3nmSqGw_OEY6m1iK";

if (!window.supabase?.createClient) { throw new Error("Library Supabase gagal dimuat. Periksa koneksi internet."); }
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const menus={
 admin:[["UTAMA",[["dashboard","⌂","Dashboard"],["accounts","♙","Manajemen Akun"]]],["AKADEMIK",[["classes","▦","Kelas"],["subjects","▤","Mata Pelajaran"],["schedules","◷","Jadwal"],["attendance","✓","Absensi"],["grades","★","Nilai & Raport"]]],["OPERASIONAL",[["payments","＄","Pembayaran"],["membership","◇","Membership"]]]],
 guru:[["UTAMA",[["dashboard","⌂","Dashboard"],["classes","▦","Kelas Saya"]]],["PEMBELAJARAN",[["attendance","✓","Absensi"],["grades","★","Penilaian"],["materials","▤","Materi"],["exams","✎","Ujian"],["assignments","▣","Tugas"],["progress","↗","Perkembangan"]]]],
 siswa:[["UTAMA",[["dashboard","⌂","Beranda"],["schedules","◷","Jadwal"],["attendance","✓","Absensi"]]],["BELAJAR",[["materials","▤","Materi"],["exams","✎","Ujian & Tryout"],["grades","★","Nilai Harian"],["report","▧","Raport Semester"]]],["AKUN",[["profile","♙","Profil Saya"]]]]
};
const titles={dashboard:"Dashboard",accounts:"Manajemen Akun",classes:"Kelas",subjects:"Mata Pelajaran",schedules:"Jadwal",attendance:"Absensi",grades:"Nilai & Raport",payments:"Pembayaran",membership:"Membership",materials:"Materi",exams:"Ujian & Tryout",assignments:"Tugas",progress:"Perkembangan",report:"Raport Semester",profile:"Profil Saya"};
const descriptions={accounts:"Kelola akun administrator, guru, dan siswa.",classes:"Atur kelas belajar untuk jenjang SD, SMP, dan SMA.",subjects:"Kelola daftar mata pelajaran.",schedules:"Atur jadwal kegiatan belajar.",attendance:"Catat dan pantau kehadiran.",grades:"Kelola penilaian dan laporan hasil belajar.",payments:"Pantau administrasi pembayaran.",membership:"Kelola paket dan status membership.",materials:"Kelola materi pembelajaran.",exams:"Buat dan kelola ujian maupun tryout.",assignments:"Kelola tugas pembelajaran.",progress:"Catatan perkembangan belajar siswa.",report:"Lihat laporan hasil belajar semester.",profile:"Informasi akun pengguna."};
let currentRole="admin",currentPage="dashboard",displayName="Pengguna",toastTimer;
const data={students:[],teachers:[],classes:[],subjects:[],schedules:[],attendance:[],grades:[],materials:[],exams:[],assignments:[],payments:[],accounts:[],progress:[],membership:[]};
function showToast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
function roleName(){return {admin:"Administrator",guru:"Guru",siswa:"Siswa"}[currentRole]}
function enterApp(role,name){currentRole=role;displayName=name||({admin:"Admin Demo",guru:"Guru Demo",siswa:"Siswa Demo"}[role]);$("#loginView").classList.add("hidden");$("#appView").classList.remove("hidden");$("#roleChip").textContent=role.toUpperCase();$("#sideName").textContent=displayName;$("#sideRole").textContent=roleName();$("#sideAvatar").textContent=displayName[0].toUpperCase();$("#profileButton").textContent=displayName[0].toUpperCase();renderNav();go("dashboard")}
function renderNav(){let html="";menus[currentRole].forEach(([group,items])=>{html+=`<div class="nav-label">${group}</div>`;items.forEach(([id,icon,label])=>html+=`<button class="nav-item ${id===currentPage?"active":""}" data-page="${id}"><span class="nav-icon">${icon}</span>${label}</button>`)});$("#sideNav").innerHTML=html;$("#sideNav").querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>{go(b.dataset.page);$(".sidebar").classList.remove("open")});let flat=menus[currentRole].flatMap(x=>x[1]);$("#mobileNav").innerHTML=flat.slice(0,5).map(([id,icon,label])=>`<button data-page="${id}" class="${id===currentPage?"active":""}"><span>${icon}</span>${label}</button>`).join("");$("#mobileNav").querySelectorAll("[data-page]").forEach(b=>b.onclick=()=>go(b.dataset.page))}
function go(page){currentPage=page;renderNav();renderPage()}
function stat(label,value,icon,foot){return `<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-foot">${foot}</div></div>`}
function emptyBox(title="Belum ada data",desc="Data akan tampil di sini setelah ditambahkan.",icon="▤"){return `<div class="empty-state"><div class="empty-icon">${icon}</div><b>${title}</b>${desc}</div>`}
function dashboard(){let intro=currentRole==="admin"?"Pantau dan kelola seluruh aktivitas lembaga dalam satu tempat.":currentRole==="guru"?"Kelola kegiatan mengajar, penilaian, dan perkembangan kelas.":"Akses kegiatan belajar, materi, dan hasil belajarmu.";
let stats=currentRole==="admin"?[["Total Siswa",data.students.length,"♙","Data siswa terdaftar"],["Total Guru",data.teachers.length,"♟","Data guru terdaftar"],["Total Kelas",data.classes.length,"▦","Kelas aktif"],["Mata Pelajaran",data.subjects.length,"▤","Daftar mata pelajaran"]]:currentRole==="guru"?[["Kelas Saya",0,"▦","Belum ada kelas"],["Siswa",0,"♙","Belum ada siswa"],["Materi",0,"▤","Belum ada materi"],["Tugas",0,"▣","Belum ada tugas"]]:[["Jadwal",0,"◷","Belum ada jadwal"],["Kehadiran",0,"✓","Belum ada catatan"],["Nilai",0,"★","Belum ada nilai"],["Materi",0,"▤","Belum ada materi"]];
return `<div class="welcome-card"><h2>Halo, ${displayName} 👋</h2><p>${intro} Prototype ini dimulai tanpa data contoh agar setiap fitur dapat diuji dari kondisi kosong.</p></div><div class="stat-grid">${stats.map(x=>stat(...x)).join("")}</div><div class="two-col"><section class="panel"><h3>Aktivitas Terbaru</h3><p class="panel-sub">Ringkasan aktivitas sistem</p>${emptyBox("Belum ada aktivitas","Aktivitas akan tercatat setelah fitur digunakan.","◷")}</section><section class="panel"><h3>Akses Cepat</h3><p class="panel-sub">Pilih fitur yang ingin diuji</p><div class="quick-grid">${menus[currentRole].flatMap(x=>x[1]).slice(0,4).map(([id,icon,label])=>`<button class="quick-action" data-quick="${id}"><span>${icon}</span>${label}</button>`).join("")}</div></section></div>`}
const config={
 accounts:{headers:["Nama","Peran","Email","Status"],fields:[["name","Nama lengkap"],["email","Email"],["role","Peran","select","Admin,Guru,Siswa"]],add:"Tambah Akun",key:"accounts"},
 classes:{headers:["Nama Kelas","Jenjang","Wali Kelas","Jumlah Siswa"],fields:[["name","Nama kelas"],["level","Jenjang","select","SD,SMP,SMA"],["teacher","Wali kelas"]],add:"Tambah Kelas",key:"classes"},
 subjects:{headers:["Mata Pelajaran","Kode","Jenjang"],fields:[["name","Nama mata pelajaran"],["code","Kode mapel"],["level","Jenjang","select","SD,SMP,SMA"]],add:"Tambah Mapel",key:"subjects"},
 schedules:{headers:["Hari","Waktu","Kelas","Mata Pelajaran"],fields:[["day","Hari","select","Senin,Selasa,Rabu,Kamis,Jumat,Sabtu"],["time","Waktu"],["class","Kelas"],["subject","Mata pelajaran"]],add:"Tambah Jadwal",key:"schedules"},
 attendance:{headers:["Tanggal","Nama","Kelas","Keterangan"],fields:[["date","Tanggal","date"],["name","Nama siswa"],["class","Kelas"],["status","Keterangan","select","Hadir,Izin,Sakit,Alpa"]],add:"Catat Absensi",key:"attendance"},
 grades:{headers:["Nama","Mata Pelajaran","Jenis","Nilai"],fields:[["name","Nama siswa"],["subject","Mata pelajaran"],["type","Jenis penilaian"],["score","Nilai","number"]],add:"Tambah Nilai",key:"grades"},
 payments:{headers:["Nama","Jenis Pembayaran","Nominal","Status"],fields:[["name","Nama"],["type","Jenis pembayaran"],["amount","Nominal","number"],["status","Status","select","Lunas,Belum Lunas"]],add:"Tambah Pembayaran",key:"payments"},
 membership:{headers:["Nama Paket","Durasi","Harga","Status"],fields:[["name","Nama paket"],["duration","Durasi"],["price","Harga","number"],["status","Status","select","Aktif,Nonaktif"]],add:"Tambah Paket",key:"membership"},
 materials:{headers:["Judul Materi","Mata Pelajaran","Kelas","Tanggal"],fields:[["name","Judul materi"],["subject","Mata pelajaran"],["class","Kelas"],["date","Tanggal","date"]],add:"Tambah Materi",key:"materials"},
 exams:{headers:["Nama Ujian","Mata Pelajaran","Kelas","Tanggal"],fields:[["name","Nama ujian"],["subject","Mata pelajaran"],["class","Kelas"],["date","Tanggal","date"]],add:"Buat Ujian",key:"exams"},
 assignments:{headers:["Nama Tugas","Mata Pelajaran","Kelas","Batas Waktu"],fields:[["name","Nama tugas"],["subject","Mata pelajaran"],["class","Kelas"],["date","Batas waktu","date"]],add:"Tambah Tugas",key:"assignments"},
 progress:{headers:["Nama Siswa","Tanggal","Catatan","Status"],fields:[["name","Nama siswa"],["date","Tanggal","date"],["note","Catatan perkembangan"],["status","Status","select","Baik,Perlu Pendampingan"]],add:"Tambah Catatan",key:"progress"}
};
function listPage(page){let c=config[page];let rows=data[c.key]||[];let headers=c.headers;return `<div class="toolbar"><input class="search-input" id="tableSearch" placeholder="Cari data..."><button class="primary" id="addRecord">＋ ${c.add}</button></div><div class="table-wrap"><table class="data-table"><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}<th>Aksi</th></tr></thead><tbody id="tableBody">${rows.length?rows.map((r,i)=>`<tr>${c.fields.map(f=>`<td>${r[f[0]]||"—"}</td>`).join("")}<td><button class="secondary" data-delete="${i}">Hapus</button></td></tr>`).join(""):`<tr><td colspan="${headers.length+1}" class="empty-row">Belum ada data. Klik tombol “${c.add}” untuk mulai menguji fitur.</td></tr>`}</tbody></table></div>`}
function simplePage(page){let desc=descriptions[page]||"Fitur pembelajaran SMART EDU CLASS.";if(page==="report"||page==="profile")return `<section class="panel">${emptyBox(page==="report"?"Raport belum tersedia":"Profil belum dilengkapi",page==="report"?"Raport akan tampil setelah data nilai tersedia.":"Informasi profil akan tampil setelah akun dilengkapi.","▧")}</section>`;return `<section class="panel"><h3>${titles[page]}</h3><p class="panel-sub">${desc}</p>${emptyBox("Belum ada data", "Mulai tambahkan data untuk menguji fitur ini.")}</section>`}
function renderPage(){let page=currentPage;let html=`<div class="page-head"><div><h1>${titles[page]||"Dashboard"}</h1><p>${descriptions[page]||"Selamat datang di SMART EDU CLASS."}</p></div><div class="page-actions">${page!=="dashboard"?'<button class="secondary" id="backDashboard">← Dashboard</button>':""}</div></div>`;
html+=page==="dashboard"?dashboard():config[page]?listPage(page):simplePage(page);$("#pageContent").innerHTML=html;
$("#pageContent").querySelectorAll("[data-quick]").forEach(b=>b.onclick=()=>go(b.dataset.quick));
$("#backDashboard")?.addEventListener("click",()=>go("dashboard"));
$("#addRecord")?.addEventListener("click",()=>openForm(config[page]));
$("#tableSearch")?.addEventListener("input",e=>{let q=e.target.value.toLowerCase();$("#tableBody").querySelectorAll("tr").forEach(tr=>tr.style.display=tr.textContent.toLowerCase().includes(q)?"":"none")});
$("#tableBody")?.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{data[config[page].key].splice(+b.dataset.delete,1);renderPage();showToast("Data dihapus dari sesi prototype")});
}
function openForm(c){let fields=c.fields.map(([id,label,type="text",opts=""])=>`<div class="field"><label>${label}</label>${type==="select"?`<select name="${id}" required><option value="">Pilih ${label.toLowerCase()}</option>${opts.split(",").map(o=>`<option>${o}</option>`).join("")}</select>`:`<input name="${id}" type="${type}" placeholder="${label}" ${id==="score"||id==="amount"?"min='0'":""} required>`}</div>`).join("");
let wrap=document.createElement("div");wrap.className="modal-backdrop";wrap.id="modalBackdrop";wrap.innerHTML=`<form class="modal" id="recordForm"><div class="modal-head"><h3>${c.add}</h3><button type="button" class="close" id="closeModal">×</button></div><div class="form-grid">${fields}</div><div class="modal-actions"><button type="button" class="secondary" id="cancelModal">Batal</button><button class="primary" type="submit">Simpan</button></div></form>`;document.body.appendChild(wrap);
const close=()=>wrap.remove();$("#closeModal").onclick=close;$("#cancelModal").onclick=close;$("#recordForm").onsubmit=e=>{e.preventDefault();let obj=Object.fromEntries(new FormData(e.target).entries());(data[c.key]||(data[c.key]=[])).push(obj);close();renderPage();showToast("Data berhasil ditambahkan (tersimpan sementara di sesi ini)")}}
// Data awal dari Supabase. Tidak membuat data contoh dan tidak mengubah tabel.
async function loadDashboardData(){
  const jobs=[
    ["Students","students"],["teachers","teachers"],["classes","classes"],["subjects","subjects"],
    ["class_schedule","schedules"],["grades","grades"],["materials","materials"],["exams","exams"],
    ["assignments","assignments"],["payments","payments"],["membership","membership"],["learning_progress","progress"]
  ];
  for(const [table,key] of jobs){
    const {data:rows,error}=await supabaseClient.from(table).select("*").limit(200);
    if(!error) data[key]=rows||[];
    else console.warn("Tidak dapat membaca "+table+":",error.message);
  }
  if(currentRole==="admin") renderPage();
}

$("#loginForm").onsubmit=async e=>{
  e.preventDefault();

  const email=$("#username").value.trim();
  const password=$("#password").value;

  try{
    const {data:authData,error:authError}=
      await supabaseClient.auth.signInWithPassword({
        email,
        password
      });

    if(authError) throw authError;

    const {data:profile,error:profileError}=
      await supabaseClient
        .from("profiles")
        .select("full_name,role")
        .eq("id",authData.user.id)
        .single();

    if(profileError) throw profileError;

    const role=String(profile.role).toLowerCase();

    if(!["admin","guru","siswa"].includes(role)){
      throw new Error("Peran akun tidak valid");
    }

    enterApp(role,profile.full_name||email);
    await loadDashboardData();

  }catch(error){
    showToast("Login gagal: "+(error.message||"Periksa email dan kata sandi"));
  }
};
$("#logoutButton").onclick=async()=>{
  await supabaseClient.auth.signOut();
  $("#appView").classList.add("hidden");
  $("#loginView").classList.remove("hidden");
  $(".sidebar").classList.remove("open");
  $("#username").value="";
  $("#password").value="";
};
$("#menuToggle").onclick=()=>$(".sidebar").classList.toggle("open");
$("#brandHome").onclick=()=>go("dashboard");$("#profileButton").onclick=()=>go(currentRole==="siswa"?"profile":"dashboard");

// Fitur menu non-tabel tetap menampilkan kondisi kosong sampai data backend dihubungkan.


// Mobile sidebar controls
document.addEventListener("click",e=>{const sidebar=$(".sidebar");const toggle=$("#menuToggle");if(sidebar&&sidebar.classList.contains("open")&&!sidebar.contains(e.target)&&!toggle.contains(e.target)){sidebar.classList.remove("open")}});
document.addEventListener("keydown",e=>{if(e.key==="Escape")$(".sidebar")?.classList.remove("open")});
