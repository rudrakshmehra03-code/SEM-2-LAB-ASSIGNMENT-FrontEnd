'use strict';

const API_KEY = 'c17487f1a29e86d7c702d4b8a30176c6';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
const HIST_KEY = 'skycast_history_v3';

const $ = id => document.getElementById(id);
let currentUnit = 'C';
let lastFetchedData = null;

// Core Fetch Logic
async function fetchWeather(query, isCoords = false) {
    const url = isCoords 
        ? `${BASE_URL}?lat=${query.lat}&lon=${query.lon}&appid=${API_KEY}&units=metric`
        : `${BASE_URL}?q=${encodeURIComponent(query)}&appid=${API_KEY}&units=metric`;

    setLoading(true);
    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('Location not found');
        lastFetchedData = await res.json();
        renderWeather();
        saveToHistory(lastFetchedData.name);
    } catch (err) {
        alert(err.message);
    } finally {
        setLoading(false);
    }
}

// Display Logic
function renderWeather() {
    if (!lastFetchedData) return;
    const data = lastFetchedData;

    // Unit Conversion
    const rawTemp = data.main.temp;
    const displayTemp = currentUnit === 'C' ? rawTemp : (rawTemp * 9/5 + 32);
    const feelsLike = currentUnit === 'C' ? data.main.feels_like : (data.main.feels_like * 9/5 + 32);

    $('dispCity').textContent = `${data.name}, ${data.sys.country}`;
    $('dispTemp').textContent = Math.round(displayTemp);
    $('dispUnit').textContent = `°${currentUnit}`;
    $('dispCond').textContent = data.weather[0].description;
    $('dispFeels').textContent = `Feels like ${Math.round(feelsLike)}°${currentUnit}`;
    $('dispHumidity').textContent = `${data.main.humidity}%`;
    $('dispWind').textContent = `${Math.round(data.wind.speed * 3.6)} km/h`;
    $('dispIcon').src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
    
    updateClock(data.timezone);
    
    // Smooth Transition
    $('weatherDisplay').style.display = 'none';
    setTimeout(() => { $('weatherDisplay').style.display = 'block'; }, 10);
}

function updateClock(offset) {
    const tick = () => {
        const d = new Date(new Date().getTime() + offset * 1000);
        const hh = d.getUTCHours();
        const mm = String(d.getUTCMinutes()).padStart(2, '0');
        $('dispTime').textContent = `${hh % 12 || 12}:${mm} ${hh >= 12 ? 'PM' : 'AM'}`;
    };
    tick();
}

// History Management
function saveToHistory(city) {
    let history = JSON.parse(localStorage.getItem(HIST_KEY) || '[]');
    history = [city, ...history.filter(c => c !== city)].slice(0, 6);
    localStorage.setItem(HIST_KEY, JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    const history = JSON.parse(localStorage.getItem(HIST_KEY) || '[]');
    const list = $('histList');
    $('histSection').style.display = history.length ? 'block' : 'none';
    list.innerHTML = '';
    history.forEach(city => {
        const btn = document.createElement('button');
        btn.className = 'hist-chip';
        btn.textContent = city;
        btn.onclick = () => fetchWeather(city);
        list.appendChild(btn);
    });
}

function setLoading(on) {
    $('loader').style.display = on ? 'flex' : 'none';
    if (on) $('weatherDisplay').style.display = 'none';
}

// Event Listeners
$('searchBtn').onclick = () => fetchWeather($('cityInput').value);
$('cityInput').onkeypress = (e) => { if (e.key === 'Enter') fetchWeather($('cityInput').value); };

$('locateBtn').onclick = () => {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(p => 
            fetchWeather({lat: p.coords.latitude, lon: p.coords.longitude}, true)
        );
    }
};

$('clearBtn').onclick = () => { localStorage.removeItem(HIST_KEY); renderHistory(); };

// Unit Toggle Actions
$('btnC').onclick = () => {
    currentUnit = 'C';
    $('btnC').classList.add('active');
    $('btnF').classList.remove('active');
    renderWeather();
};

$('btnF').onclick = () => {
    currentUnit = 'F';
    $('btnF').classList.add('active');
    $('btnC').classList.remove('active');
    renderWeather();
};

// Create Background Stars
const layer = $('starsLayer');
for (let i = 0; i < 40; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    s.style.width = s.style.height = Math.random() * 3 + 'px';
    s.style.top = Math.random() * 100 + '%';
    s.style.left = Math.random() * 100 + '%';
    s.style.animationDelay = Math.random() * 4 + 's';
    layer.appendChild(s);
}

// Initial Run
window.onload = renderHistory;