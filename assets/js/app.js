/**
 * SCAN GUDANG - by Arya Gunawan
 * assets/js/app.js
 *
 * Logika utama aplikasi: scanner, tampilan hasil,
 * riwayat aktivitas, statistik, dan export CSV.
 */

/* =============================================
   STATE
   ============================================= */
let scanHistory = [];
let lastScannedCode = null;
let lastScannedTime = 0;

/* =============================================
   DOM REFERENCES
   ============================================= */
const defaultMessage = document.getElementById('default-message');
const resultData = document.getElementById('result-data');
const errorMessage = document.getElementById('error-message');
const errorText = document.getElementById('error-text');

/* =============================================
   AUDIO — Beep scanner jernih via Web Audio API
   ============================================= */
function playSuccessBeep() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;

        const ctx = new AudioCtx();
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(950, ctx.currentTime);

        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

        oscillator.connect(gain);
        gain.connect(ctx.destination);

        oscillator.start();
        oscillator.stop(ctx.currentTime + 0.16);
    } catch (e) {
        console.error('Audio error:', e);
    }
}

/*SCAN CALLBACKS*/
function onScanSuccess(decodedText) {
    const now = Date.now();

    // Anti-spam: abaikan scan ulang item yang sama dalam 2,5 detik
    if (decodedText === lastScannedCode && (now - lastScannedTime) < 2500) return;
    lastScannedCode = decodedText;
    lastScannedTime = now;

    const key = decodedText.trim();
    const product = productDatabase[key];

    if (product) {
        playSuccessBeep();
        renderResult(product);
        addToHistory(product);
    } else {
        renderError(key);
    }
}

function onScanFailure() {
    // Abaikan kegagalan fokus berkala — sudah ditangani library
}

/*UI — RENDER RESULT*/
function renderResult(product) {
    document.getElementById('res-no').innerText = product.no;
    document.getElementById('res-nama').innerText = product.nama;
    document.getElementById('res-berat').innerText = product.berat + ' kg';

    const badge = document.getElementById('res-status');
    badge.innerText = product.status.toUpperCase();

    const isOke = product.status.toLowerCase() === 'oke';
    badge.className = isOke
        ? 'px-3 py-1 text-xs leading-5 font-extrabold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 inline-block'
        : 'px-3 py-1 text-xs leading-5 font-extrabold rounded-full bg-rose-50 text-rose-700 border border-rose-200 inline-block';

    defaultMessage.classList.add('hidden');
    errorMessage.classList.add('hidden');
    resultData.classList.remove('hidden');

    // Flash hijau singkat saat data update
    resultData.classList.add('flash-success');
    setTimeout(() => resultData.classList.remove('flash-success'), 400);
}

function renderError(rawKey) {
    defaultMessage.classList.add('hidden');
    resultData.classList.add('hidden');
    errorMessage.classList.remove('hidden');
    errorText.innerText = `QR Code tidak terdaftar: "${rawKey}"`;
}

/*HISTORY & STATISTIK*/
function addToHistory(product) {
    const waktu = new Date().toLocaleTimeString('id-ID', {
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    });

    scanHistory.unshift({ waktu, ...product });
    updateStatistics();
    updateHistoryTable();
}

function updateStatistics() {
    const total = scanHistory.length;
    const oke = scanHistory.filter(i => i.status.toLowerCase() === 'oke').length;
    const reject = total - oke;

    document.getElementById('stat-total').innerText = total;
    document.getElementById('stat-oke').innerText = oke;
    document.getElementById('stat-reject').innerText = reject;
}

function updateHistoryTable() {
    const tbody = document.getElementById('history-tbody');
    const btnExport = document.getElementById('btn-export');

    tbody.innerHTML = '';
    if (scanHistory.length > 0) btnExport.classList.remove('hidden');

    scanHistory.forEach(item => {
        const isOke = item.status.toLowerCase() === 'oke';
        const badgeClass = isOke
            ? 'text-emerald-700 bg-emerald-50 border-emerald-100'
            : 'text-rose-700 bg-rose-50 border-rose-100';

        const tr = document.createElement('tr');
        tr.className = 'hover:bg-slate-50 transition-colors';
        tr.innerHTML = `
            <td class="px-4 py-2.5 font-semibold text-gray-400 text-xs">${item.waktu}</td>
            <td class="px-4 py-2.5">
                <div class="font-extrabold text-gray-800">${item.nama}</div>
                <div class="text-[10px] text-gray-400">${item.berat} kg</div>
            </td>
            <td class="px-4 py-2.5">
                <span class="px-2 py-0.5 rounded text-[10px] font-black border ${badgeClass}">
                    ${item.status.toUpperCase()}
                </span>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

/*EXPORT CSV*/
function exportToCSV() {
    if (!scanHistory.length) return;

    let csv = 'data:text/csv;charset=utf-8,';
    csv += 'Waktu Scan,No Urut,Nama Produk,Berat (kg),Status Kualitas\n';
    scanHistory.forEach(r => {
        csv += `"${r.waktu}","${r.no}","${r.nama}","${r.berat}","${r.status}"\n`;
    });

    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csv));
    link.setAttribute('download', 'Laporan_Scan_Gudang_AryaGunawan.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

const scanner = new Html5QrcodeScanner(
    'reader',
    { fps: 15, qrbox: { width: 230, height: 230 }, aspectRatio: 1.0 },
    false
);
scanner.render(onScanSuccess, onScanFailure);
