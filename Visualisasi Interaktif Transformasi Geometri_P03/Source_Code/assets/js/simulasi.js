// 1. ELEMENT HTML
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

const btnAnimasi = document.querySelector(".animasi-btn");
const toggleGridElem = document.getElementById('toggle-grid');
const toggleCoordsElem = document.getElementById('toggle-koordinat');
const latexAwal = document.getElementById("latexAwal");
const latexHasil = document.getElementById("latexHasil");
const latexParameter = document.getElementById("latexParameter");

// 2. KONFIGURASI CANVAS
const width = canvas.width;
const height = canvas.height;

let originX = width / 2;
let originY = height / 2;
let gridSize = 40;

// 3. STATE APLIKASI
let isDragging = false;
let startX, startY;
let sumbuRefleksiAktif = "x";
let transformasiAktif = null;

// MODE POLIGON
let titikObjek = [];
let bentukSelesai = false;
let titikTerpilih = null;
let objekAwal = [];
let objekHasil = [];
let stateAwalTransformasi = [];
let stateHasilTransformasi = [];

// WARNA UNTUK TRANSFORMASI
const WARNA_OBJEK_AWAL = "#FF6B6B";      
const WARNA_OBJEK_HASIL = "#4ECDC4";    
const WARNA_GARIS_TRACKING = "#FFD93D"; 
const WARNA_GARIS_CERMIN = "#FF9F43"; 

// FUNGSI KONVERSI HEX KE RGBA
function hexToRgba(hex, alpha = 0.3) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// 4. KONVERSI KOORDINAT
function canvasToMath(x, y) {
    let rawX = (x - originX) / gridSize;
    let rawY = (originY - y) / gridSize;
    return { x: Math.round(rawX), y: Math.round(rawY) };
}


function mathToCanvas(x, y) {
    return { 
        x: originX + x * gridSize, 
        y: originY - y * gridSize 
    };
}

// 5. FUNGSI GAMBAR TRACKING LINTASAN
function gambarTracking() {
    if (objekAwal.length === 0 || objekHasil.length === 0) return;

    ctx.save();
    
    const a = parseFloat(document.getElementById("nilaiA").value) || 0;
    const b = parseFloat(document.getElementById("nilaiB").value) || 0;

    for (let i = 0; i < objekAwal.length; i++) {
        if (!objekAwal[i] || !objekHasil[i]) continue;

        const p1 = mathToCanvas(objekAwal[i].x, objekAwal[i].y);
        const p2 = mathToCanvas(objekHasil[i].x, objekHasil[i].y);

        if (transformasiAktif === "rotasi") {
            const pusatCanvas = mathToCanvas(a, b);
            const dx = p1.x - pusatCanvas.x;
            const dy = p1.y - pusatCanvas.y;
            const radius = Math.sqrt(dx * dx + dy * dy);

            if (radius < 1) continue;

            const sudutAwal = Math.atan2(dy, dx);
            const dx2 = p2.x - pusatCanvas.x;
            const dy2 = p2.y - pusatCanvas.y;
            const sudutAkhir = Math.atan2(dy2, dx2);

            const sudutInput = parseFloat(document.getElementById("nilaiSudut").value) || 0;
            const berlawananArahJarumJam = sudutInput >= 0; 

            // RENDER JARI-JARI PUTUS-PUTUS
            ctx.save();
            ctx.strokeStyle = "#888888"; 
            ctx.lineWidth = 1.5;
            ctx.setLineDash([4, 4]); 
            
            ctx.beginPath();
            ctx.moveTo(pusatCanvas.x, pusatCanvas.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.moveTo(pusatCanvas.x, pusatCanvas.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.restore();

            // RENDER LINTASAN LAWAN (SOLID BUSUR)
            ctx.save();
            ctx.beginPath();
            ctx.arc(pusatCanvas.x, pusatCanvas.y, radius, sudutAwal, sudutAkhir, berlawananArahJarumJam); 

            ctx.strokeStyle = WARNA_GARIS_TRACKING; 
            ctx.lineWidth = 2.5;
            ctx.setLineDash([]); 
            ctx.stroke();
            ctx.restore();

        } else if (transformasiAktif === "dilatasi") {
            // Lintasan dilatasi ditarik putus-putus melewati titik pusat dilatasi kustom
            const dilA = parseFloat(document.getElementById("dilatasiA").value) || 0;
            const dilB = parseFloat(document.getElementById("dilatasiB").value) || 0;
            const pusatDilatasiCanvas = mathToCanvas(dilA, dilB);

            ctx.save();
            ctx.strokeStyle = WARNA_GARIS_TRACKING;
            ctx.lineWidth = 1.5;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(pusatDilatasiCanvas.x, pusatDilatasiCanvas.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.restore();
            
        } else {
            // Lintasan Garis Lurus Putus-putus untuk Translasi, Refleksi
            ctx.save();
            ctx.strokeStyle = WARNA_GARIS_TRACKING;
            ctx.lineWidth = 1.5;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.restore();
        }
    }
    ctx.restore();
}

function gambarGarisCerminK() {
    if (transformasiAktif !== "refleksi") return;
    if (sumbuRefleksiAktif !== "x=k" && sumbuRefleksiAktif !== "y=k") return;

    const nilaiK = parseFloat(document.getElementById("nilaiK").value) || 0;
    ctx.save();
    ctx.strokeStyle = WARNA_GARIS_CERMIN;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 4]);

    ctx.beginPath();
    if (sumbuRefleksiAktif === "x=k") {
        const p1 = mathToCanvas(nilaiK, 200); 
        const p2 = mathToCanvas(nilaiK, -200); 
        ctx.moveTo(p1.x, 0);
        ctx.lineTo(p2.x, height);
    } else if (sumbuRefleksiAktif === "y=k") {
        const p1 = mathToCanvas(-200, nilaiK);
        const p2 = mathToCanvas(200, nilaiK);
        ctx.moveTo(0, p1.y);
        ctx.lineTo(width, p2.y);
    }
    ctx.stroke();
    ctx.restore();
}

function gambarTitikPusatRotasiDanDilatasi() {
    if (transformasiAktif === "rotasi") {
        const px = parseFloat(document.getElementById("nilaiA").value) || 0;
        const py = parseFloat(document.getElementById("nilaiB").value) || 0;
        const p = mathToCanvas(px, py);

        ctx.save();
        ctx.strokeStyle = "#FF0000";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p.x - 8, p.y - 8); ctx.lineTo(p.x + 8, p.y + 8);
        ctx.moveTo(p.x + 8, p.y - 8); ctx.lineTo(p.x - 8, p.y + 8);
        ctx.stroke();

        ctx.fillStyle = "#FF0000";
        ctx.font = "bold 12px Arial";
        ctx.fillText(`P(${px}, ${py})`, p.x + 10, p.y + 15);
        ctx.restore();
    } else if (transformasiAktif === "dilatasi") {
        const dilA = parseFloat(document.getElementById("dilatasiA").value) || 0;
        const dilB = parseFloat(document.getElementById("dilatasiB").value) || 0;
        const p = mathToCanvas(dilA, dilB);

        ctx.save();
        ctx.strokeStyle = "#E74C3C";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(p.x - 8, p.y - 8); ctx.lineTo(p.x + 8, p.y + 8);
        ctx.moveTo(p.x + 8, p.y - 8); ctx.lineTo(p.x - 8, p.y + 8);
        ctx.stroke();

        ctx.fillStyle = "#E74C3C";
        ctx.font = "bold 12px Arial";
        ctx.fillText(`Pusat D(${dilA}, ${dilB})`, p.x + 10, p.y + 15);
        ctx.restore();
    }
}

function gambarPoligon(data = titikObjek, warna = "#000000", bayangan = false) {
    if (data.length === 0) return;

    ctx.strokeStyle = warna;
    ctx.lineWidth = 3;

    data.forEach((titik, index) => {
        const p = mathToCanvas(titik.x, titik.y);

        ctx.beginPath();
        ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
        ctx.fillStyle = warna;
        ctx.fill();
        
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        ctx.stroke();

        let namaTitik = String.fromCharCode(65 + index);
        if (bayangan) namaTitik += "'";

        ctx.fillStyle = "#0F52BA";
        ctx.font = "bold 14px Arial";

        const xTeks = parseFloat(titik.x.toFixed(0)) === 0 ? 0 : titik.x.toFixed(0);
        const yTeks = parseFloat(titik.y.toFixed(0)) === 0 ? 0 : titik.y.toFixed(0);

        ctx.fillText(`${namaTitik}(${xTeks}, ${yTeks})`, p.x + 10, p.y - 10);
    });

    if (data.length > 1) {
        ctx.strokeStyle = warna; ctx.lineWidth = 3;
        ctx.beginPath();
        const first = mathToCanvas(data[0].x, data[0].y);
        ctx.moveTo(first.x, first.y);

        for (let i = 1; i < data.length; i++) {
            const p = mathToCanvas(data[i].x, data[i].y);
            ctx.lineTo(p.x, p.y);
        }

        if (bentukSelesai && data.length >= 3) {
            ctx.closePath();
            ctx.fillStyle = hexToRgba(warna, 0.2);
            ctx.fill();
        }
        ctx.stroke();
    }
}

// 6. FUNGSI TRANSFORMASI
function translasi(dx, dy) {
    objekAwal = titikObjek.map(t => ({ x: t.x, y: t.y }));
    objekHasil = titikObjek.map(t => ({ x: t.x + dx, y: t.y + dy }));
    titikObjek = objekHasil.map(t => ({ x: t.x, y: t.y }));
    updateLatexKoordinat(); drawCartesian();
}

function refleksiX() {
    objekAwal = titikObjek.map(t => ({ x: t.x, y: t.y }));
    objekHasil = titikObjek.map(t => ({ x: t.x, y: -t.y }));
    titikObjek = objekHasil.map(t => ({ x: t.x, y: t.y }));
    updateLatexKoordinat(); drawCartesian();
}

function refleksiY() {
    objekAwal = titikObjek.map(t => ({ x: t.x, y: t.y }));
    objekHasil = titikObjek.map(t => ({ x: -t.x, y: t.y }));
    titikObjek = objekHasil.map(t => ({ x: t.x, y: t.y }));
    updateLatexKoordinat(); drawCartesian();
}

function refleksiGarisXkeK(k) {
    objekAwal = titikObjek.map(t => ({ x: t.x, y: t.y }));
    objekHasil = titikObjek.map(t => ({ x: 2 * k - t.x, y: t.y }));
    titikObjek = objekHasil.map(t => ({ x: t.x, y: t.y }));
    updateLatexKoordinat(); drawCartesian();
}

function refleksiGarisYkeK(k) {
    objekAwal = titikObjek.map(t => ({ x: t.x, y: t.y }));
    objekHasil = titikObjek.map(t => ({ x: t.x, y: 2 * k - t.y }));
    titikObjek = objekHasil.map(t => ({ x: t.x, y: t.y }));
    updateLatexKoordinat(); drawCartesian();
}

function rotasi(sudut, pusatA = 0, pusatB = 0) {
    objekAwal = titikObjek.map(t => ({ x: t.x, y: t.y }));
    const rad = sudut * Math.PI / 180;

    objekHasil = titikObjek.map(titik => {
        let xDigeser = titik.x - pusatA;
        let yDigeser = titik.y - pusatB;
        return {
            x: Math.round(xDigeser * Math.cos(rad) - yDigeser * Math.sin(rad) + pusatA),
            y: Math.round(xDigeser * Math.sin(rad) + yDigeser * Math.cos(rad) + pusatB)
        };
    });

    titikObjek = objekHasil.map(t => ({ x: t.x, y: t.y }));
    updateLatexKoordinat(); drawCartesian();
}

function dilatasi(skala, pusatA = 0, pusatB = 0) {
    objekAwal = titikObjek.map(t => ({ x: t.x, y: t.y }));
    objekHasil = titikObjek.map(t => ({ 
        x: Math.round(skala * (t.x - pusatA) + pusatA), 
        y: Math.round(skala * (t.y - pusatB) + pusatB) 
    }));
    titikObjek = objekHasil.map(t => ({ x: t.x, y: t.y }));
    updateLatexKoordinat(); drawCartesian();
}

// 7. FUNGSI KHUSUS HITUNG TARGET
function hitungTranslasi(dx, dy) { return titikObjek.map(t => ({ x: t.x + dx, y: t.y + dy })); }
function hitungRefleksiX() { return titikObjek.map(t => ({ x: t.x, y: -t.y })); }
function hitungRefleksiY() { return titikObjek.map(t => ({ x: -t.x, y: t.y })); }
function hitungRefleksiGarisXkeK(k) { return titikObjek.map(t => ({ x: 2 * k - t.x, y: t.y })); }
function hitungRefleksiGarisYkeK(k) { return titikObjek.map(t => ({ x: t.x, y: 2 * k - t.y })); }
function hitungRotasi(sudut, pusatA = 0, pusatB = 0) {
    const rad = sudut * Math.PI / 180;
    return titikObjek.map(t => {
        let xDigeser = t.x - pusatA;
        let yDigeser = t.y - pusatB;
        return {
            x: Math.round(xDigeser * Math.cos(rad) - yDigeser * Math.sin(rad) + pusatA),
            y: Math.round(xDigeser * Math.sin(rad) + yDigeser * Math.cos(rad) + pusatB)
        };
    });
}
function hitungDilatasi(skala, pusatA = 0, pusatB = 0) { 
    return titikObjek.map(t => ({ 
        x: Math.round(skala * (t.x - pusatA) + pusatA), 
        y: Math.round(skala * (t.y - pusatB) + pusatB) 
    })); 
}

// 8. ENGINE ANIMASI
function animasikanTransformasi(targetPoints, durasi = 1500) {
    const startPoints = titikObjek.map(t => ({ x: t.x, y: t.y }));
    let startTime = null;

    const a = parseFloat(document.getElementById("nilaiA").value) || 0;
    const b = parseFloat(document.getElementById("nilaiB").value) || 0;
    const sudutTarget = parseFloat(document.getElementById("nilaiSudut").value) || 0;

    objekAwal = startPoints.map(t => ({ x: t.x, y: t.y }));

    function frame(timestamp) {
        if (!startTime) startTime = timestamp;
        let progress = (timestamp - startTime) / durasi;
        if (progress > 1) progress = 1;

        if (transformasiAktif === "rotasi") {
            let sudutSekarang = sudutTarget * progress;
            const rad = sudutSekarang * Math.PI / 180;

            objekHasil = startPoints.map((awal) => {
                let xDigeser = awal.x - a;
                let yDigeser = awal.y - b;
                return {
                    x: xDigeser * Math.cos(rad) - yDigeser * Math.sin(rad) + a,
                    y: xDigeser * Math.sin(rad) + yDigeser * Math.cos(rad) + b
                };
            });
        } else if (transformasiAktif === "dilatasi") {
            const dilA = parseFloat(document.getElementById("dilatasiA").value) || 0;
            const dilB = parseFloat(document.getElementById("dilatasiB").value) || 0;
            const skalaTarget = parseFloat(document.getElementById("nilaiA").value) || 1;

            // Efek interpolasi transisi dilatasi menuju target dari titik pusat kustom
            objekHasil = startPoints.map((awal) => {
                let xTarget = skalaTarget * (awal.x - dilA) + dilA;
                let yTarget = skalaTarget * (awal.y - dilB) + dilB;
                return {
                    x: awal.x + (xTarget - awal.x) * progress,
                    y: awal.y + (yTarget - awal.y) * progress
                };
            });
        } else {
            objekHasil = startPoints.map((awal, i) => ({
                x: awal.x + (targetPoints[i].x - awal.x) * progress,
                y: awal.y + (targetPoints[i].y - awal.y) * progress
            }));
        }

        drawCartesian();

        if (progress < 1) {
            requestAnimationFrame(frame);
        } else {
            titikObjek = targetPoints.map(t => ({ x: t.x, y: t.y }));
            objekHasil = targetPoints.map(t => ({ x: t.x, y: t.y }));
            updateLatexKoordinat();
            drawCartesian();
        }
    }
    requestAnimationFrame(frame);
}

function animasiDariRiwayat(durasi = 1500) {
    if (stateAwalTransformasi.length === 0 || stateHasilTransformasi.length === 0) {
        alert("Lakukan transformasi (klik TERAPKAN) terlebih dahulu"); return;
    }
    titikObjek = stateAwalTransformasi.map(t => ({ x: t.x, y: t.y }));
    objekAwal = stateAwalTransformasi.map(t => ({ x: t.x, y: t.y }));
    objekHasil = [];
    drawCartesian();
    animasikanTransformasi(stateHasilTransformasi, durasi);
}

// 9. DROPDOWN MANAGEMENT
function toggleDropdown() {
    const menu = document.getElementById("dropdownMenu");
    const btn = document.getElementById("btnDropdown");
    menu.classList.toggle("show"); btn.classList.toggle("active");
}

function toggleDropdownRefleksi() {
    const menu = document.getElementById("dropdownRefleksi");
    const btn = document.getElementById("btnDropdownRefleksi");
    menu.classList.toggle("show"); btn.classList.toggle("active");
}

function pilihRefleksi(event, sumbu, nama) {
    event.stopPropagation();
    sumbuRefleksiAktif = sumbu;
    document.getElementById("labelRefleksi").textContent = nama;

    const inputGarisK = document.getElementById("inputGarisK");
    const labelGarisK = document.getElementById("labelGarisK");

    if (sumbu === 'x=k' || sumbu === 'y=k') {
        inputGarisK.style.display = "flex";
        labelGarisK.innerText = sumbu === 'x=k' ? "Nilai k (x = k)" : "Nilai k (y = k)";
    } else {
        inputGarisK.style.display = "none";
    }

    updateParameterLatex(); toggleDropdownRefleksi(); drawCartesian();
}

function pilihTransformasi(event, jenis, nama) {
    event.stopPropagation();
    transformasiAktif = jenis;
    document.getElementById("btnLabel").textContent = nama;

    const labelA = document.getElementById("labelA");
    const labelB = document.getElementById("labelB");
    const groupA = document.getElementById("groupA");
    const groupB = document.getElementById("groupB");
    const groupSudut = document.getElementById("groupSudut");
    const panelRefleksi = document.getElementById("panelRefleksi");
    const groupPusatDilatasi = document.getElementById("groupPusatDilatasi");

    groupA.style.display = "flex";
    groupB.style.display = "flex";
    groupSudut.style.display = "none";
    panelRefleksi.style.display = "none";
    if (groupPusatDilatasi) groupPusatDilatasi.style.display = "none";

    if (jenis === "rotasi") {
        labelA.textContent = "Pusat a (sumbu-x)";
        labelB.textContent = "Pusat b (sumbu-y)";
        groupSudut.style.display = "flex";
    } else if (jenis === "dilatasi") {
        labelA.textContent = "Skala (k)";
        groupB.style.display = "none";
        if (groupPusatDilatasi) groupPusatDilatasi.style.display = "flex";
    } else if (jenis === "refleksi") {
        groupA.style.display = "none";
        groupB.style.display = "none";
        panelRefleksi.style.display = "flex";
        pilihRefleksi(event, 'x', 'Sumbu X');
    } else { 
        labelA.textContent = "a (sumbu-x)";
        labelB.textContent = "b (sumbu-y)";
    }

    updateParameterLatex(); toggleDropdown(); drawCartesian();
}

// 10. RENDER UTAMA KARTESIUS
function drawCartesian() {
    ctx.clearRect(0, 0, width, height);
    const showGrid = toggleGridElem ? toggleGridElem.checked : true;
    const showCoords = toggleCoordsElem ? toggleCoordsElem.checked : true;
    const radius = 20;

    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.roundRect(0, 0, width, height, radius); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.roundRect(0, 0, width, height, radius); ctx.clip();

    if (showGrid) {
        ctx.strokeStyle = "#e0e0e0"; ctx.lineWidth = 1;
        const startGridX = originX % gridSize;
        for (let x = startGridX; x < width; x += gridSize) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
        }
        const startGridY = originY % gridSize;
        for (let y = startGridY; y < height; y += gridSize) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
        }
    }

    ctx.strokeStyle = "#222"; ctx.lineWidth = 2.5;
    if (originY >= 0 && originY <= height) {
        ctx.beginPath(); ctx.moveTo(0, originY); ctx.lineTo(width, originY); ctx.stroke();
    }
    if (originX >= 0 && originX <= width) {
        ctx.beginPath(); ctx.moveTo(originX, 0); ctx.lineTo(originX, height); ctx.stroke();
    }

    gambarGarisCerminK();
    gambarTitikPusatRotasiDanDilatasi();

    if (showCoords) {
        ctx.font = "bold 11px Arial"; ctx.fillStyle = "#222";
        const startGridX = originX % gridSize; const startGridY = originY % gridSize;

        ctx.textAlign = "center"; ctx.textBaseline = "top";
        const labelYOffset = Math.min(Math.max(10, originY + 6), height - 20);
        for (let x = startGridX; x < width; x += gridSize) {
            const mathX = Math.round((x - originX) / gridSize);
            if (mathX !== 0) ctx.fillText(mathX, x, labelYOffset);
        }

        ctx.textAlign = "right"; ctx.textBaseline = "middle";
        const labelXOffset = Math.min(Math.max(15, originX - 6), width - 10);
        for (let y = startGridY; y < height; y += gridSize) {
            const mathY = Math.round((originY - y) / gridSize);
            if (mathY !== 0) ctx.fillText(mathY, labelXOffset, y);
        }
        if (originX >= 0 && originX <= width && originY >= 0 && originY <= height) {
            ctx.fillText("0", originX - 6, originY + 6);
        }
    }

    if (objekAwal.length > 0) gambarPoligon(objekAwal, WARNA_OBJEK_AWAL, false);
    gambarTracking();
    if (objekHasil.length > 0) gambarPoligon(objekHasil, WARNA_OBJEK_HASIL, true);
    else gambarPoligon(titikObjek, "#000000", false);

    ctx.restore();
}

function updateLatexKoordinat() {
    if (!latexAwal || !latexHasil) return;
    let latex1 = "\\[\\begin{array}{|c|c|c|}\\hline Titik & x & y \\\\ \\hline ";
    objekAwal.forEach((t, index) => {
        let nama = String.fromCharCode(65 + index);
        latex1 += nama + " & " + (Math.round(t.x) === 0 ? 0 : Math.round(t.x)) + " & " + (Math.round(t.y) === 0 ? 0 : Math.round(t.y)) + " \\\\ ";
    });
    latex1 += "\\hline\\end{array}\\]";

    let latex2 = "\\[\\begin{array}{|c|c|c|}\\hline Titik & x' & y' \\\\ \\hline ";
    objekHasil.forEach((t, index) => {
        let nama = String.fromCharCode(65 + index) + "'";
        latex2 += nama + " & " + (Math.round(t.x) === 0 ? 0 : Math.round(t.x)) + " & " + (Math.round(t.y) === 0 ? 0 : Math.round(t.y)) + " \\\\ ";
    });
    latex2 += "\\hline\\end{array}\\]";

    latexAwal.innerHTML = objekAwal.length ? latex1 : "";
    latexHasil.innerHTML = objekHasil.length ? latex2 : "";
    if (window.MathJax) MathJax.typesetPromise();
}

function updateParameterLatex() {
    if (!latexParameter) return;
    const a = document.getElementById("nilaiA").value || 0;
    const b = document.getElementById("nilaiB").value || 0;
    const sudut = document.getElementById("nilaiSudut").value || 0;
    const k = document.getElementById("nilaiK") ? document.getElementById("nilaiK").value : 0;
    let latex = "";

    switch (transformasiAktif) {
        case "translasi": latex = `\\[ T(${a},${b}) \\]`; break;
        case "refleksi":
            if (sumbuRefleksiAktif === "x") latex = `\\[ Ref_{Sumbu\\ X} \\]`;
            else if (sumbuRefleksiAktif === "y") latex = `\\[ Ref_{Sumbu\\ Y} \\]`;
            else if (sumbuRefleksiAktif === "x=k") latex = `\\[ Ref_{x = ${k}} \\]`;
            else if (sumbuRefleksiAktif === "y=k") latex = `\\[ Ref_{y = ${k}} \\]`;
            break;
        case "rotasi": latex = `\\[ R(P(${a},${b}), ${sudut}^{\\circ}) \\]`; break;
        case "dilatasi": 
            const dilA = document.getElementById("dilatasiA").value || 0;
            const dilB = document.getElementById("dilatasiB").value || 0;
            latex = `\\[ D(P(${dilA},${dilB}), ${a}) \\]`; 
            break;
        default: latex = `\\[ Pilih\\ Transformasi \\]`;
    }
    latexParameter.innerHTML = latex;
    if (window.MathJax) MathJax.typesetPromise([latexParameter]);
}

// 11. EVENT LISTENERS MOUSE & INTERAKSI
canvas.addEventListener("mousedown", (e) => {
    isDragging = true; startX = e.offsetX - originX; startY = e.offsetY - originY;
});
canvas.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    originX = e.offsetX - startX; originY = e.offsetY - startY; drawCartesian();
});
canvas.addEventListener("mouseup", () => { isDragging = false; });
canvas.addEventListener("mouseleave", () => { isDragging = false; });

canvas.addEventListener("dblclick", (e) => {
    if (bentukSelesai) return;
    titikObjek.push(canvasToMath(e.offsetX, e.offsetY));
    objekAwal = titikObjek.map(t => ({ x: t.x, y: t.y }));
    updateLatexKoordinat(); drawCartesian();
});

canvas.addEventListener("wheel", (e) => {
    e.preventDefault(); const zoomFactor = 1.1;
    if (e.deltaY < 0 && gridSize < 200) gridSize = Math.round(gridSize * zoomFactor);
    else if (e.deltaY > 0 && gridSize > 15) gridSize = Math.round(gridSize / zoomFactor);
    drawCartesian();
});

// 12. CONTROL ACTIONS (TERAPKAN, RESET, SELESAI)
document.getElementById("btnTerapkan")?.addEventListener("click", () => {
    const a = parseFloat(document.getElementById("nilaiA").value) || 0;
    const b = parseFloat(document.getElementById("nilaiB").value) || 0;
    const sudut = parseFloat(document.getElementById("nilaiSudut").value) || 0;
    const k = parseFloat(document.getElementById("nilaiK").value) || 0;

    if (titikObjek.length < 1) { alert("Buat objek atau titik terlebih dahulu"); return; }
    
    stateAwalTransformasi = titikObjek.map(t => ({ x: t.x, y: t.y }));

    switch (transformasiAktif) {
        case "translasi": translasi(a, b); break;
        case "refleksi":
            if (sumbuRefleksiAktif === "x") refleksiX();
            else if (sumbuRefleksiAktif === "y") refleksiY();
            else if (sumbuRefleksiAktif === "x=k") refleksiGarisXkeK(k);
            else if (sumbuRefleksiAktif === "y=k") refleksiGarisYkeK(k);
            break;
        case "rotasi": rotasi(sudut, a, b); break;
        case "dilatasi": 
            const pA = parseFloat(document.getElementById("dilatasiA").value) || 0;
            const pB = parseFloat(document.getElementById("dilatasiB").value) || 0;
            dilatasi(a, pA, pB); 
            break;
        default: alert("Pilih transformasi terlebih dahulu");
    }
    
    stateHasilTransformasi = objekHasil.map(t => ({ x: t.x, y: t.y }));
});

document.getElementById("btnSelesaiBentuk")?.addEventListener("click", () => {
    bentukSelesai = titikObjek.length >= 3;
    objekAwal = titikObjek.map(t => ({ x: t.x, y: t.y }));
    updateLatexKoordinat(); drawCartesian();
});

document.getElementById("btnReset")?.addEventListener("click", () => {
    titikObjek = []; objekAwal = []; objekHasil = []; bentukSelesai = false; transformasiAktif = null;
    document.getElementById("btnLabel").textContent = "Pilih Transformasi";
    document.getElementById("nilaiA").value = 0; document.getElementById("nilaiB").value = 0;
    document.getElementById("nilaiSudut").value = 0;
    if (document.getElementById("nilaiK")) document.getElementById("nilaiK").value = 0;
    if (document.getElementById("dilatasiA")) document.getElementById("dilatasiA").value = 0;
    if (document.getElementById("dilatasiB")) document.getElementById("dilatasiB").value = 0;

    stateAwalTransformasi = []; stateHasilTransformasi = [];
    latexAwal.innerHTML = ""; latexHasil.innerHTML = ""; updateParameterLatex();
    document.getElementById("labelA").textContent = "a (sumbu-x)";
    document.getElementById("labelB").textContent = "b (sumbu-y)";

    document.getElementById("groupA").style.display = "flex";
    document.getElementById("groupB").style.display = "flex";
    document.getElementById("groupSudut").style.display = "none";
    document.getElementById("panelRefleksi").style.display = "none";
    document.getElementById("inputGarisK").style.display = "none";
    if (document.getElementById("groupPusatDilatasi")) document.getElementById("groupPusatDilatasi").style.display = "none";

    sumbuRefleksiAktif = "x";
    if (document.getElementById("labelRefleksi")) document.getElementById("labelRefleksi").textContent = "Sumbu X";
    drawCartesian();
});

// LAUNCHER ANIMASI via TOMBOL
btnAnimasi?.addEventListener("click", () => {
    const a = parseFloat(document.getElementById("nilaiA").value) || 0;
    const b = parseFloat(document.getElementById("nilaiB").value) || 0;
    const sudut = parseFloat(document.getElementById("nilaiSudut").value) || 0;
    const k = parseFloat(document.getElementById("nilaiK").value) || 0;
    let target = [];

    if (stateAwalTransformasi.length === 0) {
        if (transformasiAktif === "translasi") {
            target = hitungTranslasi(a, b);
        } else if (transformasiAktif === "refleksi") {
            if (sumbuRefleksiAktif === "x") target = hitungRefleksiX();
            else if (sumbuRefleksiAktif === "y") target = hitungRefleksiY();
            else if (sumbuRefleksiAktif === "x=k") target = hitungRefleksiGarisXkeK(k);
            else if (sumbuRefleksiAktif === "y=k") target = hitungRefleksiGarisYkeK(k);
        } else if (transformasiAktif === "rotasi") {
            target = hitungRotasi(sudut, a, b);
        } else if (transformasiAktif === "dilatasi") {
            const pA = parseFloat(document.getElementById("dilatasiA").value) || 0;
            const pB = parseFloat(document.getElementById("dilatasiB").value) || 0;
            target = hitungDilatasi(a, pA, pB);
        }
        if (target.length > 0) {
            stateAwalTransformasi = titikObjek.map(t => ({ x: t.x, y: t.y })); 
            stateHasilTransformasi = target;
        }
    }
    animasiDariRiwayat(1500);
});

toggleGridElem?.addEventListener("change", drawCartesian);
toggleCoordsElem?.addEventListener("change", drawCartesian);

window.addEventListener("click", function(event) {
    const menu = document.getElementById("dropdownMenu");
    const btn = document.getElementById("btnDropdown");
    if (menu && btn && !btn.contains(event.target) && !menu.contains(event.target)) {
        menu.classList.remove("show"); btn.classList.remove("active");
        const menuRef = document.getElementById("dropdownRefleksi");
        const btnRef = document.getElementById("btnDropdownRefleksi");
        if (menuRef && btnRef && !btnRef.contains(event.target) && !menuRef.contains(event.target)) {
            menuRef.classList.remove("show"); btnRef.classList.remove("active");
        }
    }
});

// PEMICU LIVE DRAW PADA SAAT INPUT DIUBAH USER
document.getElementById("nilaiK")?.addEventListener("input", () => { updateParameterLatex(); drawCartesian(); });
document.getElementById("nilaiA").addEventListener("input", () => { updateParameterLatex(); drawCartesian(); });
document.getElementById("nilaiB").addEventListener("input", () => { updateParameterLatex(); drawCartesian(); });
document.getElementById("nilaiSudut").addEventListener("input", () => { updateParameterLatex(); });
document.getElementById("dilatasiA")?.addEventListener("input", () => { updateParameterLatex(); drawCartesian(); });
document.getElementById("dilatasiB")?.addEventListener("input", () => { updateParameterLatex(); drawCartesian(); });

// INITIAL RUN
drawCartesian();