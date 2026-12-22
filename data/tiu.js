/* Generator TIU deterministik per paket: 35 soal unik tiap paket 1-10.
   Komposisi: verbal 9, logika 8, figural 6, numerik 12.
   Kunci dihitung dari rumus atau bank terverifikasi, opsi selalu 5 dan unik. */
(function(){
function rng(seed){let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function pick(r,a){return a[Math.floor(r()*a.length)]}
function shuffle(r,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function ri(r,min,max){return min+Math.floor(r()*(max-min+1))}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t}return a||1}
function rp(v){return 'Rp'+Math.round(v).toLocaleString('id-ID')}
function fracStr(n,d){const g=gcd(n,d);n/=g;d/=g;return d===1?String(n):n+'/'+d}
/* Opsi teks: jawaban benar + pengecoh unik, urutan diacak. */
function textOpts(r,ans,wrongs){
 const set=[ans];
 for(const w of shuffle(r,wrongs)){if(set.length>=5)break;if(!set.includes(w))set.push(w)}
 const arr=shuffle(r,set);
 return{options:arr,answer:arr.indexOf(ans)};
}
/* Opsi angka: pengecoh khas kesalahan umum, dilengkapi selisih aman bila kurang. */
function numOpts(r,ans,wrongs,fmt){
 fmt=fmt||(v=>String(v));
 const vals=[ans];
 for(const w of wrongs){
  if(vals.length>=5)break;
  if(typeof w!=='number'||!isFinite(w))continue;
  const v=Number.isInteger(ans)?Math.round(w):Math.round(w*100)/100;
  if(v>0&&!vals.includes(v))vals.push(v);
 }
 let step=Math.max(1,Math.round(Math.abs(ans)*0.1));
 let guard=0;
 while(vals.length<5&&guard++<60){
  for(const d of [step,-step,step*2,-step*2,1,-1,2,-2,5,-5,10,-10]){
   const v=ans+d;
   if(v>0&&!vals.includes(v)){vals.push(v);break}
  }
  step+=1;
 }
 const arr=shuffle(r,vals);
 return{options:arr.map(fmt),answer:arr.indexOf(ans)};
}
/* Opsi pecahan: keunikan dinilai dari nilai, bukan tulisan. */
function fracOpts(r,n,d,wrongs){
 const pairs=[[n,d]];
 for(const w of wrongs){
  if(pairs.length>=5)break;
  if(w[0]<=0||w[1]<=0)continue;
  if(!pairs.some(p=>p[0]*w[1]===w[0]*p[1]))pairs.push(w);
 }
 let k=1;
 while(pairs.length<5){
  const w=[n+k,d],[x,y]=w;
  if(!pairs.some(p=>p[0]*y===x*p[1]))pairs.push(w);
  k++;
 }
 const arr=shuffle(r,pairs);
 const ansIdx=arr.findIndex(p=>p[0]*d===n*p[1]);
 return{options:arr.map(p=>fracStr(p[0],p[1])),answer:ansIdx};
}

/* ================= VERBAL ================= */
/* [A, B, C, D, hubungan, pengecoh] */
const ANALOGY=[
 ['DOKTER','PASIEN','GURU','MURID','profesi dan pihak yang dilayani','SEKOLAH,BUKU,PELAJARAN,KEPALA SEKOLAH'],
 ['BUKU','MEMBACA','PENA','MENULIS','alat dan kegiatan utama penggunaannya','KERTAS,TINTA,MENGGAMBAR,MENGHAPUS'],
 ['API','PANAS','ES','DINGIN','benda dan sifat khasnya','CAIR,KERAS,PUTIH,LEMBUT'],
 ['KAPAL','LAUT','PESAWAT','UDARA','kendaraan dan medium geraknya','BANDARA,SAYAP,PILOT,LANDASAN'],
 ['MATA','MELIHAT','TELINGA','MENDENGAR','indra dan fungsinya','SUARA,KEPALA,MERABA,MENCIUM'],
 ['PETANI','SAWAH','NELAYAN','LAUT','profesi dan tempat bekerja','IKAN,PERAHU,JALA,PASAR'],
 ['HUTAN','POHON','GURUN','PASIR','wilayah dan unsur dominannya','OASIS,UNTA,ANGIN,MATAHARI'],
 ['KUNCI','PINTU','KATA SANDI','AKUN','alat pembuka dan yang dibuka','PENGGUNA,LAYAR,INTERNET,KEYBOARD'],
 ['BENIH','TANAMAN','TELUR','AYAM','awal dan hasil perkembangannya','SARANG,PARUH,BULU,INDUK'],
 ['RODA','MOBIL','SAYAP','PESAWAT','bagian dan keseluruhan','UDARA,PILOT,BANDARA,AWAN'],
 ['JAM','WAKTU','TERMOMETER','SUHU','alat ukur dan yang diukur','DERAJAT,UDARA,DEMAM,RAKSA'],
 ['SUNGAI','MUARA','JALAN','UJUNG','alur dan titik akhirnya','ASPAL,KENDARAAN,PEREMPATAN,TROTOAR'],
 ['GARAM','ASIN','GULA','MANIS','bahan dan rasa khasnya','PUTIH,BUTIRAN,TEH,SEMUT'],
 ['HAKIM','PENGADILAN','GURU','SEKOLAH','profesi dan tempat bertugas','MURID,BUKU,PELAJARAN,PAPAN TULIS'],
 ['AWAN','HUJAN','API','ASAP','penyebab dan hasil yang tampak','KAYU,UDARA,ANGIN,AIR'],
 ['PENULIS','NOVEL','PELUKIS','LUKISAN','pencipta dan karyanya','KANVAS,KUAS,WARNA,GALERI'],
 ['AYAH','ANAK','KAKEK','CUCU','hubungan keturunan dua generasi','NENEK,ORANG TUA,SAUDARA,PAMAN'],
 ['HARI','MINGGU','BULAN','TAHUN','satuan waktu kecil dan satuan yang memuatnya','TANGGAL,MUSIM,JAM,KALENDER'],
 ['SISIK','IKAN','BULU','BURUNG','penutup tubuh dan hewannya','SAYAP,PARUH,SARANG,TELUR'],
 ['KAPAS','KAIN','KAYU','KERTAS','bahan baku dan hasil olahannya','HUTAN,API,GERGAJI,DAUN'],
 ['GUNTING','MEMOTONG','SAPU','MENYAPU','alat dan kegunaannya','LANTAI,DEBU,RUMAH,KOTOR'],
 ['LEBAH','MADU','SAPI','SUSU','hewan dan hasil yang diambil manusia','RUMPUT,KANDANG,PETERNAK,TANDUK'],
 ['OTAK','BERPIKIR','JANTUNG','BERDENYUT','organ dan kerja khasnya','DARAH,DADA,SEHAT,CEPAT'],
 ['KAMERA','FOTO','MIKROFON','SUARA','alat dan yang ditangkapnya','PENYANYI,PANGGUNG,LAGU,TELINGA'],
 ['PETA','WILAYAH','DENAH','BANGUNAN','gambar penunjuk dan objek yang digambarkan','ARSITEK,SEMEN,BATA,ATAP'],
 ['BATERAI','ENERGI','TANGKI','BAHAN BAKAR','penyimpan dan isinya','MESIN,RODA,JALAN,KENDARAAN'],
 ['KAKI','BERJALAN','SAYAP','TERBANG','bagian tubuh dan gerak yang ditopangnya','BURUNG,UDARA,BULU,ANGIN'],
 ['LAPAR','MAKAN','HAUS','MINUM','kebutuhan dan tindakan pemenuhnya','AIR,GELAS,SEGAR,TENGGOROKAN'],
 ['PERPUSTAKAAN','BUKU','MUSEUM','KOLEKSI','tempat dan isi utamanya','PENGUNJUNG,GEDUNG,SEJARAH,PENJAGA'],
 ['NAKHODA','KAPAL','PILOT','PESAWAT','pengemudi dan kendaraannya','BANDARA,PENUMPANG,SAYAP,LANGIT'],
 ['AKAR','MENYERAP','DAUN','FOTOSINTESIS','bagian tumbuhan dan proses utamanya','HIJAU,POHON,CAHAYA,OKSIGEN'],
 ['GIGI','MENGUNYAH','LIDAH','MENGECAP','bagian mulut dan fungsinya','MULUT,RASA,MAKANAN,GARAM'],
 ['PERISAI','MELINDUNGI','PEDANG','MENYERANG','senjata dan kegunaan utamanya','PRAJURIT,PERANG,BESI,TAJAM'],
 ['KECIL','BESAR','PENDEK','PANJANG','pasangan lawan kata ukuran','LUAS,LEBAR,BERAT,JAUH'],
 ['GURU','MENGAJAR','DOKTER','MENGOBATI','profesi dan tugas utamanya','PASIEN,RUMAH SAKIT,OBAT,SEHAT'],
 ['SUNGAI','MENGALIR','ANGIN','BERTIUP','unsur alam dan gerak khasnya','UDARA,POHON,DEBU,SEJUK'],
 ['SEKOLAH','SISWA','RUMAH SAKIT','PASIEN','tempat layanan dan penggunanya','DOKTER,GURU,BUKU,OBAT'],
 ['MATAHARI','SIANG','BULAN','MALAM','benda langit dan waktu khas kemunculannya','BINTANG,LANGIT,CAHAYA,GELAP'],
 ['KAPAL','NAKHODA','PESAWAT','PILOT','kendaraan dan pengemudinya','PENUMPANG,BANDARA,LAUT,UDARA'],
 ['PENA','TINTA','LAMPU','LISTRIK','alat dan sumber daya yang mengisinya','CAHAYA,SAKLAR,KABEL,TERANG'],
 ['JEMBATAN','SUNGAI','TEROWONGAN','GUNUNG','bangunan penyeberang dan rintangan yang dilaluinya','JALAN,MOBIL,BATU,GELAP'],
 ['HURUF','KATA','KATA','KALIMAT','satuan bahasa kecil dan satuan yang dibentuknya','BUKU,PARAGRAF,MEMBACA,MENULIS'],
 ['BENANG','KAIN','BATA','TEMBOK','bahan penyusun dan hasil susunannya','RUMAH,SEMEN,PASIR,TUKANG'],
 ['SIANG','TERANG','MALAM','GELAP','waktu dan keadaan cahayanya','BINTANG,BULAN,TIDUR,SUNYI'],
 ['KAMBING','RUMPUT','HARIMAU','DAGING','hewan dan makanan utamanya','HUTAN,BERBURU,BUAS,TAJAM'],
 ['RAMBUT','KEPALA','DAUN','POHON','bagian dan pemiliknya','HIJAU,RANTING,BUAH,AKAR'],
 ['SENTER','CAHAYA','KIPAS','ANGIN','alat dan hasil yang dikeluarkannya','LISTRIK,BATERAI,SEJUK,PUTARAN']
];
/* [kata, sinonim, pengecoh] */
const SYN=[
 ['cermat','teliti',['ceroboh','ragu','lambat','cepat']],
 ['gigih','tekun',['malas','lemah','ragu','pasrah']],
 ['jernih','bening',['keruh','gelap','kotor','pekat']],
 ['ringkas','singkat',['panjang','lebar','rumit','lambat']],
 ['tangguh','kuat',['rapuh','lembut','ringan','kecil']],
 ['waspada','siaga',['lalai','tenang','acuh','berani']],
 ['hemat','irit',['boros','mewah','kaya','cukup']],
 ['lantang','nyaring',['pelan','lembut','sunyi','serak']],
 ['sabar','tabah',['gelisah','marah','tergesa','putus asa']],
 ['cendekia','pandai',['bodoh','malas','ragu','sombong']],
 ['abadi','kekal',['sementara','rapuh','baru','hilang']],
 ['fana','tidak kekal',['abadi','kuat','tetap','jelas']],
 ['giat','rajin',['malas','lambat','enggan','lelah']],
 ['pantas','layak',['aneh','salah','jauh','berat']],
 ['masyhur','terkenal',['asing','baru','kaya','hebat']],
 ['nisbi','relatif',['mutlak','pasti','tetap','jelas']],
 ['gamblang','jelas',['samar','rumit','panjang','aneh']],
 ['rancu','kacau',['teratur','jelas','campuran','ramai']],
 ['arif','bijaksana',['pandai','tua','tenang','tegas']],
 ['dermawan','pemurah',['kaya','ramah','hemat','sombong']],
 ['kikir','pelit',['hemat','miskin','serakah','sederhana']],
 ['congkak','sombong',['berani','kaya','tegas','bangga']],
 ['sahih','benar',['resmi','pasti','jelas','tetap']],
 ['fasih','lancar',['cepat','keras','jelas','pandai']],
 ['mahir','terampil',['cepat','berani','rajin','kuat']],
 ['lengah','lalai',['lelah','lambat','ragu','tenang']],
 ['bising','gaduh',['ramai','keras','kacau','jauh']],
 ['teguh','kukuh',['keras','besar','cepat','baru']],
 ['cakap','mampu',['berani','cepat','rajin','kuat']],
 ['lengang','sepi',['luas','kosong','gelap','tenang']],
 ['rapuh','getas',['lemah','tipis','ringan','lunak']],
 ['lentur','kenyal',['lembut','ringan','tipis','halus']],
 ['awam','umum',['ramai','baru','asing','besar']],
 ['niskala','abstrak',['jauh','tinggi','suci','kuno']]
];
/* [kata, antonim, pengecoh] */
const ANT=[
 ['hemat','boros',['irit','cukup','kaya','sederhana']],
 ['berani','pengecut',['kuat','cepat','tegas','yakin']],
 ['terang','gelap',['jelas','bersih','hangat','luas']],
 ['tinggi','rendah',['besar','panjang','jauh','lebar']],
 ['cepat','lambat',['tepat','gesit','ringan','singkat']],
 ['rajin','malas',['tekun','gigih','sabar','hemat']],
 ['jujur','curang',['tulus','adil','tegas','ramah']],
 ['luas','sempit',['lebar','panjang','besar','jauh']],
 ['panas','dingin',['hangat','kering','terik','lembap']],
 ['awal','akhir',['mula','dasar','pangkal','sumber']],
 ['naik','turun',['tambah','maju','tumbuh','berangkat']],
 ['penuh','kosong',['padat','sesak','berat','cukup']],
 ['mudah','sulit',['ringan','sederhana','jelas','cepat']],
 ['kuat','lemah',['tangguh','kokoh','sehat','besar']],
 ['datang','pergi',['tiba','hadir','masuk','kembali']],
 ['mahal','murah',['mewah','berharga','langka','bagus']],
 ['keras','lunak',['kuat','padat','kasar','berat']],
 ['kasar','halus',['keras','tebal','besar','tajam']],
 ['dalam','dangkal',['jauh','luas','gelap','penuh']],
 ['tajam','tumpul',['runcing','tipis','keras','mengkilap']],
 ['basah','kering',['lembap','licin','dingin','kotor']],
 ['hidup','mati',['sehat','bergerak','tumbuh','bernapas']],
 ['untung','rugi',['kaya','berhasil','senang','cukup']],
 ['menang','kalah',['unggul','berhasil','kuat','cepat']],
 ['membuka','menutup',['mengunci','menarik','mendorong','menggeser']],
 ['masuk','keluar',['tiba','hadir','naik','kembali']],
 ['jauh','dekat',['luas','panjang','lama','asing']],
 ['banyak','sedikit',['penuh','cukup','berlimpah','padat']],
 ['selalu','tidak pernah',['sering','kadang-kadang','besok','sekarang']],
 ['baru','usang',['muda','segar','bersih','modern']],
 ['gembira','sedih',['senang','ramai','tertawa','ceria']],
 ['dermawan','kikir',['kaya','ramah','hemat','sederhana']],
 ['sopan','kasar',['ramah','tenang','baik','rapi']],
 ['longgar','ketat',['luas','lebar','bebas','nyaman']]
];
function verbal(r,kind,idx){
 if(kind==='analogi'){
  const a=ANALOGY[idx%ANALOGY.length];
  const o=textOpts(r,a[3],a[5].split(','));
  const q=pick(r,[
   a[0]+' : '+a[1]+' = '+a[2]+' : …',
   'Pasangan '+a[0]+' : '+a[1]+' memiliki hubungan yang sama dengan pasangan '+a[2]+' : …',
   a[0]+' berhubungan dengan '+a[1]+' sebagaimana '+a[2]+' berhubungan dengan …',
   'Lengkapilah analogi berikut. '+a[0]+' berbanding '+a[1]+' seperti '+a[2]+' berbanding …'
  ]);
  const strategi=pick(r,[
   'Samakan jenis hubungannya, jangan hanya memilih kata yang berkaitan topik. ',
   'Uji hubungan pasangan pertama pada tiap opsi sebelum memilih. ',
   'Kata pengecoh sering masih satu topik, tetapi jenis hubungannya berbeda. '
  ]);
  return{topic:'Verbal · Analogi',q,options:o.options,answer:o.answer,
   explain:strategi+'Hubungan pasangan pertama adalah '+a[4]+', sehingga pasangan kedua menghasilkan <b>'+a[3]+'</b>.'};
 }
 const bank=kind==='sinonim'?SYN:ANT;
 const a=bank[idx%bank.length];
 const o=textOpts(r,a[1],a[2]);
 const sin=kind==='sinonim';
 const q=pick(r,sin?[
   'Sinonim kata “'+a[0]+'” adalah …',
   'Kata yang bermakna sama dengan “'+a[0]+'” adalah …',
   'Pilih padanan makna paling tepat untuk kata “'+a[0]+'”.',
   'Dalam naskah dinas, kata “'+a[0]+'” dapat diganti tanpa mengubah makna oleh kata …'
  ]:[
   'Antonim kata “'+a[0]+'” adalah …',
   'Kata yang berlawanan makna dengan “'+a[0]+'” adalah …',
   'Pilih lawan kata paling tepat untuk kata “'+a[0]+'”.',
   'Makna yang paling bertolak belakang dengan kata “'+a[0]+'” adalah …'
  ]);
 const strategi=pick(r,sin?[
   'Uji tiap opsi dalam kalimat sederhana; padanan yang tepat tidak mengubah isi kalimat. ',
   'Jebakan umum adalah memilih kata yang berdekatan konteks, bukan yang sama makna. ',
   'Cari makna inti kata soal, lalu cocokkan dengan opsi yang paling setara. '
  ]:[
   'Jebakan umum adalah memilih sinonim atau kata sekelompok, padahal yang diminta lawan makna. ',
   'Tentukan dulu arah makna kata soal, lalu cari opsi yang berlawanan arah. ',
   'Uji pasangan kata dalam kalimat; lawan kata yang tepat membalik makna, bukan sekadar berbeda topik. '
  ]);
 return{topic:'Verbal · '+(sin?'Sinonim':'Antonim'),q,options:o.options,answer:o.answer,
  explain:strategi+'Kata “'+a[0]+'” '+(sin?'bermakna sama dengan':'berlawanan makna dengan')+' <b>'+a[1]+'</b>.'};
}

/* ================= LOGIKA: SILOGISME ================= */
/* Kategori bersarang: semua A adalah B, semua B adalah C. */
const CATS=[
 ['kucing','mamalia','hewan'],['mawar','bunga','tanaman'],
 ['sepeda motor','kendaraan bermotor','kendaraan'],['dokter','tenaga medis','pekerja layanan kesehatan'],
 ['guru','pendidik','pekerja sektor pendidikan'],['novel','karya fiksi','karya sastra'],
 ['segitiga','bangun datar','bangun geometri'],['emas','logam mulia','logam'],
 ['padi','tanaman pangan','tanaman budidaya'],['hakim','aparat penegak hukum','pejabat negara'],
 ['apel','buah','hasil pertanian'],['kupu-kupu','serangga','hewan'],['piano','alat musik','alat kesenian'],
 ['sungai','perairan darat','perairan'],['mahasiswa','peserta didik perguruan tinggi','peserta didik'],['jeruk','buah-buahan','hasil kebun'],
 ['kota metropolitan','kota besar','kawasan perkotaan'],['air','zat cair','zat']
];
/* [nama, kelompok A, kelompok B]: semua A adalah B, nama termasuk A. */
const ENT=[
 ['Milo','kucing','mamalia'],['Sinta','dokter','tenaga medis'],['Budi','guru','pendidik'],
 ['Rina','hakim','aparat penegak hukum'],['Dewi','perawat','tenaga medis'],
 ['Andi','petani','pekerja sektor pangan'],['Tono','nelayan','pekerja sektor kelautan'],
 ['Sari','arsitek','pekerja jasa konstruksi'],['Joko','sopir bus','pengemudi angkutan umum'],
 ['Lala','penulis novel','pengarang karya fiksi'],['Rudi','pilot','pengemudi pesawat'],
 ['Maya','apoteker','tenaga kefarmasian'],['Bambang','masinis','pengemudi kereta api'],
 ['Nina','pustakawan','pengelola perpustakaan'],['Dedi','montir','teknisi kendaraan'],
 ['Wati','bidan','tenaga kesehatan ibu dan anak']
];
/* [A, B, contoh B]: tidak ada A yang B, contoh adalah B. */
const DISJOINT=[
 ['ikan','mamalia','paus'],['burung','mamalia','kelelawar'],['tumbuhan','hewan','kucing'],
 ['logam','kayu','jati'],['kendaraan darat','kapal','feri'],['buku','alat musik','gitar'],
 ['sayuran','buah-buahan','mangga'],['pegawai negeri','wiraswasta','pedagang pasar'],
 ['alat musik tiup','alat musik petik','gitar'],['kendaraan roda dua','kendaraan roda empat','mobil'],
 ['hewan berkaki empat','burung','merpati'],['tanaman air','tanaman gurun','kaktus']
];
/* [A, B, C]: sebagian A adalah B, semua B adalah C. */
const PART=[
 ['guru','atlet','disiplin'],['pegawai','penulis','rajin membaca'],['mahasiswa','anggota organisasi','aktif berorganisasi'],
 ['petani','anggota koperasi','memiliki kartu anggota'],['seniman','pengajar','berbagi ilmu'],
 ['pedagang','pengguna aplikasi kasir','mencatat transaksi digital'],['siswa','anggota tim olimpiade','berlatih soal rutin'],
 ['warga','relawan','siap membantu saat bencana'],['dokter','peneliti','melakukan riset'],
 ['siswa','atlet','berlatih fisik rutin'],['pengusaha','anggota asosiasi','mengikuti forum bisnis'],
 ['peternak','anggota kelompok tani','mengikuti penyuluhan']
];
/* [P, Q, bukan P, bukan Q] untuk implikasi. */
const IMPL=[
 ['hujan deras turun','jalanan basah','hujan deras tidak turun','jalanan tidak basah'],
 ['lampu merah menyala','kendaraan berhenti','lampu merah tidak menyala','kendaraan tidak berhenti'],
 ['peserta lulus seleksi administrasi','peserta menerima kartu ujian','peserta tidak lulus seleksi administrasi','peserta tidak menerima kartu ujian'],
 ['baterai habis','ponsel mati','baterai tidak habis','ponsel tidak mati'],
 ['tiket terjual habis','loket ditutup','tiket tidak terjual habis','loket tidak ditutup'],
 ['suhu air mencapai 100 derajat celsius','air mendidih','suhu air tidak mencapai 100 derajat celsius','air tidak mendidih'],
 ['gerbang dibuka','kendaraan dapat masuk','gerbang tidak dibuka','kendaraan tidak dapat masuk'],
 ['peserta membawa kartu identitas','peserta boleh masuk ruangan','peserta tidak membawa kartu identitas','peserta tidak boleh masuk ruangan'],
 ['mesin dinyalakan','mesin berputar','mesin tidak dinyalakan','mesin tidak berputar'],
 ['undangan disebar','tamu mengetahui jadwal acara','undangan tidak disebar','tamu tidak mengetahui jadwal acara']
];
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function syllogism(r,type,idx){
 let q,ans,wrongs,ex;
 if(type===0){
  const c=CATS[idx%CATS.length];
  q='Semua '+c[0]+' adalah '+c[1]+'. Semua '+c[1]+' adalah '+c[2]+'. Kesimpulan yang pasti benar …';
  ans='Semua '+c[0]+' adalah '+c[2];
  wrongs=['Semua '+c[2]+' adalah '+c[0],'Sebagian '+c[0]+' bukan '+c[2],'Semua '+c[1]+' adalah '+c[0],'Tidak dapat disimpulkan'];
  ex='Jebakan umum adalah membalik arah kelompok; semua '+c[2]+' belum tentu '+c[0]+'. Rantai kelompoknya berurutan: '+c[0]+' di dalam '+c[1]+', lalu '+c[1]+' di dalam '+c[2]+', jadi seluruh '+c[0]+' pasti berada di dalam '+c[2]+'.';
 }else if(type===1){
  const e=ENT[idx%ENT.length];
  q='Semua '+e[1]+' adalah '+e[2]+'. '+e[0]+' adalah '+e[1]+'. Kesimpulan yang pasti benar …';
  ans=e[0]+' adalah '+e[2];
  wrongs=['Semua '+e[2]+' adalah '+e[1],e[0]+' mungkin bukan '+e[2],'Sebagian '+e[1]+' bukan '+e[2],'Tidak dapat disimpulkan'];
  ex='Arah kelompoknya satu arah; seluruh '+e[2]+' belum tentu '+e[1]+'. '+e[0]+' masuk kelompok '+e[1]+', sedangkan seluruh '+e[1]+' masuk kelompok '+e[2]+', jadi '+e[0]+' pasti termasuk '+e[2]+'.';
 }else if(type===2){
  const d=DISJOINT[idx%DISJOINT.length];
  q='Tidak ada '+d[0]+' yang termasuk '+d[1]+'. '+cap(d[2])+' termasuk '+d[1]+'. Kesimpulan yang pasti benar …';
  ans=cap(d[2])+' bukan '+d[0];
  wrongs=[cap(d[2])+' adalah '+d[0],'Sebagian '+d[1]+' adalah '+d[0],'Semua '+d[0]+' adalah '+d[1],'Tidak dapat disimpulkan'];
  ex='Kata tidak ada berarti kedua kelompok tidak beririsan sama sekali. Karena '+d[2]+' berada di kelompok '+d[1]+', '+d[2]+' tidak mungkin berada di kelompok '+d[0]+'.';
 }else if(type===3){
  const p=PART[idx%PART.length];
  q='Sebagian '+p[0]+' adalah '+p[1]+'. Semua '+p[1]+' '+p[2]+'. Kesimpulan yang pasti benar …';
  ans='Sebagian '+p[0]+' '+p[2];
  wrongs=['Semua '+p[0]+' '+p[2],'Semua '+p[0]+' adalah '+p[1],'Tidak ada '+p[0]+' yang '+p[2],'Tidak dapat disimpulkan'];
  ex='Gambar irisan kelompok membantu: hanya bagian yang beririsan yang ikut aturan. Bagian '+p[0]+' yang menjadi '+p[1]+' ikut aturan semua '+p[1]+', yaitu '+p[2]+'; kata sebagian tidak boleh berubah menjadi semua.';
 }else{
  const m=IMPL[idx%IMPL.length];
  if(idx%2===0){
   q='Jika '+m[0]+', maka '+m[1]+'. Diketahui '+m[3]+'. Kesimpulan yang pasti benar …';
   ans=cap(m[2]);
   wrongs=[cap(m[0]),cap(m[1]),'Jika '+m[1]+', maka '+m[0],'Tidak dapat disimpulkan'];
   ex='Perhatikan negasinya: yang diketahui adalah ketiadaan akibat, bukan ketiadaan sebab. Pakai kontraposisi: ketiadaan akibat ('+m[3]+') meniadakan sebabnya.';
  }else{
   q='Jika '+m[0]+', maka '+m[1]+'. Diketahui '+m[0]+'. Kesimpulan yang pasti benar …';
   ans=cap(m[1]);
   wrongs=[cap(m[2]),cap(m[3]),'Jika '+m[1]+', maka '+m[0],'Tidak dapat disimpulkan'];
   ex='Jebakan umum adalah membalik implikasi menjadi jika akibat maka sebab. Sebabnya terjadi ('+m[0]+'), jadi akibat yang dijanjikan premis pasti terjadi.';
  }
 }
 q=q.replace('Kesimpulan yang pasti benar …',pick(r,[
  'Kesimpulan yang pasti benar adalah …',
  'Kesimpulan yang dapat ditarik secara pasti adalah …',
  'Pernyataan yang pasti mengikuti premis tersebut adalah …',
  'Berdasarkan premis tersebut, kesimpulan yang sah adalah …'
 ]));
 ex+=pick(r,[' Jadi kesimpulan yang sah adalah <b>',' Dengan demikian, kesimpulan pastinya <b>',' Maka pernyataan yang pasti benar adalah <b>'])+ans+'</b>.';
 const o=textOpts(r,ans,wrongs);
 return{topic:'Logika · Silogisme',q,options:o.options,answer:o.answer,explain:ex};
}

/* ================= LOGIKA: ANALITIS URUTAN DAN POSISI ================= */
const NAMES=['Andi','Budi','Citra','Dewi','Eko','Fitri','Gilang','Hana','Irfan','Joko','Kiki','Lala'];
function analytic(r,type,idx){
 const nm=shuffle(r,NAMES);
 let q,ans,wrongs,ex;
 if(type===0){
  /* Barisan lima orang, posisi tengah dan tetangga diketahui. */
  const [a,b,c,d,e]=nm; /* urutan akhir: e b a c d atau cerminannya */
  const mirror=r()<0.5;
  const order=mirror?[d,c,a,b,e]:[e,b,a,c,d];
  const clues=[
   a+' berdiri tepat di tengah '+pick(r,['barisan apel pagi berisi lima pegawai','antrean loket layanan berisi lima orang','barisan lima peserta pelatihan','barisan lima petugas piket']),
   b+' berdiri tepat di '+(mirror?'kanan':'kiri')+' '+a,
   c+' berdiri tepat di '+(mirror?'kiri':'kanan')+' '+a,
   d+' berdiri paling '+(mirror?'kiri':'kanan')
  ];
  q=shuffle(r,clues).join('. ')+pick(r,[
   '. Orang yang berdiri paling '+(mirror?'kanan':'kiri')+' adalah …',
   '. Posisi paling '+(mirror?'kanan':'kiri')+' ditempati oleh …',
   '. Nama pada ujung paling '+(mirror?'kanan':'kiri')+' barisan adalah …'
  ]);
  ans=e;wrongs=[a,b,c,d];
  ex='Buat sketsa lima posisi lalu isi dari tengah, jangan menebak ujung lebih dulu. Urutan lengkapnya '+order.join(', ')+', sehingga ujung yang ditanyakan ditempati <b>'+e+'</b>.';
 }else if(type===1){
  /* Rantai perbandingan nilai, petunjuk diacak. */
  const p=nm.slice(0,5); /* p0 tertinggi ... p4 terendah */
  const pairs=[[0,1],[1,2],[2,3],[3,4]];
  const lbl=pick(r,['nilai','skor asesmen','nilai ujian dinas','skor pelatihan']);
  const clues=shuffle(r,pairs).map(([x,y])=>lbl+' '+p[x]+' lebih tinggi daripada '+lbl+' '+p[y]);
  const ask=ri(r,1,5);
  const ord=['tertinggi','kedua tertinggi','ketiga tertinggi','keempat tertinggi','terendah'];
  q=pick(r,['','Hasil penilaian lima pegawai menunjukkan hal berikut. ','Berdasarkan rekap penilaian, '])+clues.join('. ')+pick(r,[
   '. Pemilik '+lbl+' '+ord[ask-1]+' adalah …',
   '. '+cap(lbl)+' '+ord[ask-1]+' diperoleh …',
   '. Urutan '+ord[ask-1]+' ditempati …'
  ]);
  ans=p[ask-1];wrongs=p.filter(x=>x!==ans);
  ex='Susun rantai perbandingan utuh dari yang tertinggi; berhenti pada satu petunjuk mudah mengecoh. Rantainya '+p.join(' > ')+', jadi urutan ke-'+ask+' dari atas adalah <b>'+ans+'</b>.';
 }else if(type===2){
  /* Empat orang mengelilingi meja, berhadapan. */
  const [a,b,c,d]=nm;
  const duduk=a+' duduk berhadapan dengan '+b+'. '+c+' duduk di sebelah kiri '+a+'. ';
  q=pick(r,['Empat pegawai mengelilingi meja rapat. ','Dalam rapat kecil, ','Empat peserta diskusi duduk melingkar. '])+duduk+pick(r,['Orang yang duduk berhadapan dengan ','Lawan duduk ','Posisi berhadapan dengan '])+c+' adalah …';
  ans=d;wrongs=[a,b,c,'Tidak dapat ditentukan'];
  ex='Pasangkan kursi yang berhadapan terlebih dahulu, jangan terpaku pada kiri dan kanan. Pasangan pertama '+a+' dan '+b+', tersisa '+c+' dan '+d+' yang saling berhadapan, jadi lawan duduk '+c+' adalah <b>'+d+'</b>.';
 }else if(type===3){
  /* Antrean: posisi awal dan jumlah orang di antara. */
  const [a,b]=nm;
  const posA=ri(r,2,6),between=ri(r,2,6);
  const posB=posA+between+1;
  const antre=pick(r,['antrean loket layanan','antrean pengambilan berkas','antrean pendaftaran peserta','antrean kasir']);
  q=pick(r,[
   a+' berada pada urutan ke-'+posA+' dalam '+antre+'. '+b+' berada di belakang '+a+' dengan '+between+' orang di antara mereka. Urutan '+b+' adalah …',
   'Dalam '+antre+', '+a+' menempati urutan ke-'+posA+'. Di belakang '+a+' ada '+between+' orang, lalu '+b+'. '+b+' berada pada urutan …',
   a+' mengantre pada posisi ke-'+posA+'. '+b+' mengantre di belakangnya dan terpisah oleh '+between+' orang. Posisi '+b+' dalam '+antre+' adalah …'
  ]);
  ans='Urutan ke-'+posB;
  wrongs=['Urutan ke-'+(posB-1),'Urutan ke-'+(posB+1),'Urutan ke-'+(posB+2),'Urutan ke-'+(posB-2)];
  ex='Jebakan umum adalah lupa menambah satu langkah menuju orang tujuan. Dari '+a+' lewati '+between+' orang di antara, lalu satu langkah lagi sampai '+b+': '+posA+' + '+between+' + 1 = <b>'+posB+'</b>.';
 }else if(type===4){
  /* Tumpukan kotak berwarna. */
  const cols=shuffle(r,['merah','biru','hijau','kuning','ungu','hitam']).slice(0,4);
  /* cols[0] paling atas ... cols[3] paling bawah */
  const clues=shuffle(r,[[0,1],[1,2],[2,3]]).map(([x,y])=>'kotak '+cols[x]+' tepat di atas kotak '+cols[y]);
  const askTop=r()<0.5;
  q=pick(r,['Di ruang arsip, empat kotak ditumpuk. ','Empat boks berkas disusun bertumpuk. ','']) + cap(clues.join('. '))+pick(r,[
   '. Kotak yang berada paling '+(askTop?'atas':'bawah')+' adalah kotak …',
   '. Warna kotak pada posisi paling '+(askTop?'atas':'bawah')+' adalah …'
  ]);
  ans=askTop?cols[0]:cols[3];
  wrongs=cols.filter(x=>x!==ans).concat(['Tidak dapat ditentukan']);
  ex='Susun rantai atas ke bawah secara berurutan sebelum menjawab. Tumpukannya dari atas: '+cols.join(', ')+', jadi paling '+(askTop?'atas':'bawah')+' adalah kotak <b>'+ans+'</b>.';
 }else if(type===5){
  /* Jadwal hari: kegiatan berurutan pada hari berurutan. */
  const acts=shuffle(r,['rapat','pelatihan','kunjungan lapangan','presentasi','evaluasi','seminar']).slice(0,4);
  const days=['Senin','Selasa','Rabu','Kamis','Jumat'];
  const start=ri(r,0,1);
  const clues=shuffle(r,[[0,1],[1,2],[2,3]]).map(([x,y])=>acts[x]+' dilaksanakan sehari sebelum '+acts[y]);
  const ask=ri(r,0,3);
  q=pick(r,['Jadwal kegiatan satu unit kerja disusun sebagai berikut. ','Agenda kantor pekan ini diatur berurutan. ',''])+cap(acts[0])+' dilaksanakan pada hari '+days[start]+'. '+cap(clues.join('. '))+pick(r,[
   '. Kegiatan '+acts[ask]+' dilaksanakan pada hari …',
   '. '+cap(acts[ask])+' jatuh pada hari …',
   '. Hari pelaksanaan '+acts[ask]+' adalah …'
  ]);
  ans=days[start+ask];
  wrongs=days.filter(d=>d!==ans);
  ex='Tandai hari kegiatan pertama sebagai patokan, lalu maju satu hari untuk tiap kegiatan berikutnya. Urutannya '+acts.map((a,i)=>a+' ('+days[start+i]+')').join(', ')+', jadi '+acts[ask]+' jatuh pada hari <b>'+ans+'</b>.';
 }else{
  /* Tinggi badan: dua rantai pendek digabung lewat satu orang penghubung. */
  const p=nm.slice(0,5); /* p0 tertinggi ... p4 terendah */
  const clues=shuffle(r,[
   p[0]+' lebih tinggi daripada '+p[2],
   p[2]+' lebih tinggi daripada '+p[4],
   p[1]+' lebih tinggi daripada '+p[3],
   p[0]+' paling tinggi di antara kelimanya',
   p[4]+' paling pendek di antara kelimanya',
   p[1]+' lebih pendek daripada '+p[0]+' tetapi lebih tinggi daripada '+p[2]
  ]);
  q=pick(r,['Lima peserta seleksi diukur tinggi badannya. ','Berdasarkan hasil pengukuran lima pegawai, ',''])+clues.join('. ')+pick(r,[
   '. Orang dengan tinggi badan urutan ketiga dari yang tertinggi adalah …',
   '. Peserta tertinggi ketiga adalah …',
   '. Posisi ketiga dari yang paling tinggi ditempati …'
  ]);
  ans=p[2];wrongs=[p[0],p[1],p[3],p[4]];
  ex='Cari nama penghubung yang mengikat dua rantai petunjuk, lalu gabungkan menjadi rantai utuh: '+p.join(' > ')+'. Urutan ketiga adalah <b>'+ans+'</b>.';
 }
 const o=textOpts(r,ans,wrongs);
 return{topic:'Logika · Analitis',q,options:o.options,answer:o.answer,explain:ex};
}

/* ================= FIGURAL: POLA SIMBOL TEKS ================= */
const SHAPES=['▲','●','■','◆','★','✚','♥','⬟'];
function figural(r,type){
 let q,ans,wrongs,ex;
 if(type===0){
  const pat=shuffle(r,SHAPES).slice(0,3);
  const seq=Array.from({length:7},(_,i)=>pat[i%3]);
  ans=pat[7%3];
  q=pick(r,['Pola simbol: ','Perhatikan urutan simbol berikut: ','Susunan simbol berulang: '])+seq.join(' ')+' … '+pick(r,['Simbol berikutnya adalah …','Simbol yang melanjutkan pola adalah …','Kelanjutan urutan tersebut adalah …']);
  wrongs=SHAPES.filter(s=>s!==ans);
  ex='Tandai panjang periode pengulangan sebelum melihat simbol terakhir. Pola berulang tiap tiga simbol: '+pat.join(' ')+', sehingga setelah '+seq[6]+' urutan berlanjut ke <b>'+ans+'</b>.';
 }else if(type===1){
  const arrows=['↑','→','↓','←'];
  const start=ri(r,0,3),step=r()<0.5?1:3; /* +1 searah jarum jam, +3 berlawanan */
  const len=pick(r,[4,5,6]);
  const seq=Array.from({length:len},(_,i)=>arrows[(start+step*i)%4]);
  ans=arrows[(start+step*len)%4];
  q=pick(r,['Pola arah panah: ','Perhatikan putaran panah berikut: ','Urutan arah jarum penunjuk: '])+seq.join(' ')+' … '+pick(r,['Panah berikutnya adalah …','Arah selanjutnya adalah …','Kelanjutan putaran tersebut adalah …']);
  wrongs=arrows.filter(a=>a!==ans).concat(['↗']);
  ex='Tentukan arah putaran dari dua panah pertama, karena besar putarannya tetap. Panah berputar 90 derajat '+(step===1?'searah':'berlawanan arah')+' jarum jam pada tiap langkah, jadi putaran berikutnya dari '+seq[len-1]+' menghasilkan <b>'+ans+'</b>.';
 }else if(type===2){
  const sym=pick(r,['●','▲','■','★','◆','♥']);
  const step=pick(r,[1,1,2,2,3]);
  const start=step===3?pick(r,[1,2]):pick(r,[1,2,3,4]);
  const counts=Array.from({length:5},(_,i)=>start+step*i);
  const next=start+step*5;
  q=pick(r,['Pola jumlah simbol: ','Perhatikan kelompok simbol berikut: ','Urutan kelompok tanda: '])+counts.map(c=>sym.repeat(c)).join(' , ')+' , … '+pick(r,['Kelompok berikutnya adalah …','Kelompok yang melanjutkan pola adalah …']);
  ans=sym.repeat(next);
  wrongs=[next-1,next+1,next+2,next+3].map(c=>sym.repeat(c));
  ex='Hitung jumlah simbol tiap kelompok, jangan hanya menebak bentuknya. Jumlahnya bertambah '+step+' tiap kelompok: '+counts.join(', ')+', jadi kelompok berikutnya berisi '+counts[4]+' + '+step+' = '+next+' simbol, yaitu <b>'+ans+'</b>.';
 }else if(type===3){
  const syms=shuffle(r,SHAPES).slice(0,3);
  const seq=[syms[0],syms[0].repeat(2),syms[1],syms[1].repeat(2),syms[2]];
  ans=syms[2].repeat(2);
  q=pick(r,['Pola simbol: ','Perhatikan pasangan simbol berikut: ','Urutan kelompok simbol: '])+seq.join(' , ')+' , … '+pick(r,['Kelompok berikutnya adalah …','Kelompok selanjutnya adalah …']);
  wrongs=[syms[2],syms[2].repeat(3),syms[0].repeat(2),syms[1].repeat(2)];
  ex='Kelompokkan pola menurut bentuk, lalu perhatikan jumlah pada tiap bentuk. Tiap bentuk tampil sebagai pasangan satu lalu dua sebelum berganti; bentuk '+syms[2]+' baru tampil satu, jadi berikutnya <b>'+ans+'</b>.';
 }else if(type===4){
  const cyc=['○','◐','●','◐'];
  const phase=ri(r,0,3),dir=r()<0.5?1:3;
  const len=pick(r,[5,6,7]);
  const seq=Array.from({length:len},(_,i)=>cyc[(phase+dir*i)%4]);
  ans=cyc[(phase+dir*len)%4];
  q=pick(r,['Pola arsiran lingkaran: ','Perhatikan perubahan arsiran berikut: ','Urutan lingkaran berarsir: '])+seq.join(' ')+' … '+pick(r,['Simbol berikutnya adalah …','Arsiran selanjutnya adalah …']);
  wrongs=['○','◐','●','◑','□'].filter(x=>x!==ans);
  ex='Ikuti perubahan arsiran selangkah demi selangkah, karena polanya berayun dan tidak selalu maju. Arsiran bergerak antara kosong, separuh, dan penuh: '+seq.join(', ')+', jadi langkah berikutnya <b>'+ans+'</b>.';
 }else if(type===5){
  const glyphs={3:'△',4:'□',5:'⬠',6:'⬡'};
  const stepS=r()<0.6?1:-1;
  const first=stepS===1?pick(r,[3,4,5,6]):pick(r,[6,7,8,9]);
  const shown=[first,first+stepS,first+2*stepS].map(k=>glyphs[k]||'bangun bersisi '+k);
  const nextSide=first+3*stepS;
  q=pick(r,['Pola bangun: ','Perhatikan urutan bangun berikut: ','Susunan bangun datar: '])+shown.join(' ')+' … '+pick(r,['Bangun berikutnya adalah …','Bangun yang melanjutkan pola adalah …']);
  ans='Bangun bersisi '+nextSide;
  wrongs=[nextSide-2,nextSide-1,nextSide+1,nextSide+2].filter(k=>k>=3).map(k=>'Bangun bersisi '+k);
  ex='Strategi tercepat adalah menghitung sisi, bukan menghafal nama bangun. Jumlah sisinya '+first+', '+(first+stepS)+', '+(first+2*stepS)+' dan '+(stepS===1?'naik':'turun')+' satu tiap langkah, jadi berikutnya bangun bersisi <b>'+nextSide+'</b>.';
 }else if(type===6){
  const [a,b]=shuffle(r,SHAPES).slice(0,2);
  q=pick(r,[
   'Susunan dua baris: baris pertama '+a+' '+b+', baris kedua '+b+' … Simbol yang melengkapi baris kedua adalah …',
   'Pola ubin dua baris tersusun sebagai berikut. Baris pertama '+a+' '+b+', baris kedua '+b+' … Pelengkap baris kedua adalah …',
   'Perhatikan susunan berikut: baris pertama '+a+' '+b+'; baris kedua '+b+' … Simbol terakhir yang hilang adalah …'
  ]);
  ans=a;
  wrongs=SHAPES.filter(s=>s!==a);
  ex='Periksa baris dan kolom sekaligus, jangan hanya membaca sebaris. Tiap baris dan kolom memuat '+a+' dan '+b+' tepat satu kali; baris kedua sudah berisi '+b+', jadi pelengkapnya <b>'+a+'</b>.';
 }else{
  const sym=pick(r,['●','▲','■','★']);
  const base=pick(r,[1,2,3]);
  const sep=pick(r,['○','□','◇','☆']);
  const seq=[sym.repeat(base),sep,sym.repeat(base+1),sep,sym.repeat(base+2),sep];
  ans=sym.repeat(base+3);
  q=pick(r,['Pola simbol: ','Perhatikan selang-seling kelompok berikut: ','Urutan kelompok tanda: '])+seq.join(' , ')+' , … '+pick(r,['Kelompok berikutnya adalah …','Kelompok selanjutnya adalah …']);
  wrongs=[sep,sym.repeat(base+2),sym.repeat(base+4),sym.repeat(base+1)];
  ex='Pisahkan posisi ganjil dan genap agar dua pola tidak tercampur. Posisi genap selalu '+sep+', posisi ganjil berisi '+sym+' yang jumlahnya naik: '+base+', '+(base+1)+', '+(base+2)+'; posisi berikutnya ganjil, jadi isinya <b>'+ans+'</b>.';
 }
 const o=textOpts(r,ans,wrongs);
 return{topic:'Figural · Pola Simbol',q,options:o.options,answer:o.answer,explain:ex};
}

/* ================= NUMERIK ================= */
function numeric(r,type){
 const n=(min,max)=>ri(r,min,max);
 let q,ex,o;
 if(type===0){
  /* Pecahan bertingkat: sisa setelah dipakai dua tahap, skenario berskala agar bulat. */
  const sc=pick(r,[
   [240,[1,3],[1,4]],[300,[2,5],[1,3]],[360,[1,4],[2,5]],[480,[3,8],[1,5]],
   [600,[1,6],[3,5]],[180,[1,3],[1,2]],[420,[2,7],[1,3]],[540,[1,6],[2,5]]
  ]);
  const total=sc[0]*pick(r,[1,1,2,3]),f1=sc[1],f2=sc[2];
  const used1=total*f1[0]/f1[1];
  const rest1=total-used1;
  const used2=rest1*f2[0]/f2[1];
  const ans=rest1-used2;
  q=pick(r,[
   'Sebuah tangki berisi '+total+' liter air. Sebanyak '+f1[0]+'/'+f1[1]+' bagian dipakai pagi hari, lalu '+f2[0]+'/'+f2[1]+' dari sisa dipakai sore hari. Sisa air sekarang …',
   'Tandon air kantor menampung '+total+' liter. Pagi hari dipakai '+f1[0]+'/'+f1[1]+' bagian, kemudian '+f2[0]+'/'+f2[1]+' dari sisanya dipakai sore hari. Berapa liter air yang masih tersisa?',
   'Persediaan air bersih sebanyak '+total+' liter digunakan bertahap. Tahap pertama menghabiskan '+f1[0]+'/'+f1[1]+' bagian, tahap kedua menghabiskan '+f2[0]+'/'+f2[1]+' dari sisa tahap pertama. Sisa persediaan adalah …'
  ]);
  ex='Kunci soal bertahap: pecahan kedua dihitung dari sisa, bukan dari jumlah awal. Tahap pertama dipakai '+f1[0]+'/'+f1[1]+' × '+total+' = '+used1+' liter, sisa '+rest1+' liter. Tahap kedua dipakai '+f2[0]+'/'+f2[1]+' × '+rest1+' = '+used2+' liter, jadi sisa akhir '+rest1+' − '+used2+' = <b>'+ans+' liter</b>.';
  o=numOpts(r,ans,[rest1,used2,total-used1-used2,ans+used1],v=>v+' liter');
 }else if(type===1){
  /* Peluang kelereng. */
  const red=n(2,8),blue=n(2,8),green=n(1,6);
  const tot=red+blue+green;
  const cols=shuffle(r,['merah','biru','hijau','kuning','putih','hitam']).slice(0,3);
  const benda=pick(r,['kelereng','bola undian','manik-manik','kupon berwarna']);
  q=pick(r,[
   'Kantong berisi '+red+' '+benda+' '+cols[0]+', '+blue+' '+benda+' '+cols[1]+', dan '+green+' '+benda+' '+cols[2]+'. Satu '+benda+' diambil acak. Peluang terambil '+benda+' '+cols[1]+' adalah …',
   'Dalam satu kotak terdapat '+red+' '+benda+' '+cols[0]+', '+blue+' '+benda+' '+cols[1]+', serta '+green+' '+benda+' '+cols[2]+'. Apabila diambil satu secara acak, peluang memperoleh warna '+cols[1]+' adalah …',
   'Sebuah wadah memuat '+benda+' '+cols[0]+' sebanyak '+red+', '+cols[1]+' sebanyak '+blue+', dan '+cols[2]+' sebanyak '+green+'. Peluang pengambilan acak menghasilkan warna '+cols[1]+' adalah …'
  ]);
  ex='Penyebut peluang adalah seluruh isi wadah, bukan hanya warna yang ditanyakan. Totalnya '+red+' + '+blue+' + '+green+' = '+tot+', jadi peluang warna '+cols[1]+' = '+blue+'/'+tot+' = <b>'+fracStr(blue,tot)+'</b>.';
  o=fracOpts(r,blue,tot,[[red,tot],[green,tot],[blue,tot-blue],[tot-blue,tot],[blue,red+green]]);
 }else if(type===2){
  /* Kecepatan berpapasan. */
  const v1=pick(r,[40,45,50,60]),v2=pick(r,[30,40,50,60]);
  const t=n(2,5),dist=(v1+v2)*t;
  q=pick(r,[
   'Dua mobil berangkat bersamaan dari dua kota yang berjarak '+dist+' km, bergerak saling mendekat dengan kecepatan '+v1+' km/jam dan '+v2+' km/jam. Keduanya berpapasan setelah …',
   'Mobil dinas dan bus layanan berangkat pada saat yang sama dari dua tempat berjarak '+dist+' km dan bergerak saling mendekat. Kecepatan masing-masing '+v1+' km/jam dan '+v2+' km/jam. Keduanya bertemu setelah …',
   'Dua petugas lapangan berkendara dari arah berlawanan untuk bertemu di tengah perjalanan. Jarak awal keduanya '+dist+' km, kecepatan masing-masing '+v1+' km/jam dan '+v2+' km/jam, dan keduanya berangkat bersamaan. Waktu sampai keduanya berpapasan adalah …'
  ]);
  ex='Berpapasan berarti jarak menyusut oleh kedua kecepatan sekaligus, jadi kecepatan dijumlah, bukan dikurang. Kecepatan gabungan '+v1+' + '+v2+' = '+(v1+v2)+' km/jam, waktu = '+dist+' / '+(v1+v2)+' = <b>'+t+' jam</b>.';
  o=numOpts(r,t,[dist/Math.abs(v1-v2)||t+3,dist/v1,dist/v2,t+1],v=>v+' jam');
 }else if(type===3){
  /* Kecepatan menyusul. */
  const vSlow=pick(r,[30,40,45,50]);
  const gapV=pick(r,[10,15,20,25]);
  const vFast=vSlow+gapV;
  const t=n(2,6),headStart=gapV*t;
  q=pick(r,[
   'Pengendara A berangkat lebih dulu dan sudah berjarak '+headStart+' km di depan. A bergerak '+vSlow+' km/jam, pengendara B mengejar dengan '+vFast+' km/jam. B menyusul A setelah …',
   'Kurir A sudah berada '+headStart+' km di depan kurir B. A melaju '+vSlow+' km/jam, sedangkan B mengejar dengan kecepatan '+vFast+' km/jam. B dapat menyusul A setelah …',
   'Petugas A berangkat lebih awal dan kini unggul jarak '+headStart+' km. Kecepatan A '+vSlow+' km/jam, petugas B menyusul dari belakang dengan '+vFast+' km/jam. Waktu yang dibutuhkan B untuk menyusul adalah …'
  ]);
  ex='Menyusul searah berarti yang bekerja adalah selisih kecepatan, bukan jumlahnya. Selisihnya '+vFast+' − '+vSlow+' = '+gapV+' km/jam, jadi waktu = '+headStart+' / '+gapV+' = <b>'+t+' jam</b>.';
  o=numOpts(r,t,[headStart/(vFast+vSlow),headStart/vFast,headStart/vSlow,t+2],v=>v+' jam');
 }else if(type===4){
  /* Kerja bersama. */
  const pair=pick(r,[[6,3],[4,4],[6,6],[12,4],[12,6],[20,5],[10,10],[15,10],[8,8],[30,10],[9,18],[20,20]]);
  const ans=pair[0]*pair[1]/(pair[0]+pair[1]);
  const wname=shuffle(r,['Andi','Budi','Citra','Dewi','Eko','Fitri']).slice(0,2);
  const job=pick(r,['mengecat satu rumah','merakit satu unit mesin','menyelesaikan satu laporan','membersihkan satu gudang','membangun satu tembok','menyusun arsip satu ruangan','menginput data satu berkas besar','menyiapkan bahan rapat tahunan','memeriksa daftar inventaris kantor']);
  q=pick(r,[
   wname[0]+' dapat '+job+' dalam '+pair[0]+' hari, sedangkan '+wname[1]+' dalam '+pair[1]+' hari. Bila bekerja bersama, pekerjaan selesai dalam …',
   'Untuk '+job+', '+wname[0]+' memerlukan '+pair[0]+' hari bila bekerja sendiri dan '+wname[1]+' memerlukan '+pair[1]+' hari. Apabila keduanya bekerja sama, pekerjaan itu selesai dalam …',
   wname[0]+' sanggup '+job+' dalam '+pair[0]+' hari. Pekerjaan yang sama diselesaikan '+wname[1]+' dalam '+pair[1]+' hari. Waktu penyelesaian bila dikerjakan bersama adalah …'
  ]);
  ex='Jangan merata-rata hari penyelesaian; yang dijumlah adalah laju kerja per hari. Laju gabungan = 1/'+pair[0]+' + 1/'+pair[1]+' = '+fracStr(pair[0]+pair[1],pair[0]*pair[1])+' pekerjaan per hari, jadi waktunya kebalikan laju itu, yaitu <b>'+ans+' hari</b>.';
  o=numOpts(r,ans,[(pair[0]+pair[1])/2,Math.abs(pair[0]-pair[1]),Math.min(pair[0],pair[1]),ans+2],v=>v+' hari');
 }else if(type===5){
  /* Rata-rata gabungan dua kelompok. */
  const pairN=pick(r,[[10,10],[20,20],[10,30],[30,10],[20,30],[30,20],[15,15],[25,25]]);
  const n1=pairN[0],n2=pairN[1];
  const diffs=shuffle(r,[-20,-15,-10,-5,5,10,15,20]).filter(d=>(n2*d)%(n1+n2)===0);
  const a1=n(65,82),a2=a1+(diffs[0]||10);
  const ans=(n1*a1+n2*a2)/(n1+n2);
  const ctx5=pick(r,[
   ['Kelas pertama','Kelas kedua','siswa','nilai'],
   ['Angkatan pertama pelatihan','Angkatan kedua pelatihan','peserta','skor'],
   ['Unit kerja pertama','Unit kerja kedua','pegawai','skor asesmen']
  ]);
  q=pick(r,[
   ctx5[0]+' berisi '+n1+' '+ctx5[2]+' dengan rata-rata '+ctx5[3]+' '+a1+'. '+ctx5[1]+' berisi '+n2+' '+ctx5[2]+' dengan rata-rata '+a2+'. Rata-rata gabungan keduanya adalah …',
   'Sebanyak '+n1+' '+ctx5[2]+' pada kelompok pertama memperoleh rata-rata '+ctx5[3]+' '+a1+', sedangkan '+n2+' '+ctx5[2]+' pada kelompok kedua memperoleh rata-rata '+a2+'. Rata-rata seluruh '+ctx5[2]+' adalah …'
  ]);
  ex='Strateginya: ubah rata-rata menjadi jumlah total dengan mengalikan jumlah anggota; merata-rata dua rata-rata hanya benar bila jumlah anggotanya sama. Jumlah total = '+n1+' × '+a1+' + '+n2+' × '+a2+' = '+(n1*a1+n2*a2)+', lalu bagi total anggota '+(n1+n2)+' sehingga diperoleh <b>'+ans+'</b>.';
  o=numOpts(r,ans,[(a1+a2)/2,a1,a2,ans+5]);
 }else if(type===6){
  /* Deret campuran kali-tambah. */
  const start=n(2,9),mul=pick(r,[2,2,3]),add=n(1,5);
  const seq=[start];
  for(let i=0;i<4;i++)seq.push(seq[i]*mul+add);
  const ans=seq[4]*mul+add;
  q=pick(r,[
   'Deret: '+seq.join(', ')+', … Bilangan berikutnya adalah …',
   'Perhatikan pola bilangan berikut: '+seq.join(', ')+', … Suku selanjutnya adalah …',
   'Urutan bilangan '+seq.join(', ')+' mengikuti pola tertentu. Bilangan yang melanjutkan urutan itu adalah …'
  ]);
  ex='Selisih antar suku tidak tetap, jadi uji pola kali lalu tambah dan periksa pada dua langkah pertama. Polanya dikali '+mul+' lalu ditambah '+add+': '+seq[0]+' × '+mul+' + '+add+' = '+seq[1]+'. Berikutnya '+seq[4]+' × '+mul+' + '+add+' = <b>'+ans+'</b>.';
  o=numOpts(r,ans,[seq[4]*mul,seq[4]+add,seq[4]*mul-add,seq[4]*(mul+1)]);
 }else if(type===7){
  /* Perbandingan bertingkat A:B dan B:C. */
  let a=n(2,6),b=n(2,6),c=n(2,6);
  const A=a*c,B=b*c,C=b*b; /* nilai B disamakan menjadi b*c */
  const g=gcd(gcd(A,B),C);
  const sA=A/g,sB=B/g,sC=C/g;
  const unit=n(3,12);
  const total=(sA+sB+sC)*unit;
  const ans=sC*unit;
  const ctx7=pick(r,[
   ['uang A','uang B','uang C','Jumlah uang ketiganya','Uang C'],
   ['tabungan pegawai A','tabungan pegawai B','tabungan pegawai C','Jumlah tabungan ketiganya','Tabungan pegawai C'],
   ['dana bidang A','dana bidang B','dana bidang C','Total dana ketiga bidang','Dana bidang C']
  ]);
  q=pick(r,[
   'Perbandingan '+ctx7[0]+' dan '+ctx7[1]+' adalah '+a+' : '+b+', sedangkan perbandingan '+ctx7[1]+' dan '+ctx7[2]+' adalah '+c+' : '+b+'. '+ctx7[3]+' '+rp(total*1000)+'. '+ctx7[4]+' adalah …',
   ctx7[0].charAt(0).toUpperCase()+ctx7[0].slice(1)+' berbanding '+ctx7[1]+' sama dengan '+a+' : '+b+'. Adapun '+ctx7[1]+' berbanding '+ctx7[2]+' sama dengan '+c+' : '+b+'. '+ctx7[3]+' '+rp(total*1000)+', maka '+ctx7[4].toLowerCase()+' sebesar …'
  ]);
  ex='Jebakan umum adalah menggabung dua perbandingan tanpa menyamakan nilai B. Samakan B: A : B dikali '+c+' menjadi '+(a*c)+' : '+(b*c)+', B : C dikali '+b+' menjadi '+(c*b)+' : '+(b*b)+', sehingga A : B : C = '+sA+' : '+sB+' : '+sC+'. Total '+(sA+sB+sC)+' bagian = '+rp(total*1000)+', satu bagian '+rp(unit*1000)+', jadi bagian C = '+sC+' × '+rp(unit*1000)+' = <b>'+rp(ans*1000)+'</b>.';
  o=numOpts(r,ans*1000,[sA*unit*1000,sB*unit*1000,(ans+unit)*1000,(ans-unit)*1000],rp);
 }else if(type===8){
  /* Diskon bertingkat lalu pajak. */
  const base=n(20,90)*10000;
  const d1=pick(r,[10,20,25,30,40,50]),d2=pick(r,[5,10,20,25]);
  const ans=Math.round(base*(1-d1/100)*(1-d2/100));
  const barang=pick(r,['barang','peralatan kantor','paket alat tulis kantor','perlengkapan kerja','perangkat pendukung layanan']);
  q=pick(r,[
   'Harga '+barang+' '+rp(base)+' didiskon '+d1+'%, lalu harga hasil diskon didiskon lagi '+d2+'%. Harga yang dibayar adalah …',
   'Sebuah toko memberi potongan '+d1+'% untuk '+barang+' seharga '+rp(base)+', kemudian memberi potongan tambahan '+d2+'% dari harga setelah potongan pertama. Pembeli membayar sebesar …',
   barang.charAt(0).toUpperCase()+barang.slice(1)+' berharga '+rp(base)+'. Harga itu turun '+d1+'%, lalu turun lagi '+d2+'% dari harga baru. Harga akhir yang harus dibayar adalah …'
  ]);
  ex='Jebakan umum adalah menjumlah persen diskon; diskon bertingkat dihitung berurutan dari harga yang terus berubah. Setelah diskon pertama: '+rp(base)+' × '+(100-d1)+'% = '+rp(base*(1-d1/100))+'. Setelah diskon kedua: × '+(100-d2)+'% = <b>'+rp(ans)+'</b>.';
  o=numOpts(r,ans,[base*(1-(d1+d2)/100),base*(1-d1/100),base*(1-d2/100),ans+10000],rp);
 }else if(type===9){
  /* Sistem dua variabel dari jumlah dan selisih. */
  const y=n(4,30),diff=n(2,20),x=y+diff;
  q=pick(r,[
   'Jumlah dua bilangan adalah '+(x+y)+' dan selisihnya '+diff+'. Bilangan yang lebih besar adalah …',
   'Dua tumpukan berkas berjumlah '+(x+y)+' berkas dan selisih banyaknya '+diff+' berkas. Tumpukan yang lebih banyak berisi … berkas',
   'Dua loket menerima total '+(x+y)+' permohonan dalam sehari, dengan selisih penerimaan '+diff+' permohonan. Loket yang menerima lebih banyak menangani … permohonan'
  ]);
  ex='Rumus cepatnya (jumlah + selisih) / 2; jebakan umum adalah lupa membagi dua. Pasangan kecilnya '+(x-diff)+' karena jumlahnya '+(x+y)+' dan selisihnya '+diff+', jadi nilai yang lebih besar ('+(x+y)+' + '+diff+') / 2 = <b>'+x+'</b>.';
  o=numOpts(r,x,[y,(x+y)/2,x+diff,x-2]);
 }else if(type===10){
  /* KPK soal cerita lampu berkedip. */
  const a=pick(r,[4,6,8,9,10,12]),b=pick(r,[6,8,9,12,15,18,20]);
  const ans=a*b/gcd(a,b);
  q=pick(r,[
   'Lampu merah berkedip tiap '+a+' detik dan lampu biru tiap '+b+' detik. Keduanya berkedip bersama pada awal pengamatan. Keduanya berkedip bersama lagi setelah …',
   'Lampu penanda antrean berkedip setiap '+a+' detik, sedangkan lampu indikator berkedip setiap '+b+' detik. Keduanya menyala bersama pada awal pengamatan dan akan menyala bersama lagi setelah …',
   'Dua lampu hias kantor berkedip dengan selang '+a+' detik dan '+b+' detik. Apabila keduanya berkedip bersama pada detik awal, kedipan bersama berikutnya terjadi setelah …'
  ]);
  ex='Soal kejadian bersama berikutnya memakai KPK, bukan FPB, dan mengalikan kedua bilangan langsung sering menghasilkan kelipatan yang bukan terkecil. Kelipatan persekutuan terkecil dari '+a+' dan '+b+' adalah <b>'+ans+' detik</b>.';
  o=numOpts(r,ans,[a*b,a+b,Math.abs(a-b),ans*2],v=>v+' detik');
 }else if(type===11){
  /* Pythagoras tripel dalam soal tangga. */
  const baseTrip=pick(r,[[3,4,5],[5,12,13],[8,15,17],[7,24,25],[20,21,29]]);
  const kTrip=pick(r,[1,1,2,3]);
  const trip=baseTrip.map(v=>v*kTrip);
  q=pick(r,[
   'Tangga bersandar pada dinding. Kaki tangga berjarak '+trip[0]+' meter dari dinding dan ujung atas tangga mencapai ketinggian '+trip[1]+' meter. Panjang tangga adalah …',
   'Kabel penyangga tiang bendera ditambatkan di tanah sejauh '+trip[0]+' meter dari pangkal tiang. Ujung kabel terikat pada tiang setinggi '+trip[1]+' meter. Panjang kabel tersebut adalah …',
   'Sebuah tangga disandarkan untuk memeriksa atap gudang. Jarak kaki tangga ke dinding '+trip[0]+' meter dan titik sandar di dinding setinggi '+trip[1]+' meter. Panjang tangga yang digunakan adalah …'
  ]);
  ex='Sisi yang ditanyakan adalah sisi miring, yaitu sisi terpanjang; jangan menjumlah kedua sisi tegak. Panjangnya akar dari '+trip[0]+'² + '+trip[1]+'² = akar dari '+(trip[0]*trip[0]+trip[1]*trip[1])+' = <b>'+trip[2]+' meter</b>.';
  o=numOpts(r,trip[2],[trip[0]+trip[1],trip[1]+2,trip[2]+2,trip[2]-1],v=>v+' meter');
 }else if(type===12){
  /* Skala peta. */
  const scale=pick(r,[25000,50000,100000,200000,500000]);
  const cm=n(3,18);
  const km=cm*scale/100000;
  q=pick(r,[
   'Jarak dua kota pada peta berskala 1 : '+scale.toLocaleString('id-ID')+' adalah '+cm+' cm. Jarak sebenarnya adalah …',
   'Pada peta wilayah kerja berskala 1 : '+scale.toLocaleString('id-ID')+', jarak kantor kecamatan ke kantor desa terukur '+cm+' cm. Jarak sebenarnya kedua kantor itu adalah …',
   'Petugas mengukur jarak dua titik layanan pada peta berskala 1 : '+scale.toLocaleString('id-ID')+' dan memperoleh '+cm+' cm. Jarak sebenarnya di lapangan adalah …'
  ]);
  ex='Perhatikan satuan: hasil skala masih dalam sentimeter, dan kesalahan umum terletak pada jumlah nol saat mengubah satuan. Jarak sebenarnya = '+cm+' × '+scale.toLocaleString('id-ID')+' cm = '+(cm*scale).toLocaleString('id-ID')+' cm, lalu ubah ke kilometer dengan membagi 100.000 sehingga diperoleh <b>'+km+' km</b>.';
  o=numOpts(r,km,[km*10,km/10,km+5,km*2],v=>v+' km');
 }else if(type===13){
  /* Bunga sederhana tabungan. */
  const modal=n(10,60)*100000;
  const rate=pick(r,[4,5,6,8,10,12]);
  const months=pick(r,[3,6,9,12,18,24]);
  const bunga=modal*rate/100*months/12;
  const ans=modal+bunga;
  const simpanan=pick(r,['Tabungan','Simpanan koperasi','Deposito','Tabungan pegawai']);
  q=pick(r,[
   simpanan+' sebesar '+rp(modal)+' memperoleh bunga tunggal '+rate+'% per tahun. Jumlah simpanan setelah '+months+' bulan adalah …',
   'Seorang pegawai menempatkan dana '+rp(modal)+' dengan bunga tunggal '+rate+'% per tahun. Setelah '+months+' bulan, total dana beserta bunganya adalah …',
   'Dana sebesar '+rp(modal)+' disimpan dengan bunga tunggal '+rate+'% per tahun. Nilai simpanan sesudah '+months+' bulan adalah …'
  ]);
  ex='Persen bunga berlaku per tahun, jadi waktu '+months+' bulan harus diubah menjadi '+months+'/12 tahun. Bunga = '+rp(modal)+' × '+rate+'% × '+months+'/12 = '+rp(bunga)+', sehingga total simpanan '+rp(modal)+' + '+rp(bunga)+' = <b>'+rp(ans)+'</b>.';
  o=numOpts(r,ans,[modal+modal*rate/100,bunga,ans+modal*rate/100,modal-bunga],rp);
 }else if(type===14){
  /* Umur: perbandingan sekarang dan selisih tetap. */
  const unit=n(3,9),ra=n(3,6),rb=ra-n(1,2);
  const ageA=ra*unit,ageB=rb*unit,diff=ageA-ageB;
  const later=n(4,15);
  const ortu=pick(r,['ayah','ibu']);
  q=pick(r,[
   'Perbandingan umur '+ortu+' dan anak sekarang '+ra+' : '+rb+'. Selisih umur mereka '+diff+' tahun. Umur anak '+later+' tahun lagi adalah …',
   'Umur '+ortu+' berbanding umur anak sama dengan '+ra+' : '+rb+', dan selisih umur keduanya '+diff+' tahun. Berapa tahun umur anak '+later+' tahun yang akan datang?',
   'Saat ini perbandingan umur '+ortu+' terhadap anaknya adalah '+ra+' : '+rb+' dengan selisih '+diff+' tahun. Umur anak setelah '+later+' tahun adalah …'
  ]);
  ex='Selisih umur tetap dari tahun ke tahun, jadi pakai selisih untuk mencari nilai satu bagian. Selisih perbandingan '+(ra-rb)+' bagian = '+diff+' tahun, satu bagian = '+unit+' tahun, umur anak sekarang '+rb+' × '+unit+' = '+ageB+' tahun. '+later+' tahun lagi umurnya '+ageB+' + '+later+' = <b>'+(ageB+later)+' tahun</b>.';
  o=numOpts(r,ageB+later,[ageB,ageA+later,ageB+diff,ageB+later+diff],v=>v+' tahun');
 }else if(type===15){
  /* Himpunan irisan dua kegiatan. */
  const both=n(4,15),onlyA=n(5,20),onlyB=n(5,20),neither=n(2,10);
  const totA=onlyA+both,totB=onlyB+both,total=onlyA+onlyB+both+neither;
  const ctx15=pick(r,[
   ['siswa','ekstrakurikuler musik','ekstrakurikuler olahraga','kelas'],
   ['pegawai','pelatihan komputer','pelatihan bahasa','unit kerja'],
   ['peserta','seminar kepemimpinan','lokakarya penulisan','angkatan pelatihan']
  ]);
  q=pick(r,[
   'Dalam satu '+ctx15[3]+' berisi '+total+' '+ctx15[0]+', '+totA+' '+ctx15[0]+' mengikuti '+ctx15[1]+', '+totB+' '+ctx15[0]+' mengikuti '+ctx15[2]+', dan '+both+' '+ctx15[0]+' mengikuti keduanya. '+cap(ctx15[0])+' yang tidak mengikuti keduanya berjumlah …',
   'Sebanyak '+total+' '+ctx15[0]+' tercatat dalam satu '+ctx15[3]+'. Dari jumlah itu, '+totA+' orang mengikuti '+ctx15[1]+', '+totB+' orang mengikuti '+ctx15[2]+', dan '+both+' orang mengikuti kedua kegiatan. Yang tidak mengikuti kegiatan mana pun berjumlah …'
  ]);
  ex='Jebakan himpunan adalah menghitung dua kali orang yang ikut keduanya. Yang mengikuti minimal satu kegiatan = '+totA+' + '+totB+' − '+both+' = '+(totA+totB-both)+' orang, jadi sisanya '+total+' − '+(totA+totB-both)+' = <b>'+neither+' '+ctx15[0]+'</b>.';
  o=numOpts(r,neither,[total-totA,total-totB,onlyA+onlyB,both+neither],v=>v+' '+ctx15[0]);
 }else if(type===16){
  /* Kecepatan rata-rata pergi dan pulang. */
  const pair=pick(r,[[40,60],[30,60],[20,30],[60,40],[50,50],[24,40],[36,45],[45,90],[20,60],[15,30],[12,24]]);
  const ans=2*pair[0]*pair[1]/(pair[0]+pair[1]);
  const distOne=pick(r,[60,90,120,180,240]);
  q=pick(r,[
   'Sebuah kendaraan menempuh jarak '+distOne+' km dengan kecepatan '+pair[0]+' km/jam, lalu pulang melalui jalan yang sama dengan kecepatan '+pair[1]+' km/jam. Kecepatan rata-rata perjalanan pergi-pulang adalah …',
   'Petugas lapangan berangkat sejauh '+distOne+' km dengan kecepatan '+pair[0]+' km/jam, kemudian kembali melalui rute yang sama dengan kecepatan '+pair[1]+' km/jam. Kecepatan rata-rata seluruh perjalanan adalah …',
   'Kurir menempuh rute '+distOne+' km dengan kecepatan '+pair[0]+' km/jam dan pulang lewat jalan yang sama dengan kecepatan '+pair[1]+' km/jam. Rata-rata kecepatan pergi dan pulang adalah …'
  ]);
  ex='Jarak pergi dan pulang sama, tetapi waktunya berbeda, jadi rata-rata bukan ('+pair[0]+' + '+pair[1]+') / 2; bila ragu, hitung total jarak dibagi total waktu. Rumus cepatnya 2 × '+pair[0]+' × '+pair[1]+' / ('+pair[0]+' + '+pair[1]+') = <b>'+ans+' km/jam</b>.';
  o=numOpts(r,ans,[(pair[0]+pair[1])/2,pair[0],pair[1],ans+8],v=>v+' km/jam');
 }else{
  /* Deret selisih naik beraturan. */
  const start=n(2,15),d0=n(2,8),inc=n(2,5);
  const seq=[start];
  for(let i=0;i<4;i++)seq.push(seq[i]+d0+inc*i);
  const ans=seq[4]+d0+inc*4;
  const diffs=[0,1,2,3].map(i=>seq[i+1]-seq[i]);
  q=pick(r,[
   'Deret: '+seq.join(', ')+', … Bilangan berikutnya adalah …',
   'Perhatikan urutan bilangan berikut: '+seq.join(', ')+', … Suku berikutnya adalah …',
   'Bilangan '+seq.join(', ')+' tersusun menurut pola tertentu. Bilangan sesudahnya adalah …'
  ]);
  ex='Buat selisih tingkat pertama lalu cari pola pada selisih itu. Selisih antar suku: '+diffs.join(', ')+', naik '+inc+' tiap langkah, jadi selisih berikutnya '+(d0+inc*4)+' dan suku berikutnya '+seq[4]+' + '+(d0+inc*4)+' = <b>'+ans+'</b>.';
  o=numOpts(r,ans,[seq[4]+diffs[3],seq[4]+d0,ans+inc,ans-inc]);
 }
 return{topic:'Numerik',q,options:o.options,answer:o.answer,explain:ex};
}

/* ================= PERAKITAN PAKET ================= */
function buildTIU(p,forbidden){
 const r=rng(1000+p*7919);
 const slots=[];
 /* Verbal 9: analogi 4, sinonim 3, antonim 2. Indeks melompat agar tiap paket berbeda. */
 for(let i=0;i<4;i++)slots.push({kind:'analogi',idx:(p-1)*4+i});
 for(let i=0;i<3;i++)slots.push({kind:'sinonim',idx:(p-1)*3+i});
 for(let i=0;i<2;i++)slots.push({kind:'antonim',idx:(p-1)*2+i});
 /* Logika 8: silogisme 4, analitis 4. */
 for(let i=0;i<4;i++){
  const t=(p+i)%5;let rank=0;
  for(let pp=1;pp<=p;pp++)for(let ii=0;ii<4;ii++){if((pp+ii)%5===t&&(pp<p||ii<i))rank++}
  slots.push({kind:'silogisme',type:t,idx:rank});
 }
 for(let i=0;i<4;i++)slots.push({kind:'analitis',type:(p*2+i)%7,idx:p+i});
 /* Figural 6 dari 8 pola. */
 for(let i=0;i<6;i++)slots.push({kind:'figural',type:(p+i)%8});
 /* Numerik 12 dari 18 tipe. */
 for(let i=0;i<12;i++)slots.push({kind:'numerik',type:(p*5+i)%18});

 const seen=new Set(forbidden);
 const targets=shuffle(r,Array.from({length:35},(_,i)=>i%5));
 const out=[];
 for(const slot of shuffle(r,slots)){
  let item=null;
  for(let attempt=0;attempt<40;attempt++){
   if(slot.kind==='analogi'||slot.kind==='sinonim'||slot.kind==='antonim'){
    item=verbal(r,slot.kind,slot.idx+attempt*13);
   }else if(slot.kind==='silogisme'){
    item=syllogism(r,(slot.type+attempt)%5,slot.idx+attempt*7);
   }else if(slot.kind==='analitis'){
    item=analytic(r,(slot.type+attempt)%7,slot.idx+attempt);
   }else if(slot.kind==='figural'){
    item=figural(r,(slot.type+attempt)%8);
   }else{
    item=numeric(r,slot.type);
   }
   if(item.options.length===5&&new Set(item.options).size===5&&!seen.has(item.q))break;
   item=null;
  }
  if(!item)throw new Error('Generator TIU gagal membuat soal unik untuk paket '+p);
  seen.add(item.q);
  const target=targets[out.length];
  const options=item.options.slice();
  const tmp=options[target];options[target]=options[item.answer];options[item.answer]=tmp;
  out.push({sub:'TIU',topic:item.topic,q:item.q,options,answer:target,explain:item.explain});
 }
 return out;
}
window.makeTIU=function(pkg){
 const p=Math.min(10,Math.max(1,Math.round(pkg)||1));
 /* Hindari pengulangan soal dari paket sebelumnya agar 350 soal lintas paket unik. */
 const forbidden=new Set();
 for(let pp=1;pp<p;pp++){
  for(const item of buildTIU(pp,forbidden))forbidden.add(item.q);
 }
 return buildTIU(p,forbidden);
};
})();
