// app.js - Professional Weather Logic with dynamic API key input
// Get free API key at https://openweathermap.org/api


// Theme toggle
function toggleTheme() {
    document.body.classList.toggle('dark');
    const icon = document.querySelector('.theme-toggle i');
    icon.classList.toggle('fa-moon');
    icon.classList.toggle('fa-sun');
}

// Get/set API key from localStorage - prompt if missing
function getApiKey() {
    let apiKey = localStorage.getItem('weatherApiKey');
    if (!apiKey) {
        apiKey = prompt('Enter your free OpenWeatherMap API key (or leave blank for demo):\\nGet one at https://openweathermap.org/api');
        if (apiKey) localStorage.setItem('weatherApiKey', apiKey);
    }
    return apiKey || null;
}

// Main weather fetch - Real API + Demo fallback
// Smart search - free geocode + demo weather
async function searchLocation(query = '') {
    const cityInput = document.getElementById('cityInput');
    const queryStr = query || cityInput.value.trim();
    
    if (!queryStr) return showError('Please enter a city name');

    const loading = document.getElementById('loading');
    const errorDiv = document.getElementById('error');
    // Removed obsolete refs - using tab system
    const forecastDiv = document.querySelector('#forecast-tab .forecast');

    loading.classList.add('active');
    errorDiv.style.display = 'none';
document.getElementById('current-tab').style.display = 'none';
    forecastDiv.innerHTML = '';

    try {
        // Free Nominatim geocode (no key)
        const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(queryStr)}&limit=1`);
        const geoData = await geoRes.json();
        
        if (geoData.length === 0) throw new Error('Location not found');
        
        const lat = parseFloat(geoData[0].lat);
        const lon = parseFloat(geoData[0].lon);
        const locationName = geoData[0].display_name.split(', ').slice(0,2).join(', ');
        
        // Real weather (demo fallback automatic)
        getWeatherByCoords(lat, lon, locationName);
        updateMap(lat, lon, locationName);
        
    } catch (error) {
        console.error(error);
        showError(`Location error: ${error.message}. Try "London" or your city.`);
        displayDemoData(queryStr);
    } finally {
        loading.classList.remove('active');
    }
}

function displayDemoData(city) {
    const demoCurrent = {
        main: { temp: 22, humidity: 65, feels_like: 23 },
        weather: [{ description: 'Sunny', icon: '01d' }],
        wind: { speed: 3.5 },
        name: city,
        coord: { lat: 35.6895, lon: 139.6917 }
    };
    displayCurrent(demoCurrent);
    
    const demoForecast = [
        { dt: Date.now()/1000, main: { temp_max: 24, temp_min: 20 }, weather: [{ icon: '01d', main: 'Sunny' }] },
        { dt: Date.now()/1000 + 86400, main: { temp_max: 23, temp_min: 18 }, weather: [{ icon: '02d', main: 'Partly Cloudy' }] },
        { dt: Date.now()/1000 + 172800, main: { temp_max: 25, temp_min: 21 }, weather: [{ icon: '01d', main: 'Sunny' }] },
        { dt: Date.now()/1000 + 259200, main: { temp_max: 26, temp_min: 22 }, weather: [{ icon: '03d', main: 'Cloudy' }] },
        { dt: Date.now()/1000 + 345600, main: { temp_max: 24, temp_min: 19 }, weather: [{ icon: '10d', main: 'Rain' }] }
    ];
    displayForecast(demoForecast);
    updateMap(35.6895, 139.6917, city);
}

function demoWeather() {
    document.getElementById('cityInput').value = 'Neo Tokyo';
    getWeather('Neo Tokyo');
}

function displayCurrent(data) {
    document.getElementById('temp').textContent = `${Math.round(data.current?.temp || data.main?.temp || 0)}°`;
    document.getElementById('description').textContent = (data.current?.weather?.[0]?.description || data.weather?.[0]?.description || 'Unknown').toUpperCase();
    document.getElementById('humidity').textContent = data.current?.humidity || data.main?.humidity || 0;
    document.getElementById('wind').textContent = (data.current?.wind_speed || data.wind?.speed || 0).toFixed(1);
    document.getElementById('uv').textContent = data.current?.uvi || 0;
    document.getElementById('pressure').textContent = data.current?.pressure || data.main?.pressure || 1013;
    document.getElementById('sunrise').textContent = new Date((data.current?.sunrise || data.sys?.sunrise || 0) * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    document.getElementById('sunset').textContent = new Date((data.current?.sunset || data.sys?.sunset || 0) * 1000).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    switchTab('current');
    document.querySelector('#current-tab').style.display = 'block';
}

function displayForecast(list) {
    const forecastDiv = document.querySelector('#forecast-tab .forecast');
    forecastDiv.innerHTML = '';
    const daily = list.filter((_, i) => i % 8 === 0).slice(0, 5);
    daily.forEach(day => {
        const date = new Date((day.dt || day.dt_txt) * 1000).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        const temp = Math.round(day.temp_max || day.main?.temp_max || day.main?.temp || 0);
        const div = document.createElement('div');
        div.className = `forecast-day ${temp > 25 ? 'high-temp' : ''}`;
        div.innerHTML = `
            <div>${date}</div>
            <i class="fas fa-${getIcon(day.weather?.[0]?.icon || day.icon)}" style="font-size:2rem;"></i>
            <div>${temp}°</div>
            <div>${day.weather?.[0]?.main || 'Clear'}</div>
        `;
        forecastDiv.appendChild(div);
    });
    switchTab('forecast');
}

function getIcon(icon) {
    const icons = { 
        '01d': 'sun', '01n': 'moon', 
        '02d': 'cloud-sun', '02n': 'cloud-moon', 
        '03d': 'cloud', '03n': 'cloud', 
        '04d': 'clouds', '04n': 'clouds', 
        '09d': 'cloud-rain', '09n': 'cloud-rain', 
        '10d': 'cloud-showers-heavy', '10n': 'cloud-moon-rain',
        '11d': 'bolt', '11n': 'bolt', 
        '13d': 'snowflake', '13n': 'snowflake', 
        '50d': 'smog', '50n': 'smog' 
    };
    return icons[icon] || 'cloud';
}

let map;
const cityCoords = {
    'Neo Tokyo': [35.6895, 139.6917],
    'Demo City': [40.7128, -74.0060],
    'London': [51.5074, -0.1278],
    'Paris': [48.8566, 2.3522]
};

// Update map with real coords
function updateMap(lat, lon, cityName) {
    if (!map) initMap();
    map.setView([lat, lon], 12);
    
    // Clear existing markers
    map.eachLayer(layer => {
        if (layer instanceof L.Marker) map.removeLayer(layer);
    });
    
    const weatherIcon = L.divIcon({
        className: 'weather-marker',
        html: `<i class="fas fa-cloud-sun" style="font-size: 2rem; color: #00ffff; text-shadow: 0 0 10px #00ffff;"></i>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
    });
    L.marker([lat, lon], {icon: weatherIcon}).addTo(map)
        .bindPopup(`<b>${cityName}</b><br>Live Weather Location`);
}

// Init map
function initMap(cityName = 'Neo Tokyo') {
    map = L.map('weather-map').setView(cityCoords[cityName] || [0, 0], 10);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    updateMap(cityCoords[cityName]?.[0] || 0, cityCoords[cityName]?.[1] || 0, cityName);
}

// Geolocation - Fixed for real user's location weather
async function getWeatherByCoords(lat, lon, locationName = 'Your Location') {
    const loading = document.getElementById('loading');
    const errorDiv = document.getElementById('error');
    const preloader = document.getElementById('preloader');
    loading.classList.add('active');
    errorDiv.style.display = 'none';
    preloader.classList.remove('hidden');

    const apiKey = getApiKey();
    hidePreloader();

    try {
        if (apiKey) {
// Free v2.5 APIs - Current + Forecast
            const currentUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
            const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;
            
            const [currentRes, forecastRes] = await Promise.all([
                fetch(currentUrl),
                fetch(forecastUrl)
            ]);
            
            const currentData = await currentRes.json();
            const forecastData = await forecastRes.json();
            
            if (!currentRes.ok) throw new Error(currentData.message || 'Current API error');
            
            displayCurrent(currentData);
            displayForecast(forecastData.list);
            displayHourly(forecastData.list.slice(0, 8)); // Next 24h (3h intervals)
            displayAlerts([]); // Free API no alerts - mock empty
            updateMap(lat, lon, locationName);
            showAISummary(forecastData.list.filter((_, i) => i % 8 === 0).slice(0,5).map(item => ({temp: {day: item.main.temp}})));
        } else {
            // Enhanced demo
            displayDemoDataByCoords(lat, lon, locationName, true);
        }
    } catch (error) {
        console.error('Weather API:', error.message); // Silent fallback
        displayDemoDataByCoords(lat, lon, locationName, true);
    } finally {
        loading.classList.remove('active');
    }
}

function displayDemoDataByCoords(lat, lon, locationName, enhanced = false) {
    const temps = [22 + (lat % 10), 24, 23, 25, 26];
    const demoData = {
        current: {
            temp: temps[0],
            humidity: 65,
            wind_speed: 3.5 + (lon % 2),
            weather: [{ description: 'Clear Sky', icon: '01d' }],
            uvi: enhanced ? Math.floor(Math.random() * 11) : 3,
            pressure: enhanced ? 1013 + (lat % 20) : 1013,
            sunrise: Date.now()/1000 - 3600*6,
            sunset: Date.now()/1000 + 3600*12
        },
        daily: enhanced ? temps.map((t, i) => ({
            dt: Date.now()/1000 + i*86400,
            temp: { day: t, max: t+1, min: t-2 },
            weather: [{ icon: ['01d','02d','03d','10d','11d'][i%5], main: ['Sunny','Cloudy','Rain','Storm','Clear'][i%5] }],
            sunrise: Date.now()/1000 + i*86400 - 3600*6,
            sunset: Date.now()/1000 + i*86400 + 3600*12
        })) : [],
        hourly: enhanced ? Array.from({length: 12}, (_, i) => ({
            dt: Date.now()/1000 + i*3600,
            temp: temps[0] + Math.sin(i)*2,
            weather: [{ icon: '01d' }],
            humidity: 50 + i*3
        })) : [],
        alerts: enhanced ? [{ event: 'Test Alert', sender_name: 'NeoWeather AI', description: 'Moderate rain expected tomorrow.' }] : []
    };
    displayCurrent(demoData);
    displayForecast(demoData.daily);
    displayHourly(demoData.hourly);
    displayAlerts(demoData.alerts);
    updateMap(lat, lon, locationName);
}

function getCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            document.getElementById('cityInput').value = `Your GPS: ${lat.toFixed(4)}, ${lon.toFixed(4)}`;
            getWeatherByCoords(lat, lon);
        }, (error) => {
            let msg = 'Geolocation failed';
            switch(error.code) {
                case error.PERMISSION_DENIED: msg = 'Location access denied - enter city manually'; break;
                case error.POSITION_UNAVAILABLE: msg = 'Location unavailable - enter city'; break;
            }
            showError(msg);
            demoWeather();
        });
    } else {
        showError('Geolocation not supported - enter city manually');
        demoWeather();
    }
}

function showError(msg) {
    document.getElementById('error').textContent = msg;
    document.getElementById('error').style.display = 'block';
}

// Event listeners + Auto GPS load (Google style)
document.addEventListener('DOMContentLoaded', () => {
    const cityInput = document.getElementById('cityInput');
    
    cityInput.addEventListener('keypress', e => {
        if (e.key === 'Enter') searchLocation();
    });
    
    // Google-like: Auto load your location
    initMap();
    setTimeout(() => getCurrentLocation(), 500);
    
    // Particles (subtle)
    initParticles();
});

function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.zIndex = '-1';
    canvas.style.pointerEvents = 'none';
    
    const particles = [];
    for (let i = 0; i < 100; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            radius: Math.random() * 2 + 1,
            glow: Math.random() * 0.5 + 0.5
        });
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(0,255,255,${p.glow})`;
            ctx.fill();
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00ffff';
            ctx.fill();
            ctx.shadowBlur = 0;
            
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
            if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        });
        requestAnimationFrame(animate);
    }
    animate();
    
window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// New Phase 2 Functions
let recognition;
let audioCtx;
let radarLayer = false;
let soundsEnabled = true;
let isListening = false;

function hidePreloader() {
    const preloader = document.getElementById('preloader');
    preloader.classList.add('hidden');
    setTimeout(() => preloader.style.display = 'none', 500);
}

function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.style.display = 'none');
    const activeBtn = Array.from(document.querySelectorAll('.tab-btn')).find(btn => btn.textContent.trim() === tab.charAt(0).toUpperCase() + tab.slice(1));
    if (activeBtn) activeBtn.classList.add('active');
    document.getElementById(tab + '-tab').style.display = 'block';
    if (typeof playSound === 'function') playSound('click');
}

function toggleVoice() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        showError('Voice search not supported in this browser.');
        return;
    }
    if (!recognition) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        recognition.onresult = (event) => {
            const query = event.results[0][0].transcript;
            document.getElementById('cityInput').value = query;
            searchLocation(query);
        };
        recognition.onerror = (event) => {
            showError('Voice error: ' + event.error);
            isListening = false;
            document.getElementById('voiceBtn').innerHTML = '<i class="fas fa-microphone"></i>';
        };
    }
    isListening = !isListening;
    if (isListening) {
        recognition.start();
        document.getElementById('voiceBtn').innerHTML = '<i class="fas fa-microphone-slash"></i>';
        playSound('voice');
    } else {
        recognition.stop();
        document.getElementById('voiceBtn').innerHTML = '<i class="fas fa-microphone"></i>';
    }
}

function toggleRadar() {
    radarLayer = !radarLayer;
    const radarUrl = `https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=${getApiKey()}`;
    if (radarLayer && map) {
        L.tileLayer(radarUrl, { opacity: 0.6 }).addTo(map);
        playSound('radar');
    } else if (map) {
        map.eachLayer(layer => {
            if (layer._url && layer._url.includes('precipitation')) map.removeLayer(layer);
        });
    }
    document.getElementById('radarToggle').textContent = radarLayer ? '🗺️ Map' : '🛰️ Radar';
}

function toggleSound() {
    soundsEnabled = !soundsEnabled;
    document.getElementById('soundToggle').innerHTML = soundsEnabled ? '🔊 Audio' : '🔇 Mute';
    playSound('mute');
}

function playSound(type) {
    if (!soundsEnabled) return;
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.frequency.value = type === 'voice' ? 800 : type === 'radar' ? 1200 : 600;
    gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    osc.start(audioCtx.currentTime);
    osc.stop(audioCtx.currentTime + 0.1);
}

function displayHourly(hourly) {
    const hourlyDiv = document.getElementById('hourly-forecast');
    hourlyDiv.innerHTML = '';
    (hourly || []).slice(0, 12).forEach(hour => {
        const time = new Date(hour.dt * 1000).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
        const div = document.createElement('div');
        div.className = 'forecast-day';
        div.innerHTML = `
            <div>${time}</div>
            <i class="fas fa-${getIcon(hour.weather?.[0]?.icon)}" style="font-size:1.5rem;"></i>
            <div>${Math.round(hour.main?.temp || hour.temp || 0)}°</div>
            <div>${hour.weather?.[0]?.main || ''}</div>
        `;
        hourlyDiv.appendChild(div);
    });
}

function displayAlerts(alerts) {
    const alertsDiv = document.getElementById('alerts');
    alertsDiv.innerHTML = alerts.length ? alerts.map(a => `<div class="forecast-day high-temp">${a.event}: ${a.description}</div>`).join('') : '<p>No active alerts.</p>';
}

function showAISummary(daily) {
    const avgTempTrend = daily.slice(0,3).reduce((sum, d, i) => sum + (d.temp.day || 0) * (i+1), 0) / (1+2+3);
    const aiDiv = document.querySelector('#current-tab .description');
    aiDiv.innerHTML += `<br><small>AI Predict: ${avgTempTrend > 23 ? '🌡️ Warming' : '❄️ Cooling'} trend detected.</small>`;
}

document.addEventListener('DOMContentLoaded', () => {
    hidePreloader();
    // rest unchanged
});
