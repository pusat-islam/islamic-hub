// DOM Elements
const tabs = document.querySelectorAll('.nav-tab');
const tabContents = document.querySelectorAll('.tab-content');
const themeOptions = document.querySelectorAll('.theme-option');
const fontIncreaseBtn = document.getElementById('font-increase');
const fontDecreaseBtn = document.getElementById('font-decrease');
const locationBtn = document.getElementById('location-btn');
const locationInput = document.getElementById('location-input');
const locationDisplay = document.getElementById('location-display');
const coordinatesDisplay = document.getElementById('coordinates-display');
const locationStatus = document.getElementById('location-status');
const locationModal = document.getElementById('location-modal');
const locationAllowBtn = document.getElementById('location-allow');
const locationDenyBtn = document.getElementById('location-deny');
const notificationBell = document.getElementById('notification-bell');
const notificationBadge = document.getElementById('notification-badge');
const notificationModal = document.getElementById('notification-modal');
const notificationAllowBtn = document.getElementById('notification-allow');
const notificationDenyBtn = document.getElementById('notification-deny');
const notificationToggle = document.getElementById('notification-toggle');
const prayerNotifications = document.querySelectorAll('.prayer-notification');
const mosqueFinderBtn = document.getElementById('mosque-finder');
const zakatCalculatorBtn = document.getElementById('zakat-calculator');
const doaCollectionBtn = document.getElementById('doa-collection');
const adjustmentInput = document.getElementById('adjustment');
const calcMethodSelect = document.getElementById('calc-method');
const madhhabSelect = document.getElementById('madhhab');
const playBtn = document.getElementById('play-btn');
const translationToggle = document.getElementById('translation-toggle');
const tafsirToggle = document.getElementById('tafsir-toggle');
const surahSearch = document.getElementById('surah-search');
const toast = document.getElementById('notification-toast');
const toastMessage = document.getElementById('toast-message');
const toastClose = document.getElementById('toast-close');
const loadingScreen = document.getElementById('loading-screen');
const mainContent = document.getElementById('main-content');
const progressFill = document.getElementById('progress-fill');
const progressPercentage = document.getElementById('progress-percentage');

// State management
let locationEnabled = false;
let notificationEnabled = false;
let userLocation = null;
let prayerTimesData = {};
let currentSurah = null;
let currentAyahs = [];
let displayedAyahs = 0;
let totalAyahs = 0;
let isPlaying = false;

// Prayer times data (sample)
const defaultPrayerTimes = {
    imsak: "04:24",
    subuh: "04:34",
    terbit: "05:48",
    dhuha: "06:15",
    dzuhur: "11:55",
    ashar: "15:15",
    maghrib: "18:02",
    isya: "19:12"
};

// Tab switching functionality
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const tabId = tab.getAttribute('data-tab');
        
        tabs.forEach(t => t.classList.remove('active'));
        tabContents.forEach(content => content.classList.remove('active'));
        
        tab.classList.add('active');
        document.getElementById(tabId).classList.add('active');
    });
});

// Theme switching functionality
themeOptions.forEach(option => {
    option.addEventListener('click', () => {
        const theme = option.getAttribute('data-theme');
        
        themeOptions.forEach(opt => opt.classList.remove('active'));
        option.classList.add('active');
        
        if (theme === 'default') {
            document.documentElement.removeAttribute('data-theme');
        } else {
            document.documentElement.setAttribute('data-theme', theme);
        }
        
        localStorage.setItem('theme', theme);
        showToast(`Tema ${option.textContent} diaktifkan`);
    });
});

// Font size adjustment
let currentFontSize = 16;
const minFontSize = 12;
const maxFontSize = 24;

fontIncreaseBtn.addEventListener('click', () => {
    if (currentFontSize < maxFontSize) {
        currentFontSize += 2;
        document.documentElement.style.fontSize = `${currentFontSize}px`;
        localStorage.setItem('fontSize', currentFontSize);
    }
});

fontDecreaseBtn.addEventListener('click', () => {
    if (currentFontSize > minFontSize) {
        currentFontSize -= 2;
        document.documentElement.style.fontSize = `${currentFontSize}px`;
        localStorage.setItem('fontSize', currentFontSize);
    }
});

// Location permission modal
function showLocationModal() {
    locationModal.classList.add('active');
}

function hideLocationModal() {
    locationModal.classList.remove('active');
}

locationAllowBtn.addEventListener('click', () => {
    hideLocationModal();
    requestLocationAccess();
});

locationDenyBtn.addEventListener('click', () => {
    hideLocationModal();
    showToast("Izin lokasi ditolak. Beberapa fitur mungkin tidak berfungsi dengan baik.");
});

// Request location access
function requestLocationAccess() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const lat = position.coords.latitude.toFixed(4);
                const lon = position.coords.longitude.toFixed(4);
                userLocation = { lat, lon };
                locationEnabled = true;
                
                locationDisplay.textContent = "Lokasi Terdeteksi";
                coordinatesDisplay.textContent = `${lat}°, ${lon}°`;
                locationStatus.classList.remove('inactive');
                locationStatus.classList.add('active');
                locationStatus.innerHTML = '<i class="fas fa-check-circle"></i><span>Lokasi diaktifkan</span>';
                
                localStorage.setItem('locationEnabled', 'true');
                showToast("Lokasi berhasil dideteksi");
                updatePrayerTimes();
            },
            error => {
                locationEnabled = false;
                locationStatus.classList.add('inactive');
                locationStatus.classList.remove('active');
                locationStatus.innerHTML = '<i class="fas fa-exclamation-circle"></i><span>Lokasi tidak dapat dideteksi</span>';
                
                showToast("Tidak dapat mengambil lokasi Anda");
            }
        );
    } else {
        showToast("Geolokasi tidak didukung browser Anda");
    }
}

// Location detection
locationBtn.addEventListener('click', () => {
    if (locationInput.value) {
        locationDisplay.textContent = locationInput.value;
        coordinatesDisplay.textContent = "Koordinat manual";
        locationStatus.classList.remove('inactive');
        locationStatus.classList.add('active');
        locationStatus.innerHTML = '<i class="fas fa-check-circle"></i><span>Lokasi diatur manual</span>';
        showToast(`Lokasi diperbarui ke ${locationInput.value}`);
        updatePrayerTimes();
    } else {
        showLocationModal();
    }
});

// Notification permission modal
function showNotificationModal() {
    notificationModal.classList.add('active');
}

function hideNotificationModal() {
    notificationModal.classList.remove('active');
}

notificationAllowBtn.addEventListener('click', () => {
    hideNotificationModal();
    requestNotificationPermission();
});

notificationDenyBtn.addEventListener('click', () => {
    hideNotificationModal();
    showToast("Izin notifikasi ditolak. Anda tidak akan mendapatkan pengingat sholat.");
});

// Request notification permission
async function requestNotificationPermission() {
    if ('Notification' in window) {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            notificationEnabled = true;
            localStorage.setItem('notificationEnabled', 'true');
            showToast("Notifikasi diaktifkan");
            startPrayerNotifications();
        } else {
            notificationEnabled = false;
            showToast("Izin notifikasi ditolak");
        }
    } else {
        showToast("Browser Anda tidak mendukung notifikasi");
    }
}

// Notification bell click
notificationBell.addEventListener('click', () => {
    if (!notificationEnabled) {
        showNotificationModal();
    } else {
        showToast("Notifikasi sudah diaktifkan");
    }
});

// Prayer time settings
notificationToggle.addEventListener('change', () => {
    if (notificationToggle.checked) {
        if (!notificationEnabled) {
            showNotificationModal();
        } else {
            startPrayerNotifications();
        }
    } else {
        stopPrayerNotifications();
        showToast("Notifikasi sholat dinonaktifkan");
    }
});

// Prayer notifications
let notificationInterval;

function startPrayerNotifications() {
    stopPrayerNotifications(); // Clear existing interval
    
    notificationInterval = setInterval(() => {
        checkAndSendNotifications();
    }, 60000); // Check every minute
}

function stopPrayerNotifications() {
    if (notificationInterval) {
        clearInterval(notificationInterval);
    }
}

function checkAndSendNotifications() {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    // Check each prayer time
    Object.keys(prayerTimesData).forEach(prayerName => {
        const prayerTime = prayerTimesData[prayerName];
        const notificationCheckbox = document.querySelector(`[data-prayer="${prayerName}"]`);
        
        if (notificationCheckbox && notificationCheckbox.checked) {
            // Send notification 10 minutes before prayer time
            const prayerDateTime = new Date();
            const [hours, minutes] = prayerTime.split(':').map(Number);
            prayerDateTime.setHours(hours, minutes - 10);
            
            if (now >= prayerDateTime && now < new Date().setHours(hours, minutes)) {
                sendPrayerNotification(prayerName, prayerTime);
            }
        }
    });
}

function sendPrayerNotification(prayerName, prayerTime) {
    if ('Notification' in window && notificationEnabled) {
        const notification = new Notification(`Waktu Sholat ${prayerName.charAt(0).toUpperCase() + prayerName.slice(1)}`, {
            body: `Waktu sholat ${prayerName} pukul ${prayerTime}`,
            icon: 'https://cdn-icons-png.flaticon.com/512/2630/2630747.png',
            badge: '🕌',
            tag: 'prayer-time'
        });
        
        notification.onclick = () => {
            window.focus();
            notification.close();
        };
        
        // Show badge
        notificationBadge.style.display = 'block';
        setTimeout(() => {
            notificationBadge.style.display = 'none';
        }, 5000);
    }
}

// Update prayer times
calcMethodSelect.addEventListener('change', updatePrayerTimes);
madhhabSelect.addEventListener('change', updatePrayerTimes);
adjustmentInput.addEventListener('change', updatePrayerTimes);

function updatePrayerTimes() {
    if (!locationEnabled && !locationInput.value) {
        showToast("Aktifkan lokasi untuk menghitung waktu sholat yang akurat");
        return;
    }
    
    // In a real app, this would calculate prayer times based on location and settings
    // For now, we'll use default times with adjustments
    const adjustment = parseInt(adjustmentInput.value) || 0;
    
    Object.keys(defaultPrayerTimes).forEach(prayerName => {
        const [hours, minutes] = defaultPrayerTimes[prayerName].split(':').map(Number);
        const prayerTimeInMinutes = hours * 60 + minutes;
        
        prayerTimesData[prayerName] = `${hours.toString().padStart(2, '0')}:${(minutes + adjustment).toString().padStart(2, '0')}`;
    });
    
    updatePrayerTimeDisplay();
    showToast("Waktu sholat diperbarui");
}

function updatePrayerTimeDisplay() {
    const prayerTimeElements = document.querySelectorAll('.prayer-time');
    const currentHour = new Date().getHours();
    const currentMinute = new Date().getMinutes();
    const currentTimeInMinutes = currentHour * 60 + currentMinute;
    
    prayerTimeElements.forEach(element => {
        const prayerName = element.getAttribute('data-prayer');
        const prayerHour = element.querySelector('.prayer-hour').textContent;
        const [hour, minute] = prayerHour.split(':').map(Number);
        const prayerTimeInMinutes = hour * 60 + minute;
        
        const adjustedTime = prayerTimeInMinutes + parseInt(adjustmentInput.value);
        
        if (currentTimeInMinutes >= adjustedTime) {
            element.classList.remove('active');
        } else {
            element.classList.add('active');
            return;
        }
    });
}

// Feature buttons with "coming soon" notifications
mosqueFinderBtn.addEventListener('click', () => {
    if (!locationEnabled) {
        showToast("Anda harus mengaktifkan lokasi untuk menggunakan fitur ini");
        showLocationModal();
    } else {
        showComingSoonNotification("Pencarian Masjid Terdekat");
    }
});

zakatCalculatorBtn.addEventListener('click', () => {
    showComingSoonNotification("Kalkulator Zakat");
});

doaCollectionBtn.addEventListener('click', () => {
    showComingSoonNotification("Koleksi Doa");
});

// Quran functionality (simplified for demo)
playBtn.addEventListener('click', () => {
    showComingSoonNotification("Audio Bacaan Al-Qur'an");
});

translationToggle.addEventListener('click', () => {
    showComingSoonNotification("Terjemahan Multi-Bahasa");
});

tafsirToggle.addEventListener('click', () => {
    showComingSoonNotification("Tafsir Lengkap");
});

// Hijri Calendar
function generateHijriCalendar() {
    const calendarContainer = document.getElementById('hijri-calendar');
    const daysInMonth = 30;
    const firstDayOfWeek = 3;
    const currentDay = 20;
    
    const dayHeaders = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    dayHeaders.forEach(day => {
        const dayHeader = document.createElement('div');
        dayHeader.className = 'calendar-day calendar-day-header';
        dayHeader.textContent = day;
        calendarContainer.appendChild(dayHeader);
    });
    
    for (let i = 0; i < firstDayOfWeek; i++) {
        const emptyDay = document.createElement('div');
        calendarContainer.appendChild(emptyDay);
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;
        
        if (day === currentDay) {
            dayElement.classList.add('today');
        }
        
        calendarContainer.appendChild(dayElement);
    }
}

// Toast notification
function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

toastClose.addEventListener('click', () => {
    toast.classList.remove('show');
});

// Coming soon notification
function showComingSoonNotification(featureName) {
    const message = `Fitur ${featureName} akan segera hadir! Kami sedang mengembangkan fitur ini untuk memberikan pengalaman terbaik bagi Anda.`;
    
    showToast(message);
    
    // Also show browser notification if enabled
    if ('Notification' in window && notificationEnabled) {
        const notification = new Notification('Fitur Akan Datang', {
            body: message,
            icon: 'https://cdn-icons-png.flaticon.com/512/3652/3652195.png',
            tag: 'coming-soon'
        });
        
        setTimeout(() => {
            notification.close();
        }, 5000);
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Load saved preferences
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        document.querySelectorAll('.theme-option').forEach(option => {
            option.classList.remove('active');
            if (option.getAttribute('data-theme') === savedTheme) {
                option.classList.add('active');
                if (savedTheme !== 'default') {
                    document.documentElement.setAttribute('data-theme', savedTheme);
                }
            }
        });
    }
    
    const savedFontSize = localStorage.getItem('fontSize');
    if (savedFontSize) {
        currentFontSize = parseInt(savedFontSize);
        document.documentElement.style.fontSize = `${currentFontSize}px`;
    }
    
    // Check saved permissions
    if (localStorage.getItem('locationEnabled') === 'true') {
        requestLocationAccess();
    }
    
    if (localStorage.getItem('notificationEnabled') === 'true') {
        notificationEnabled = true;
        startPrayerNotifications();
    }
    
    // Initialize prayer times
    prayerTimesData = { ...defaultPrayerTimes };
    updatePrayerTimeDisplay();
    
    // Generate calendar
    generateHijriCalendar();
    
    // Update prayer times every minute
    setInterval(updatePrayerTimeDisplay, 60000);
    
    // Simulate loading process
    simulateLoading();
});

// Loading simulation
function simulateLoading() {
    let progress = 0;
    const progressSteps = [
        { text: "Memuat sumber daya Islam...", duration: 1500 },
        { text: "Menghubungkan ke server...", duration: 1000 },
        { text: "Memuat data lokasi...", duration: 1000 },
        { text: "Menyiapkan antarmuka...", duration: 1500 },
        { text: "Memuat data Al-Qur'an...", duration: 2000 },
        { text: "Menyiapkan notifikasi...", duration: 1000 },
        { text: "Hampir selesai...", duration: 1000 }
    ];
    
    let currentStep = 0;
    
    function updateProgress() {
        if (currentStep < progressSteps.length) {
            const step = progressSteps[currentStep];
            document.querySelector('.progress-text').textContent = step.text;
            
            // Animate progress bar
            progress += 100 / progressSteps.length;
            progressFill.style.width = `${progress}%`;
            progressPercentage.textContent = `${Math.round(progress)}%`;
            
            currentStep++;
            
            setTimeout(updateProgress, step.duration);
        } else {
            // Hide loading screen and show main content
            setTimeout(() => {
                loadingScreen.style.opacity = '0';
                setTimeout(() => {
                    loadingScreen.style.display = 'none';
                    mainContent.classList.add('loaded');
                }, 500);
            }, 300);
        }
    }
    
    updateProgress();
}