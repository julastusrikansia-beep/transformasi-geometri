// ==========================================================================
// VARIABEL GLOBAL KUIS
// ==========================================================================
let seluruhDataKuis = null; 
let dataKuisAktif = [];     
let indeksSekarang = 0;     
let jawabanUser = [];       

// ==========================================================================
// AMBIL ELEMEN-ELEMEN HTML
// ==========================================================================
const menuKesulitan = document.getElementById("menu-kesulitan");
const areaGame = document.getElementById("area-game");
const hasilContainer = document.getElementById("hasil-container");

const materiEl = document.getElementById("materi");
const nomorEl = document.getElementById("nomor");
const soalEl = document.getElementById("soal");
const opsiEl = document.getElementById("opsi");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const finishBtn = document.getElementById("finishBtn");
const nilaiSkor = document.getElementById("nilai-skor");
const detailStat = document.getElementById("detail-stat");

// ==========================================================================
// 1. FUNGSI MEMUAT DATA JSON EKSTERNAL
// ==========================================================================
function AMBIL_DATA_JSON() {

  fetch('data-kuis/kuis.json')
    .then(response => {
      if (!response.ok) {
        throw new Error(`Gagal memuat berkas JSON. Status: ${response.status}`);
      }
      return response.json();
    })
    .then(json => {
      seluruhDataKuis = json;
    })
    .catch(err => {
      console.error("Error Fetching JSON:", err);
      if (soalEl) {
        soalEl.innerHTML = `<span style="color: #dc3545; font-weight: bold;">
          Gagal memuat data kuis! Pastikan Anda menjalankan proyek ini menggunakan Local Server (seperti ekstensi Live Server di VS Code) agar file kuis.json dapat terbaca oleh browser.
        </span>`;
      }
    });
}

// ==========================================================================
// 2. FUNGSI PEMILIHAN TINGKAT KESULITAN KUIS
// ==========================================================================
function pilihLevel(level) {
  if (!seluruhDataKuis) {
    alert("Data kuis belum siap atau gagal dimuat dari server. Silakan muat ulang halaman.");
    return;
  }
  
  // Ambil data array soal berdasarkan key level (mudah / sedang / sulit)
  dataKuisAktif = seluruhDataKuis[level];
  
  // Jika level kosong atau tidak ditemukan datanya
  if (!dataKuisAktif || dataKuisAktif.length === 0) {
    alert(`Maaf, soal untuk tingkat kesulitan "${level}" belum tersedia.`);
    return;
  }

  // Inisialisasi ulang state kuis
  jawabanUser = Array(dataKuisAktif.length).fill(null);
  indeksSekarang = 0;
  
  // Atur visibilitas tampilan kontainer halaman
  menuKesulitan.style.display = "none";
  hasilContainer.style.display = "none";
  areaGame.style.display = "block";
  
  // Tampilkan soal pertama
  tampilkanSoal();
}

// ==========================================================================
// 3. FUNGSI MENAMPILKAN BUTIR SOAL DAN OPSI JAWABAN
// ==========================================================================
function tampilkanSoal() {
  if (dataKuisAktif.length === 0) return;

  const data = dataKuisAktif[indeksSekarang];
  
  // Bersihkan sisa elemen kotak pembahasan/penjelasan dari nomor sebelumnya
  const pembBoxLama = document.querySelector(".pembahasan-box");
  if (pembBoxLama) pembBoxLama.remove();

  // Injeksikan data materi, nomor navigasi, dan teks soal ke elemen HTML
  materiEl.innerText = data.materi;
  nomorEl.innerText = `Soal ${indeksSekarang + 1} dari ${dataKuisAktif.length}`;
  soalEl.innerText = data.soal;

  // Kosongkan daftar opsi jawaban lama sebelum diisi opsi baru
  opsiEl.innerHTML = "";
  
  // Iterasi pembuatan elemen tombol pilihan ganda
  data.opsi.forEach((opsiTeks, index) => {
    const button = document.createElement("button");
    button.className = "opsi-btn";
    button.innerText = opsiTeks;
    
    // PENGECEKAN STATE
    if (jawabanUser[indeksSekarang] !== null) {
      button.disabled = true; 
      
      
      if (index === data.jawabanIndex) {
        button.classList.add("benar"); 
      }
      if (jawabanUser[indeksSekarang] === index && index !== data.jawabanIndex) {
        button.classList.add("salah"); 
      }
    } else {
      
      button.onclick = () => pilihJawaban(index);
    }
    
    opsiEl.appendChild(button);
  });

  
  if (jawabanUser[indeksSekarang] !== null) {
    tampilkanPembahasan(jawabanUser[indeksSekarang] === data.jawabanIndex);
  }

  
  prevBtn.disabled = indeksSekarang === 0; 
  
  if (indeksSekarang === dataKuisAktif.length - 1) {
    nextBtn.style.display = "none";
    finishBtn.style.display = "inline-block";
  } else {
    nextBtn.style.display = "inline-block";
    finishBtn.style.display = "none";
  }
}

// 4. FUNGSI EKSEKUSI JAWABAN SAAT OPSI DIKLIK
function pilihJawaban(indeksPilihan) {
  const data = dataKuisAktif[indeksSekarang];
  jawabanUser[indeksSekarang] = indeksPilihan; 

  const semuaTombolOpsi = opsiEl.querySelectorAll(".opsi-btn");
  semuaTombolOpsi.forEach((button, index) => {
    button.disabled = true; 
    
    if (index === data.jawabanIndex) {
      button.classList.add("benar"); 
    } else if (index === indeksPilihan) {
      button.classList.add("salah"); 
    }
  });

  // Validasi kecocokan nilai untuk memicu warna border pada kotak pembahasan
  const apakahBenar = indeksPilihan === data.jawabanIndex;
  tampilkanPembahasan(apakahBenar);
}


// 5. FUNGSI PEMBUATAN WADAH INDIKATOR & TEKS PENJELASAN
function tampilkanPembahasan(apakahBenar) {
  const data = dataKuisAktif[indeksSekarang];
  
  const pembBox = document.createElement("div");

  pembBox.className = `pembahasan-box ${apakahBenar ? 'status-benar' : 'status-salah'}`;
  
  const statusTeks = apakahBenar 
    ? "<strong style='color:#28a745;'>✓ Jawaban Anda Benar!</strong>" 
    : "<strong style='color:#dc3545;'>✗ Jawaban Anda Salah!</strong>";

  pembBox.innerHTML = `
    <div style="margin-bottom: 8px;">${statusTeks}</div>
    <div><strong>Penjelasan:</strong> ${data.pembahasan}</div>
  `;
  
  opsiEl.after(pembBox);
}

// 6. LOGIKA TOMBOL NAVIGASI DAN KALKULASI SKOR AKHIR
prevBtn.onclick = () => {
  if (indeksSekarang > 0) {
    indeksSekarang--;
    tampilkanSoal();
  }
};

nextBtn.onclick = () => {
  if (indeksSekarang < dataKuisAktif.length - 1) {
    indeksSekarang++;
    tampilkanSoal();
  }
};

// Fungsi ketika tombol SELESAI ditekan
finishBtn.onclick = () => {
  let jumlahBenar = 0;
  let belumDijawab = 0;

  // Evaluasi seluruh record array jawaban user
  dataKuisAktif.forEach((soal, i) => {
    if (jawabanUser[i] === soal.jawabanIndex) jumlahBenar++;
    if (jawabanUser[i] === null) belumDijawab++;
  });

  // Rumus matematika menghitung skor nilai skala 0 - 100 dengan pembulatan terdekat
  const totalSkor = Math.round((jumlahBenar / dataKuisAktif.length) * 100);

  // Sembunyikan area kuis dan munculkan display skor akhir
  areaGame.style.display = "none";
  hasilContainer.style.display = "block";

  // Tampilkan data statistik performa kuis siswa
  nilaiSkor.innerText = totalSkor;
  const jumlahSalah = dataKuisAktif.length - jumlahBenar - belumDijawab;
  detailStat.innerHTML = `Benar: <b>${jumlahBenar}</b> | Salah: <b>${jumlahSalah}</b> ${belumDijawab > 0 ? `| Belum Dijawab: <b>${belumDijawab}</b>` : ''}`;
};

// Fungsi tombol Main Lagi untuk kembali ke Menu Utama tingkat kesulitan
function ulangiKuis() {
  hasilContainer.style.display = "none";
  menuKesulitan.style.display = "block";
}


// KICK-START: JALANKAN PROSES PERTAMA KALI 
AMBIL_DATA_JSON();