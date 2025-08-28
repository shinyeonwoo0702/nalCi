// Weather Application JavaScript

class WeatherApp {
    constructor() {
        this.currentCity = null;
        this.init();
    }

    init() {
        this.initializeEventListeners();
        this.updateCurrentTime();
        this.startClock();
    }

    initializeEventListeners() {
        const citySelect = document.getElementById('citySelect');
        if (citySelect) {
            citySelect.addEventListener('change', (e) => {
                const selectedCity = e.target.value;
                if (selectedCity) {
                    this.fetchWeatherData(selectedCity);
                } else {
                    this.hideWeatherInfo();
                }
            });
        }
    }

    async fetchWeatherData(city) {
        this.currentCity = city;
        this.showLoadingState();
        this.hideErrorState();
        this.hideWeatherInfo();

        try {
            const response = await fetch(`/api/weather/${encodeURIComponent(city)}`);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error);
            }
            
            this.displayWeatherData(data);
            this.hideLoadingState();
            this.showWeatherInfo();
            
        } catch (error) {
            console.error('Error fetching weather data:', error);
            this.hideLoadingState();
            this.showErrorState(error.message);
        }
    }

    displayWeatherData(data) {
        // Update city name and timestamp
        this.updateElement('cityName', data.city);
        this.updateElement('updateTime', `마지막 업데이트: ${data.update_time}`);
        
        // Update main weather info
        this.updateElement('temperature', data.temperature || '정보없음');
        this.updateElement('weatherCondition', this.getWeatherCondition(data));
        
        // Update weather details
        this.updateElement('humidity', data.humidity || '정보없음');
        this.updateElement('windSpeed', data.wind_speed || '정보없음');
        this.updateElement('precipitation', data.precipitation || '정보없음');
        this.updateElement('skyCondition', data.sky_condition || '정보없음');
        
        // Update weather icon
        this.updateWeatherIcon(data);
        
        // Add entrance animation
        this.animateWeatherCard();
    }

    getWeatherCondition(data) {
        if (data.precipitation && data.precipitation !== '없음' && data.precipitation !== '정보없음') {
            return data.precipitation;
        }
        return data.sky_condition || '정보없음';
    }

    updateWeatherIcon(data) {
        const iconElement = document.getElementById('weatherIcon');
        if (!iconElement) return;

        let iconClass = 'fas fa-question-circle';
        
        // Determine icon based on precipitation and sky condition
        if (data.precipitation && data.precipitation !== '없음' && data.precipitation !== '정보없음') {
            switch (data.precipitation) {
                case '비':
                    iconClass = 'fas fa-cloud-rain';
                    break;
                case '눈':
                    iconClass = 'fas fa-snowflake';
                    break;
                case '비/눈':
                    iconClass = 'fas fa-cloud-meatball';
                    break;
                case '소나기':
                    iconClass = 'fas fa-cloud-showers-heavy';
                    break;
                default:
                    iconClass = 'fas fa-cloud-rain';
            }
        } else {
            switch (data.sky_condition) {
                case '맑음':
                    iconClass = 'fas fa-sun';
                    break;
                case '구름많음':
                    iconClass = 'fas fa-cloud-sun';
                    break;
                case '흐림':
                    iconClass = 'fas fa-cloud';
                    break;
                default:
                    iconClass = 'fas fa-cloud';
            }
        }
        
        iconElement.className = `weather-main-icon ${iconClass}`;
    }

    updateElement(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            element.textContent = value;
        }
    }

    showLoadingState() {
        const loadingState = document.getElementById('loadingState');
        if (loadingState) {
            loadingState.style.display = 'block';
        }
    }

    hideLoadingState() {
        const loadingState = document.getElementById('loadingState');
        if (loadingState) {
            loadingState.style.display = 'none';
        }
    }

    showWeatherInfo() {
        const weatherInfo = document.getElementById('weatherInfo');
        if (weatherInfo) {
            weatherInfo.style.display = 'block';
        }
    }

    hideWeatherInfo() {
        const weatherInfo = document.getElementById('weatherInfo');
        if (weatherInfo) {
            weatherInfo.style.display = 'none';
        }
    }

    showErrorState(message) {
        const errorState = document.getElementById('errorState');
        const errorMessage = document.getElementById('errorMessage');
        
        if (errorState) {
            errorState.style.display = 'block';
        }
        
        if (errorMessage) {
            errorMessage.textContent = message || '날씨 정보를 불러올 수 없습니다.';
        }
    }

    hideErrorState() {
        const errorState = document.getElementById('errorState');
        if (errorState) {
            errorState.style.display = 'none';
        }
    }

    animateWeatherCard() {
        const weatherCard = document.querySelector('.weather-main-card');
        if (weatherCard) {
            weatherCard.style.animation = 'none';
            weatherCard.offsetHeight; // Trigger reflow
            weatherCard.style.animation = 'slideInUp 0.6s ease-out';
        }
    }

    updateCurrentTime() {
        const now = new Date();
        const timeString = now.toLocaleString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        const timeElement = document.getElementById('currentTime');
        if (timeElement) {
            timeElement.textContent = timeString;
        }
    }

    startClock() {
        this.updateCurrentTime();
        setInterval(() => {
            this.updateCurrentTime();
        }, 1000);
    }
}

// Global function for retry button
function retryWeatherFetch() {
    if (window.weatherApp && window.weatherApp.currentCity) {
        window.weatherApp.fetchWeatherData(window.weatherApp.currentCity);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.weatherApp = new WeatherApp();
});

// Add some interactive effects
document.addEventListener('DOMContentLoaded', () => {
    // Add hover effects to weather detail cards
    const detailCards = document.querySelectorAll('.weather-detail-card');
    detailCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Add click animation to city selector
    const citySelect = document.getElementById('citySelect');
    if (citySelect) {
        citySelect.addEventListener('focus', function() {
            this.parentElement.parentElement.style.transform = 'scale(1.02)';
        });
        
        citySelect.addEventListener('blur', function() {
            this.parentElement.parentElement.style.transform = 'scale(1)';
        });
    }
});

// Add keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Escape key to clear selection
    if (e.key === 'Escape') {
        const citySelect = document.getElementById('citySelect');
        if (citySelect) {
            citySelect.value = '';
            citySelect.dispatchEvent(new Event('change'));
        }
    }
    
    // R key to retry (if error state is visible)
    if (e.key === 'r' || e.key === 'R') {
        const errorState = document.getElementById('errorState');
        if (errorState && errorState.style.display !== 'none') {
            retryWeatherFetch();
        }
    }
});

// Add touch gestures for mobile
let touchStartY = 0;
let touchEndY = 0;

document.addEventListener('touchstart', (e) => {
    touchStartY = e.changedTouches[0].screenY;
});

document.addEventListener('touchend', (e) => {
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
});

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartY - touchEndY;
    
    // Swipe up to refresh if weather info is visible
    if (diff > swipeThreshold) {
        const weatherInfo = document.getElementById('weatherInfo');
        if (weatherInfo && weatherInfo.style.display !== 'none' && window.weatherApp && window.weatherApp.currentCity) {
            window.weatherApp.fetchWeatherData(window.weatherApp.currentCity);
        }
    }
}

// Add auto-refresh functionality (every 10 minutes)
setInterval(() => {
    if (window.weatherApp && window.weatherApp.currentCity) {
        console.log('Auto-refreshing weather data...');
        window.weatherApp.fetchWeatherData(window.weatherApp.currentCity);
    }
}, 10 * 60 * 1000); // 10 minutes

// Add smooth scrolling for better UX
function smoothScrollTo(element) {
    element.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
    });
}

// Performance optimization: Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Add window resize handler for responsive adjustments
window.addEventListener('resize', debounce(() => {
    // Handle responsive layout adjustments if needed
    const weatherCards = document.querySelectorAll('.weather-detail-card');
    weatherCards.forEach(card => {
        card.style.transition = 'all 0.3s ease';
    });
}, 250));
