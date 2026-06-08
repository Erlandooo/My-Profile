document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // LOGIKA ANIMASI BINTANG (STARFIELD EFFECT CORE)
    // ==========================================================================
    const canvas = document.getElementById('starfield');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let stars = [];
        const numStars = 60; // Kepadatan partikel bintang di layar mobile

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Inisialisasi koordinat & properties bintang awal
        for (let i = 0; i < numStars; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 1.5 + 0.5,
                speed: Math.random() * 0.25 + 0.05,
                alpha: Math.random(),
                fadeSpeed: Math.random() * 0.015 + 0.005,
                dir: Math.random() > 0.5 ? 1 : -1
            });
        }

        // Loop Animasi Partikel
        function animateStars() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            stars.forEach(star => {
                ctx.fillStyle = `rgba(248, 250, 252, ${star.alpha})`; // Selaras dengan --text-primary
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
                ctx.fill();

                // Bergerak perlahan ke atas (efek hidup mengapung)
                star.y -= star.speed;
                
                // Efek Twinkle (kedip halus adaptif)
                star.alpha += star.fadeSpeed * star.dir;
                if (star.alpha >= 1 || star.alpha <= 0.1) {
                    star.dir *= -1;
                }

                // Proteksi jika keluar batas atas layar, kembalikan ke bawah
                if (star.y < 0) {
                    star.y = canvas.height;
                    star.x = Math.random() * canvas.width;
                }
            });

            requestAnimationFrame(animateStars);
        }
        animateStars();
    }
});

// ==========================================================================
// DOM Elements - Modal (DI-NONAKTIFKAN UNTUK COMING SOON)
// ==========================================================================
const btnProject = document.getElementById('btnProject');
const modalProject = document.getElementById('modalProject');

// ==========================================================================
// DOM Elements - Player Engine
// ==========================================================================
const audio = document.getElementById('audioEngine');
const playerCard = document.querySelector('.player-card');
const btnPlayPause = document.getElementById('btnPlayPause');
const btnRewind = document.getElementById('btnRewind');
const btnForward = document.getElementById('btnForward');
const btnVolumeToggle = document.getElementById('btnVolumeToggle'); 
const progressBar = document.getElementById('progressBar');
const timeCurrent = document.getElementById('timeCurrent');
const timeTotal = document.getElementById('timeTotal');
const playerStatus = document.getElementById('playerStatus');

// Variable global untuk mendeteksi user sedang menyeret slider durasi
let isScrubbing = false;

// ==========================================================================
// Logika Audio Player Core
// ==========================================================================

// Helper Formatter Waktu (Menit:Detik)
function formatTime(seconds) {
    if (isNaN(seconds)) return "0:00";
    let min = Math.floor(seconds / 60);
    let sec = Math.floor(seconds % 60);
    if (sec < 10) sec = `0${sec}`;
    return `${min}:${sec}`;
}

// Fungsi pembantu untuk mengubah UI ke mode Play (Piringan hitam berputar & ikon pause)
function setPlayerToPlaying() {
    playerCard.classList.add('playing');
    playerStatus.textContent = "Now Playing";
    btnPlayPause.innerHTML = `<i class="fas fa-pause"></i>`;
}

// Fungsi pembantu untuk mengubah UI ke mode Pause (Piringan hitam berhenti & ikon play)
function setPlayerToPause() {
    playerCard.classList.remove('playing');
    playerStatus.textContent = "Paused";
    btnPlayPause.innerHTML = `<i class="fas fa-play"></i>`;
}

// Fungsi pembantu untuk mengubah ikon speaker berdasarkan status audio (Mute / Unmute)
function updateVolumeIcon() {
    if (audio.muted) {
        btnVolumeToggle.innerHTML = `<i class="fas fa-volume-xmark"></i>`;
        btnVolumeToggle.style.color = "rgba(255, 255, 255, 0.25)"; // Warna redup saat mute
    } else {
        btnVolumeToggle.innerHTML = `<i class="fas fa-volume-high"></i>`;
        btnVolumeToggle.style.color = "#38bdf8"; // Warna aksen menyala saat suara aktif
    }
}

// 1. Sinkronisasi Data Durasi Awal Musik saat Selesai Dimuat Browser
audio.addEventListener('loadedmetadata', () => {
    progressBar.max = audio.duration;
    timeTotal.textContent = formatTime(audio.duration);
    
    // Antisipasi jika kebijakan browser longgar dan langsung meloloskan musik
    if (!audio.paused) {
        setPlayerToPlaying();
    }
    updateVolumeIcon();
});

// Proteksi tambahan jika metadata sudah termuat duluan sebelum event siap
if (audio.readyState >= 1) {
    progressBar.max = audio.duration;
    timeTotal.textContent = formatTime(audio.duration);
    updateVolumeIcon();
}

// 2. Tombol Play / Pause Manual Utama
function togglePlay() {
    if (audio.paused) {
        audio.play().then(() => {
            setPlayerToPlaying();
        }).catch(err => console.log("Playback diblokir sistem browser:", err));
    } else {
        audio.pause();
        setPlayerToPause();
    }
}

btnPlayPause.addEventListener('click', togglePlay);

// 3. Logika Interaksi Tombol Mute / Unmute (Speaker Icon)
btnVolumeToggle.addEventListener('click', () => {
    audio.muted = !audio.muted;
    updateVolumeIcon();
});

// 4. Mengikuti Pergerakan Detik Lagu secara Real-time
audio.addEventListener('timeupdate', () => {
    if (!isScrubbing) { // Hanya update jika user TIDAK sedang menyeret slider
        progressBar.value = audio.currentTime;
        timeCurrent.textContent = formatTime(audio.currentTime);
    }
});

// 5. Logika Tarik / Geser Linimasa Durasi (Scrubbing)
progressBar.addEventListener('input', () => {
    isScrubbing = true;
    timeCurrent.textContent = formatTime(progressBar.value);
});

progressBar.addEventListener('change', () => {
    audio.currentTime = progressBar.value;
    isScrubbing = false;
});

// 6. Fitur Akselerasi Lompat Waktu (+5 Detik & -5 Detik)
btnForward.addEventListener('click', () => {
    audio.currentTime = Math.min(audio.currentTime + 5, audio.duration);
});

btnRewind.addEventListener('click', () => {
    audio.currentTime = Math.max(audio.currentTime - 5, 0);
});

// 7. Reset Otomatis Ketika Lagu Berakhir
audio.addEventListener('ended', () => {
    setPlayerToPause();
    playerStatus.textContent = "Finished";
    progressBar.value = 0;
    timeCurrent.textContent = "0:00";
});

// ==========================================================================
// Fitur Autoplay Premium (Pemicu Ketukan Pertama Layar)
// ==========================================================================
window.addEventListener('click', (e) => {
    if (e.target.closest('#btnPlayPause') || e.target.closest('.close-modal')) return;

    if (audio.paused && playerStatus.textContent !== "Paused") {
        audio.play().then(() => {
            setPlayerToPlaying();
            updateVolumeIcon();
        }).catch(error => {
            console.log("Autoplay dicegah oleh kebijakan privasi browser.");
        });
    }
}, { once: true });

// ==========================================================================
// Fitur Deteksi Refresh & Autoplay Pasca Pindah Halaman (Redirect)
// ==========================================================================
window.addEventListener('load', () => {
    // 1. Cek apakah user berada di profile.html karena menekan tombol REFRESH
    const isRefreshed = 
        performance.getEntriesByType("navigation")[0]?.type === "reload" || 
        window.performance.navigation.type === 1;

    if (isRefreshed) {
        // Jika ketahuan refresh halaman profil, langsung tendang balik ke loader utama
        window.location.href = 'index.html';
        return; // Hentikan eksekusi baris kode di bawahnya
    }

    // 2. Jika masuk normal (bukan refresh, melainkan hasil klik sah dari index.html)
    const allowed = sessionStorage.getItem('allowedAutoplay');
    
    if (allowed === 'true') {
        audio.play().then(() => {
            setPlayerToPlaying();
            updateVolumeIcon();
        }).catch(error => {
            console.log("Autoplay ditahan pelindung internal browser:", error);
        });
        // Bersihkan token dari session storage setelah berhasil digunakan
        sessionStorage.removeItem('allowedAutoplay');
    }
});