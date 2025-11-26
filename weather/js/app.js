// Khai báo hằng số
const API_KEY = '7c2e5600c0ea01d382ea974bd6567f2e';
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
const FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';
const MAX_HISTORY = 5; 

// Khai báo các phần tử DOM
const cityInput = document.getElementById('city-input');
const searchButton = document.getElementById('search-button');
const themeToggle = document.getElementById('theme-toggle');

const loadingState = document.getElementById('loading-state');
const errorState = document.getElementById('error-state');
const weatherData = document.getElementById('weather-data');
const historyList = document.getElementById('history-list');
const forecastList = document.getElementById('forecast-list');

// ⭐️ KHAI BÁO MỚI: Input số ngày dự báo
const forecastDaysInput = document.getElementById('forecast-days');


/**
 * Quản lý hiển thị các trạng thái (Loading, Error, Data).
 */
function displayState(state) {
    // Ẩn các trạng thái lỗi/loading/data
    loadingState.classList.add('hidden');
    errorState.classList.add('hidden');
    weatherData.classList.add('hidden');
    
    // ⭐️ SỬA LỖI XUNG ĐỘT: Chỉ xóa dự báo khi chuyển sang trạng thái KHỞI ĐỘNG/LỖI/LOADING
    if (state !== 'data') {
        forecastList.innerHTML = ''; 
        // Đặt lại tiêu đề dự báo mặc định
        if (document.querySelector('.forecast-section h3')) {
            document.querySelector('.forecast-section h3').textContent = `Dự báo 5 ngày tới`;
        }
    }
    
    if (state === 'loading') {
        loadingState.classList.remove('hidden');
    } else if (state === 'error') {
        errorState.classList.remove('hidden');
    } 
    // Trạng thái 'data' sẽ được gọi riêng từ fetchWeather
}

/**
 * Cập nhật DOM với dữ liệu thời tiết hiện tại.
 */
function updateUI(data) {
    document.getElementById('city-name').textContent = data.name || 'Không xác định';
    
    document.getElementById('temperature').innerHTML = `${Math.round(data.main.temp)}&deg;C`;

    const description = data.weather[0]?.description || 'Không rõ';
    document.getElementById('weather-description').textContent = description.charAt(0).toUpperCase() + description.slice(1);
    
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    
    const windSpeedKmH = (data.wind.speed * 3.6).toFixed(1); 
    document.getElementById('wind-speed').textContent = `${windSpeedKmH} km/h`;
}

// --- LOGIC DỰ BÁO ---
function processAndDisplayForecast(data) {
    const dailyForecasts = {};
    forecastList.innerHTML = ''; // Làm sạch trước khi tạo

    // ⭐️ LẤY GIÁ TRỊ TỪ INPUT VÀ ĐẢM BẢO KHÔNG VƯỢT QUÁ GIỚI HẠN
    let selectedDays = parseInt(forecastDaysInput.value);
    if (isNaN(selectedDays) || selectedDays < 1 || selectedDays > 5) {
        selectedDays = 5; // Mặc định là 5
        forecastDaysInput.value = 5;
    }

    data.list.forEach(item => {
        const date = item.dt_txt.split(' ')[0]; 

        // SỬA LỖI LỌC: Lấy bản ghi đầu tiên của mỗi ngày
        if (!dailyForecasts[date]) { 
            dailyForecasts[date] = {
                temp: item.main.temp,
                description: item.weather[0].description,
                icon: item.weather[0].icon,
                date: new Date(item.dt * 1000).toLocaleDateString('vi-VN', { weekday: 'short', day: 'numeric', month: 'numeric' }) 
            };
        }
    });

    // ⭐️ GIỚI HẠN HIỂN THỊ DỰA TRÊN SỐ NGÀY ĐƯỢC CHỌN
    const forecastsArray = Object.values(dailyForecasts).slice(0, selectedDays); 

    if (forecastsArray.length === 0) {
        forecastList.innerHTML = `<p class="error-msg">Không thể lọc dữ liệu dự báo hợp lệ.</p>`;
        return; 
    }
    
    // ⭐️ Cập nhật tiêu đề hiển thị số ngày chính xác
    if (document.querySelector('.forecast-section h3')) {
        document.querySelector('.forecast-section h3').textContent = `Dự báo ${forecastsArray.length} ngày tới`;
    }
    
    // --- PHẦN TẠO THẺ ---
    forecastsArray.forEach(day => {
        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.innerHTML = `
            <h4>${day.date}</h4>
            <img src="https://openweathermap.org/img/wn/${day.icon}.png" alt="${day.description}" loading="lazy">
            <p class="forecast-temp">${Math.round(day.temp)}&deg;C</p>
            <p class="forecast-desc">${day.description}</p>
        `;
        forecastList.appendChild(card);
    });
}

async function fetchForecast(city) {
    const url = `${FORECAST_URL}?q=${city}&appid=${API_KEY}&units=metric&lang=vi`;
    try {
        const response = await fetch(url);
        if (response.ok) {
            const data = await response.json();
            processAndDisplayForecast(data);
        } else {
            console.error('Forecast data not available.');
            forecastList.innerHTML = `<p class="error-msg">Không thể tải dữ liệu dự báo.</p>`;
        }
    } catch (error) {
        console.error('Error fetching forecast:', error);
        forecastList.innerHTML = `<p class="error-msg">Lỗi mạng khi tải dự báo.</p>`;
    }
}


// --- LOGIC API CHÍNH (ĐÃ SỬA LỖI XUNG ĐỘT) ---
async function fetchWeather(city) {
    if (!city) return;

    displayState('loading'); // Bật loading và xóa nội dung cũ

    const url = `${BASE_URL}?q=${city}&appid=${API_KEY}&units=metric&lang=vi`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error('City not found or server error');
        }

        const data = await response.json();
        
        updateUI(data); 
        await fetchForecast(city); 
        
        // ⭐️ SỬA LỖI: Chỉ hiện weatherData (không gọi displayState('data') để tránh xóa forecastList)
        weatherData.classList.remove('hidden'); 
        loadingState.classList.add('hidden');

    } catch (error) {
        console.error('Error fetching weather:', error);
        displayState('error'); // Bật trạng thái lỗi
    }
}


// --- LOGIC LỊCH SỬ & DARK MODE ---
function loadHistory() {
    const history = JSON.parse(localStorage.getItem('weatherHistory')) || [];
    historyList.innerHTML = ''; 

    history.forEach(city => {
        const button = document.createElement('button');
        button.className = 'history-btn';
        button.textContent = city;
        button.addEventListener('click', () => {
            cityInput.value = city;
            fetchWeather(city);
        });
        historyList.appendChild(button);
    });
}

function saveHistory(city) {
    let history = JSON.parse(localStorage.getItem('weatherHistory')) || [];
    history = history.filter(item => item.toLowerCase() !== city.toLowerCase());
    history.unshift(city);

    if (history.length > MAX_HISTORY) {
        history.pop();
    }

    localStorage.setItem('weatherHistory', JSON.stringify(history));
    loadHistory(); 
}

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
    }
}


// --- KHỞI TẠO VÀ XỬ LÝ SỰ KIỆN ---
function handleSearch() {
    const city = cityInput.value.trim();
    if (city) {
        fetchWeather(city);
        saveHistory(city); 
    } else {
        alert('Vui lòng nhập tên thành phố.');
    }
}

searchButton.addEventListener('click', handleSearch);

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});

themeToggle.addEventListener('click', toggleTheme);

// ⭐️ SỰ KIỆN MỚI: Thay đổi số ngày dự báo
if (forecastDaysInput) {
    forecastDaysInput.addEventListener('change', (e) => {
        const currentCity = cityInput.value.trim();
        // Chỉ gọi lại dự báo nếu đã có dữ liệu thời tiết được hiển thị
        if (currentCity && !weatherData.classList.contains('hidden')) {
            fetchForecast(currentCity); 
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    displayState('clear');
    loadTheme();
    loadHistory(); 
});