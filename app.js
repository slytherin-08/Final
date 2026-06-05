// Application State and Configuration
const config = {
    // Target Date: June 6th, 2026 at 00:00:00 Local Time
    targetDate: new Date('2026-06-06T00:45:00'),
    colors: {
        confetti: ['#ff69b4', '#ff1493', '#ffb7b2', '#ffdac1', '#e2f0cb', '#b5ead7', '#c7ceea', '#fccb05', '#00e5ff'],
        sparkle: ['#ffffff', '#fccb05', '#ff9a9e', '#fecfef', '#e2f0cb', '#00f0ff']
    }
};

// DOM Elements
const elements = {
    // Countdown Screen
    countdownScreen: document.getElementById('countdown-screen'),
    days: document.getElementById('days'),
    hours: document.getElementById('hours'),
    minutes: document.getElementById('minutes'),
    seconds: document.getElementById('seconds'),
    enterBtn: document.getElementById('enter-btn'),
    debugSkipBtn: document.getElementById('debug-skip-btn'),
    starsContainer: document.getElementById('stars-container'),

    // Celebration Screen
    celebrationScreen: document.getElementById('celebration-screen'),
    phase1: document.getElementById('celebration-phase-1'),
    phase2: document.getElementById('celebration-phase-2'),
    phase3: document.getElementById('celebration-phase-3'),
    continueBtn: document.getElementById('continue-btn'),
    envelopeContainer: document.getElementById('envelope-container'),
    waxStamp: document.getElementById('wax-stamp'),
    photoWrapper: document.getElementById('photo-wrapper'),
    finalWish: document.getElementById('final-wish'),
    canvas: document.getElementById('glitter-canvas'),
    candles: document.querySelectorAll('.candle'),
    wishesText: document.querySelector('.wishes-text'),
    fancyTitle: document.querySelector('.fancy-title'),
    balloonContainer: document.getElementById('balloon-container'),
    musicBtn: document.getElementById('music-btn'),
    musicOnIcon: document.getElementById('music-on-icon'),
    musicOffIcon: document.getElementById('music-off-icon'),
    resetBtn: document.getElementById('reset-btn'),
    audio: document.getElementById('birthday-music')
};

// Particle Engine Variables
let ctx = null;
let particles = [];
let animationFrameId = null;
let celebrationActive = false;
let mouse = { x: 0, y: 0, active: false };
let balloonInterval = null;

// Initialize Webpage
document.addEventListener('DOMContentLoaded', () => {
    initStars();
    startCountdown();
    setupEventListeners();
});

// Setup Star Background
function initStars() {
    const starCount = 120;
    elements.starsContainer.innerHTML = '';
    for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.classList.add('star');
        
        // Random positioning
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        
        // Random sizing and animation delays
        const size = Math.random() * 2.5 + 0.5;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.animationDuration = `${Math.random() * 3 + 2}s`;
        star.style.animationDelay = `${Math.random() * 5}s`;
        
        elements.starsContainer.appendChild(star);
    }
}

// Countdown Logic
let countdownInterval = null;
function startCountdown() {
    function updateTimer() {
        const now = new Date();
        const difference = config.targetDate - now;

        if (difference <= 0) {
            clearInterval(countdownInterval);
            
            // Set all values to 00
            elements.days.textContent = '00';
            elements.hours.textContent = '00';
            elements.minutes.textContent = '00';
            elements.seconds.textContent = '00';
            
            // Enable and show the Enter button
            elements.enterBtn.classList.remove('hidden');
            elements.enterBtn.removeAttribute('disabled');
            return;
        }

        // Calculations for days, hours, minutes, and seconds
        const d = Math.floor(difference / (1000 * 60 * 60 * 24));
        const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((difference % (1000 * 60)) / 1000);

        // Format leading zero
        elements.days.textContent = String(d).padStart(2, '0');
        elements.hours.textContent = String(h).padStart(2, '0');
        elements.minutes.textContent = String(m).padStart(2, '0');
        elements.seconds.textContent = String(s).padStart(2, '0');
    }

    updateTimer();
    countdownInterval = setInterval(updateTimer, 1000);
}

// Event Handlers Setup
function setupEventListeners() {
    // Enter Celebration Button
    elements.enterBtn.addEventListener('click', enterCelebration);

    // Bypass Button for Testing
    elements.debugSkipBtn.addEventListener('click', enterCelebration);

    // Audio Playback Controls
    elements.musicBtn.addEventListener('click', toggleMusic);

    // Reset Experience Button
    elements.resetBtn.addEventListener('click', resetExperience);
    
    // Continue Button to Phase 2
    elements.continueBtn.addEventListener('click', transitionToPhotoPhase);

    // Wax Stamp Click to Open Letter
    elements.waxStamp.addEventListener('click', openLetter);

    // Candle Blow Out Interaction
    elements.candles.forEach(candle => {
        candle.addEventListener('click', blowOutCandle);
    });

    // Window resizing for Canvas
    window.addEventListener('resize', handleResize);
}

// Transition to Celebration Screen
function enterCelebration() {
    // Stop countdown intervals
    clearInterval(countdownInterval);

    // Switch screen classes
    elements.countdownScreen.classList.remove('active');
    elements.countdownScreen.classList.add('hidden');
    elements.celebrationScreen.classList.remove('hidden');
    elements.celebrationScreen.classList.add('active');

    // Trigger Audio Play (play from 4s to 52s)
    elements.audio.volume = 0.5;
    elements.audio.currentTime = 4;
    const playPromise = elements.audio.play();
    if (playPromise !== undefined) {
        playPromise.then(() => {
            elements.musicOnIcon.classList.remove('hidden');
            elements.musicOffIcon.classList.add('hidden');
            // Stop playback at 52 seconds
            const stopHandler = () => {
                if (elements.audio.currentTime >= 52) {
                    elements.audio.pause();
                    elements.audio.removeEventListener('timeupdate', stopHandler);
                }
            };
            elements.audio.addEventListener('timeupdate', stopHandler);
        }).catch(error => {
            console.log("Autoplay blocked. User interaction required for audio.");
        });
    }

    // Initialize Canvas Particle Engine
    initGlitterCanvas();
    celebrationActive = true;

    // Trigger Initial Sparks/Confetti Shower
    triggerGrandFinale();

    // Start balloon spawning loop (every 2.5s)
    balloonInterval = setInterval(spawnBalloon, 2000);
    // Immediately spawn a few balloons
    for (let i = 0; i < 6; i++) {
        setTimeout(spawnBalloon, i * 400);
    }

    // Set cursor interaction
    setupCursorTrail();
}

// Transition from Cake (Phase 1) to Photo (Phase 2)
function transitionToPhotoPhase() {
    elements.phase1.classList.add('hidden');
    elements.phase2.classList.remove('hidden');
    
    // Hide the continue button so only the photo/envelope is shown
    elements.continueBtn.classList.add('hidden');

    // Make sure photo wrapper is visible and envelope is hidden initially
    elements.photoWrapper.classList.remove('faded');
    elements.envelopeContainer.classList.add('hidden-envelope');

    // Trigger another massive explosion of confetti and glitters
    triggerGrandFinale();
    
    // Periodically spawn sparkles on the photo for extra magic
    const photoBurst = setInterval(() => {
        if (!celebrationActive || elements.phase2.classList.contains('hidden')) {
            clearInterval(photoBurst);
            return;
        }
        const w = window.innerWidth;
        const h = window.innerHeight;
        createSparkle(w * 0.5 + (Math.random() * 200 - 100), h * 0.5 + (Math.random() * 200 - 100), 8);
    }, 300);
    
    // Stop spawning sparkles after 4 seconds
    setTimeout(() => {
        clearInterval(photoBurst);
    }, 4000);

    // After 4.5 seconds, bring out the sealed envelope and fade the photo slightly
    setTimeout(() => {
        if (!celebrationActive || elements.phase2.classList.contains('hidden')) return;
        elements.photoWrapper.classList.add('faded');
        elements.envelopeContainer.classList.remove('hidden-envelope');
        
        // Burst glitters around the appearing envelope to attract attention
        const w = window.innerWidth;
        const h = window.innerHeight;
        createSparkle(w * 0.5, h * 0.5, 25);
    }, 4500);
}

// Open the letter (Phase 3) when stamp is clicked
function openLetter() {
    // Sparkle burst at the stamp position
    const rect = elements.waxStamp.getBoundingClientRect();
    createSparkle(rect.left + rect.width / 2, rect.top + rect.height / 2, 30);
    
    // Animate stamp clicking (envelope fades out)
    elements.envelopeContainer.classList.add('hidden-envelope');
    
    setTimeout(() => {
        elements.phase2.classList.add('hidden');
        elements.phase3.classList.remove('hidden');
        
        // Massive burst of confetti and glitters as the letter is revealed!
        triggerGrandFinale();
        
        // Set up the final wish reveal scroll check
        setupFinalWishReveal();
    }, 800);
}

// Scroll / Timeout handler for the final wish card
function setupFinalWishReveal() {
    elements.finalWish.classList.add('hidden');
    let revealed = false;
    
    function checkScroll() {
        if (revealed) return;
        const container = elements.phase3;
        const scrollHeight = container.scrollHeight;
        const scrollTop = container.scrollTop;
        const clientHeight = container.clientHeight;
        
        // If scrolled within 100px of bottom
        if (scrollHeight - scrollTop - clientHeight < 100) {
            revealFinalWish();
        }
    }
    
    function revealFinalWish() {
        revealed = true;
        elements.phase3.removeEventListener('scroll', checkScroll);
        elements.finalWish.classList.remove('hidden');
        
        // Burst stars and glitters on final wish card
        const rect = elements.finalWish.getBoundingClientRect();
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight - 150; // approximate center of card viewport
        createSparkle(cx, cy, 35);
        
        // Continuous light sparkles on final card
        const interval = setInterval(() => {
            if (!celebrationActive || elements.phase3.classList.contains('hidden')) {
                clearInterval(interval);
                return;
            }
            createSparkle(cx + (Math.random() * 200 - 100), cy + (Math.random() * 100 - 50), 5);
        }, 300);
        
        setTimeout(() => clearInterval(interval), 4000);
    }
    
    elements.phase3.addEventListener('scroll', checkScroll);
    
    // Fallback: automatically reveal after 15 seconds of opening letter
    setTimeout(() => {
        if (!revealed && celebrationActive && !elements.phase3.classList.contains('hidden')) {
            revealFinalWish();
        }
    }, 15000);
}

// Toggle Audio Playback
function toggleMusic() {
    if (elements.audio.paused) {
        elements.audio.play();
        elements.musicOnIcon.classList.remove('hidden');
        elements.musicOffIcon.classList.add('hidden');
    } else {
        elements.audio.pause();
        elements.musicOnIcon.classList.add('hidden');
        elements.musicOffIcon.classList.remove('hidden');
    }
}

// Canvas Initialization
function initGlitterCanvas() {
    ctx = elements.canvas.getContext('2d');
    handleResize();
    animateParticles();
}

function handleResize() {
    if (elements.canvas) {
        elements.canvas.width = window.innerWidth;
        elements.canvas.height = window.innerHeight;
    }
}

// Cursor Trail setup
function setupCursorTrail() {
    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
        mouse.active = true;

        // Generate tiny glitters on move
        if (celebrationActive && Math.random() < 0.35) {
            createSparkle(mouse.x, mouse.y, 1);
        }
    });

    window.addEventListener('mouseleave', () => {
        mouse.active = false;
    });

    // Mobile touch tracking
    window.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            mouse.x = e.touches[0].clientX;
            mouse.y = e.touches[0].clientY;
            if (celebrationActive && Math.random() < 0.35) {
                createSparkle(mouse.x, mouse.y, 1);
            }
        }
    });
}

// Base Particle Class
class Particle {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type; // 'confetti' or 'sparkle' or 'smoke'
        
        // Motion vectors
        if (type === 'confetti') {
            this.size = Math.random() * 8 + 6;
            this.width = this.size;
            this.height = Math.random() * 4 + this.size;
            this.color = config.colors.confetti[Math.floor(Math.random() * config.colors.confetti.length)];
            this.vx = Math.random() * 4 - 2;
            this.vy = Math.random() * 4 + 2; // Falls downward
            this.rotation = Math.random() * 360;
            this.rotationSpeed = Math.random() * 4 - 2;
            this.opacity = 1;
            this.decay = 0; // Confetti doesn't decay fast, it falls offscreen
        } else if (type === 'sparkle') {
            this.size = Math.random() * 3 + 1.5;
            this.color = config.colors.sparkle[Math.floor(Math.random() * config.colors.sparkle.length)];
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4 + 1;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed - 1; // Slightly upward initial burst
            this.opacity = 1;
            this.decay = Math.random() * 0.02 + 0.01;
            this.gravity = 0.05;
        } else if (type === 'smoke') {
            this.size = Math.random() * 4 + 2;
            this.color = 'rgba(200, 200, 200, 0.4)';
            this.vx = Math.random() * 0.8 - 0.4;
            this.vy = -(Math.random() * 1 + 0.5); // Rises up
            this.opacity = 0.6;
            this.decay = Math.random() * 0.015 + 0.01;
        }
    }

    update() {
        if (this.type === 'confetti') {
            this.x += this.vx;
            this.y += this.vy;
            // Wobble effect
            this.vx += Math.sin(this.y / 20) * 0.05;
            this.rotation += this.rotationSpeed;
        } else if (this.type === 'sparkle') {
            this.x += this.vx;
            this.y += this.vy;
            this.vy += this.gravity; // Gravity pull
            this.opacity -= this.decay;
        } else if (this.type === 'smoke') {
            this.x += this.vx;
            this.y += this.vy;
            this.size += 0.08; // Swells as it rises
            this.opacity -= this.decay;
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        
        if (this.type === 'confetti') {
            ctx.translate(this.x, this.y);
            ctx.rotate((this.rotation * Math.PI) / 180);
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
        } else if (this.type === 'sparkle') {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            // Glowing star effect
            ctx.shadowBlur = 8;
            ctx.shadowColor = this.color;
            ctx.fill();
        } else if (this.type === 'smoke') {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
        
        ctx.restore();
    }
}

// Spawn sparkles
function createSparkle(x, y, count = 10) {
    for (let i = 0; i < count; i++) {
        particles.push(new Particle(x, y, 'sparkle'));
    }
}

// Particle Rendering Loop
function animateParticles() {
    if (!celebrationActive) return;
    
    ctx.clearRect(0, 0, elements.canvas.width, elements.canvas.height);

    // Keep generating light ambient falling confetti
    if (particles.filter(p => p.type === 'confetti').length < 60 && Math.random() < 0.15) {
        particles.push(new Particle(Math.random() * elements.canvas.width, -20, 'confetti'));
    }

    // Update and draw particles
    for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.update();
        p.draw();

        // Remove dead particles (fade out or offscreen)
        if (p.opacity <= 0 || p.y > elements.canvas.height + 30 || p.x < -30 || p.x > elements.canvas.width + 30) {
            particles.splice(i, 1);
        }
    }

    animationFrameId = requestAnimationFrame(animateParticles);
}

// Blow Out Single Candle
function blowOutCandle(e) {
    const candle = e.currentTarget;
    if (candle.classList.contains('extinguished')) return;

    candle.classList.add('extinguished');
    
    // Position of flame relative to window (approximate for sparkle generation)
    const rect = candle.getBoundingClientRect();
    const flameX = rect.left + rect.width / 2;
    const flameY = rect.top;

    // Create smoke and light sparkles at extinguished flame location
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            particles.push(new Particle(flameX, flameY, 'smoke'));
        }, i * 50);
    }
    
    // Sparkle burst
    createSparkle(flameX, flameY, 20);

    // Check if all candles are blown out
    const activeCandles = document.querySelectorAll('.candle:not(.extinguished)');
    if (activeCandles.length === 0) {
        // Trigger grand celebration sequence
        triggerGrandFinale();
        
        // Update greeting card UI with dynamic message
        elements.fancyTitle.textContent = "Make a Wish! 🎂✨";
        elements.wishesText.innerHTML = "All candles are blown out! May your special year be filled with stellar moments, boundless joy, and stellar achievements. Keep shining bright! 🥳💖";
    }
}

// Grand Celebration Burst (Confetti & Sparkle Explosions)
function triggerGrandFinale() {
    const w = window.innerWidth;
    const h = window.innerHeight;

    // Burst confetti from multiple locations
    const points = [
        { x: w * 0.25, y: h },
        { x: w * 0.75, y: h },
        { x: w * 0.5, y: h * 0.6 } // Center cake position
    ];

    points.forEach((pt, idx) => {
        setTimeout(() => {
            // Explode confetti upwards
            for (let i = 0; i < 40; i++) {
                const p = new Particle(pt.x, pt.y, 'confetti');
                p.vy = -(Math.random() * 12 + 6); // Upward push
                p.vx = Math.random() * 10 - 5;
                particles.push(p);
            }
            // Explode sparkles
            createSparkle(pt.x, pt.y - 15, 30);
        }, idx * 250);
    });

    // Spawn bunch of balloons
    for (let i = 0; i < 8; i++) {
        setTimeout(spawnBalloon, i * 200);
    }
}

// Balloon Spawning Logic
function spawnBalloon() {
    if (!celebrationActive) return;

    const balloon = document.createElement('div');
    balloon.classList.add('balloon');

    // Random styling properties
    const colors = ['#ff7675', '#74b9ff', '#55efc4', '#ffeaa7', '#a29bfe', '#fd79a8', '#00cec9', '#fab1a0'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    balloon.style.background = randomColor;
    balloon.style.color = randomColor; // For string pseudo element color context if needed
    
    // Size scale
    const scale = Math.random() * 0.4 + 0.8; // 0.8 to 1.2
    balloon.style.transform = `scale(${scale})`;

    // Position coordinate vars for keyframe path
    const startX = `${Math.random() * 90 + 5}%`;
    const endX = `${parseFloat(startX) + (Math.random() * 20 - 10)}%`;
    const swayDeg = `${Math.random() * 30 - 15}deg`;

    balloon.style.setProperty('--start-x', startX);
    balloon.style.setProperty('--end-x', endX);
    balloon.style.setProperty('--sway-deg', swayDeg);

    // Speed variation
    const duration = `${Math.random() * 6 + 9}s`; // 9s to 15s
    balloon.style.animationDuration = duration;

    // Balloon String
    const string = document.createElement('div');
    string.classList.add('balloon-string');
    balloon.appendChild(string);

    elements.balloonContainer.appendChild(balloon);

    // Garbage collector for elements
    balloon.addEventListener('animationend', () => {
        balloon.remove();
    });
}

// Reset State to Countdown Screen
function resetExperience() {
    celebrationActive = false;
    cancelAnimationFrame(animationFrameId);
    clearInterval(balloonInterval);

    // Reset music
    elements.audio.pause();
    elements.audio.currentTime = 0;
    elements.musicOnIcon.classList.add('hidden');
    elements.musicOffIcon.classList.remove('hidden');

    // Clear canvas
    if (ctx) {
        ctx.clearRect(0, 0, elements.canvas.width, elements.canvas.height);
    }
    particles = [];

    // Reset balloons
    elements.balloonContainer.innerHTML = '';

    // Relight candles
    elements.candles.forEach(candle => {
        candle.classList.remove('extinguished');
    });

    // Reset wishes texts
    elements.fancyTitle.textContent = "Happy Birthday! 🎉";
    elements.wishesText.innerHTML = "May your day be filled with love, laughter, and endless magic. Click the candles to blow them out and make a wish!";

    // Reset Phase layout
    elements.phase1.classList.remove('hidden');
    elements.phase2.classList.add('hidden');
    elements.phase3.classList.add('hidden');
    elements.continueBtn.classList.remove('hidden');
    elements.photoWrapper.classList.remove('faded');
    elements.envelopeContainer.classList.add('hidden-envelope');
    elements.finalWish.classList.add('hidden');

    // Switch screen classes back to Countdown
    elements.celebrationScreen.classList.remove('active');
    elements.celebrationScreen.classList.add('hidden');
    elements.countdownScreen.classList.remove('hidden');
    elements.countdownScreen.classList.add('active');

    // Restart timer calculations
    startCountdown();
}
