// Coffee Brew Calculator - Main Application

// ==================== State Management ====================
const state = {
    coffee: 15,
    water: 225,
    ratio: 15,
    grindSize: 'medium-fine',
    roastLevel: 'medium',
    tempUnit: 'celsius',
    bloomTime: 30,
    brewTime: 210,
    brewTimeRemaining: 210
};

// ==================== DOM Elements ====================
const elements = {
    // Ratio Calculator
    ratioSelect: document.getElementById('ratio'),
    coffeeInput: document.getElementById('coffeeInput'),
    waterInput: document.getElementById('waterInput'),
    
    // Grind Size
    grindBtns: document.querySelectorAll('.grind-btn'),
    
    // Roast Type
    roastBtns: document.querySelectorAll('.roast-btn'),
    
    // Temperature
    tempRange: document.getElementById('tempRange'),
    tempRangeF: document.getElementById('tempRangeF'),
    celsiusBtn: document.getElementById('celsiusBtn'),
    fahrenheitBtn: document.getElementById('fahrenheitBtn'),
    
    // Bloom
    bloomWater: document.getElementById('bloomWater'),
    bloomTimer: document.getElementById('bloomTimer'),
    bloomTimerBtn: document.getElementById('bloomTimerBtn'),
    
    // Brew Timer
    brewMinutes: document.getElementById('brewMinutes'),
    brewSeconds: document.getElementById('brewSeconds'),
    brewStartBtn: document.getElementById('brewStartBtn'),
    brewResetBtn: document.getElementById('brewResetBtn'),
    progressFill: document.getElementById('progressFill'),
    presetBtns: document.querySelectorAll('.preset-btn'),
    
    // Summary
    summaryCoffee: document.getElementById('summaryCoffee'),
    summaryWater: document.getElementById('summaryWater'),
    summaryGrind: document.getElementById('summaryGrind'),
    summaryTemp: document.getElementById('summaryTemp')
};

// ==================== Temperature Data ====================
const temperatureData = {
    light: { minC: 93, maxC: 96, minF: 200, maxF: 205 },
    medium: { minC: 91, maxC: 94, minF: 196, maxF: 201 },
    dark: { minC: 88, maxC: 91, minF: 190, maxF: 196 }
};

// ==================== Timer Variables ====================
let bloomInterval = null;
let brewInterval = null;
let isBrewTimerRunning = false;

// ==================== Utility Functions ====================
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return {
        minutes: mins.toString(),
        seconds: secs.toString().padStart(2, '0')
    };
}

function playNotification() {
    // Create a simple beep using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.value = 0.3;
    
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.2);
}

// ==================== Ratio Calculator ====================
function updateFromCoffee() {
    const coffeeValue = parseFloat(elements.coffeeInput.value);
    if (coffeeValue && coffeeValue > 0) {
        state.coffee = coffeeValue;
        state.water = Math.round(coffeeValue * state.ratio);
        elements.waterInput.value = state.water;
        updateBloomWater();
        updateSummary();
    }
}

function updateFromWater() {
    const waterValue = parseFloat(elements.waterInput.value);
    if (waterValue && waterValue > 0) {
        state.water = waterValue;
        state.coffee = Math.round((waterValue / state.ratio) * 10) / 10;
        elements.coffeeInput.value = state.coffee;
        updateBloomWater();
        updateSummary();
    }
}

function updateRatio() {
    state.ratio = parseInt(elements.ratioSelect.value);
    // Recalculate water based on current coffee
    if (elements.coffeeInput.value) {
        updateFromCoffee();
    }
}

// ==================== Grind Size ====================
function selectGrind(grind) {
    state.grindSize = grind;
    elements.grindBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.grind === grind) {
            btn.classList.add('active');
        }
    });
    updateSummary();
}

// ==================== Roast Type ====================
function selectRoast(roast) {
    state.roastLevel = roast;
    elements.roastBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.roast === roast) {
            btn.classList.add('active');
        }
    });
    updateTemperature();
}

// ==================== Temperature ====================
function updateTemperature() {
    const temp = temperatureData[state.roastLevel];
    
    if (state.tempUnit === 'celsius') {
        elements.tempRange.textContent = `${temp.minC}-${temp.maxC}°C`;
        elements.tempRangeF.textContent = `(${temp.minF}-${temp.maxF}°F)`;
    } else {
        elements.tempRange.textContent = `${temp.minF}-${temp.maxF}°F`;
        elements.tempRangeF.textContent = `(${temp.minC}-${temp.maxC}°C)`;
    }
    updateSummary();
}

function toggleTempUnit(unit) {
    state.tempUnit = unit;
    
    if (unit === 'celsius') {
        elements.celsiusBtn.classList.add('active');
        elements.fahrenheitBtn.classList.remove('active');
    } else {
        elements.fahrenheitBtn.classList.add('active');
        elements.celsiusBtn.classList.remove('active');
    }
    updateTemperature();
}

// ==================== Bloom Timer ====================
function updateBloomWater() {
    const bloomWaterAmount = Math.round(state.coffee * 2);
    elements.bloomWater.textContent = `${bloomWaterAmount} ml`;
}

function startBloomTimer() {
    if (bloomInterval) {
        clearInterval(bloomInterval);
        bloomInterval = null;
        elements.bloomTimer.textContent = '30';
        elements.bloomTimerBtn.textContent = 'Start';
        elements.bloomTimerBtn.classList.remove('running');
        return;
    }
    
    let timeLeft = 30;
    elements.bloomTimer.textContent = timeLeft;
    elements.bloomTimerBtn.textContent = 'Stop';
    elements.bloomTimerBtn.classList.add('running');
    
    bloomInterval = setInterval(() => {
        timeLeft--;
        elements.bloomTimer.textContent = timeLeft;
        
        if (timeLeft <= 0) {
            clearInterval(bloomInterval);
            bloomInterval = null;
            elements.bloomTimer.textContent = '30';
            elements.bloomTimerBtn.textContent = 'Done!';
            elements.bloomTimerBtn.classList.remove('running');
            elements.bloomTimerBtn.classList.add('done');
            playNotification();
            
            // Reset after 3 seconds
            setTimeout(() => {
                elements.bloomTimerBtn.textContent = 'Start';
                elements.bloomTimerBtn.classList.remove('done');
            }, 3000);
        }
    }, 1000);
}

// ==================== Brew Timer ====================
function updateBrewTimerDisplay() {
    const time = formatTime(state.brewTimeRemaining);
    elements.brewMinutes.textContent = time.minutes;
    elements.brewSeconds.textContent = time.seconds;
}

function startBrewTimer() {
    if (isBrewTimerRunning) {
        // Pause
        clearInterval(brewInterval);
        isBrewTimerRunning = false;
        elements.brewStartBtn.textContent = 'Resume';
        elements.brewStartBtn.classList.remove('running');
        return;
    }
    
    // Start/Resume
    isBrewTimerRunning = true;
    elements.brewStartBtn.textContent = 'Pause';
    elements.brewStartBtn.classList.add('running');
    
    const totalTime = state.brewTime;
    
    brewInterval = setInterval(() => {
        state.brewTimeRemaining--;
        updateBrewTimerDisplay();
        
        // Update progress bar
        const progress = ((totalTime - state.brewTimeRemaining) / totalTime) * 100;
        elements.progressFill.style.width = `${progress}%`;
        
        if (state.brewTimeRemaining <= 0) {
            clearInterval(brewInterval);
            isBrewTimerRunning = false;
            elements.brewStartBtn.textContent = 'Done!';
            elements.brewStartBtn.classList.remove('running');
            playNotification();
            
            setTimeout(() => {
                resetBrewTimer();
            }, 2000);
        }
    }, 1000);
}

function resetBrewTimer() {
    clearInterval(brewInterval);
    isBrewTimerRunning = false;
    state.brewTimeRemaining = state.brewTime;
    updateBrewTimerDisplay();
    elements.progressFill.style.width = '0%';
    elements.brewStartBtn.textContent = 'Start';
    elements.brewStartBtn.classList.remove('running');
}

function setBrewPreset(seconds) {
    state.brewTime = seconds;
    state.brewTimeRemaining = seconds;
    updateBrewTimerDisplay();
    elements.progressFill.style.width = '0%';
    
    // Update active preset button
    elements.presetBtns.forEach(btn => {
        btn.classList.remove('active');
        if (parseInt(btn.dataset.time) === seconds) {
            btn.classList.add('active');
        }
    });
}

// ==================== Summary ====================
function updateSummary() {
    elements.summaryCoffee.textContent = `${state.coffee}g`;
    elements.summaryWater.textContent = `${state.water}ml`;
    elements.summaryGrind.textContent = state.grindSize.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join('-');
    
    const temp = temperatureData[state.roastLevel];
    if (state.tempUnit === 'celsius') {
        elements.summaryTemp.textContent = `${temp.minC}-${temp.maxC}°C`;
    } else {
        elements.summaryTemp.textContent = `${temp.minF}-${temp.maxF}°F`;
    }
}

// ==================== Event Listeners ====================
function initEventListeners() {
    // Ratio Calculator
    elements.coffeeInput.addEventListener('input', updateFromCoffee);
    elements.waterInput.addEventListener('input', updateFromWater);
    elements.ratioSelect.addEventListener('change', updateRatio);
    
    // Grind Size
    elements.grindBtns.forEach(btn => {
        btn.addEventListener('click', () => selectGrind(btn.dataset.grind));
    });
    
    // Roast Type
    elements.roastBtns.forEach(btn => {
        btn.addEventListener('click', () => selectRoast(btn.dataset.roast));
    });
    
    // Temperature
    elements.celsiusBtn.addEventListener('click', () => toggleTempUnit('celsius'));
    elements.fahrenheitBtn.addEventListener('click', () => toggleTempUnit('fahrenheit'));
    
    // Bloom Timer
    elements.bloomTimerBtn.addEventListener('click', startBloomTimer);
    
    // Brew Timer
    elements.brewStartBtn.addEventListener('click', startBrewTimer);
    elements.brewResetBtn.addEventListener('click', resetBrewTimer);
    elements.presetBtns.forEach(btn => {
        btn.addEventListener('click', () => setBrewPreset(parseInt(btn.dataset.time)));
    });
}

// ==================== Initialization ====================
function init() {
    // Set default values
    elements.coffeeInput.value = state.coffee;
    elements.waterInput.value = state.water;
    
    // Initialize displays
    updateBloomWater();
    updateBrewTimerDisplay();
    updateTemperature();
    updateSummary();
    
    // Set up event listeners
    initEventListeners();
    
    console.log('☕ Coffee Brew Calculator initialized!');
}

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', init);