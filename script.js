// Navigation functionality
document.addEventListener('DOMContentLoaded', function() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');
    
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.section;
            
            // Remove active class from all buttons and sections
            navBtns.forEach(b => b.classList.remove('active'));
            sections.forEach(s => s.classList.remove('active'));
            
            // Stop background music when switching sections
            if (sounds.meditation && !sounds.meditation.paused) {
                sounds.meditation.pause();
            }
            if (sounds.quotes && !sounds.quotes.paused) {
                sounds.quotes.pause();
            }
            if (sounds.breathing && !sounds.breathing.paused) {
                sounds.breathing.pause();
            }
            
            // Remove meditation background from body
            document.body.classList.remove('meditation-active');
            
            // Add active class to clicked button and corresponding section
            btn.classList.add('active');
            

            
            document.getElementById(target).classList.add('active');
            
            // Start breathing music if breathing section is active
            if (target === 'breathing') {
                sounds.breathing.loop = true;
                sounds.breathing.volume = document.getElementById('volumeSlider').value / 100;
                sounds.breathing.play();
            }
            
            // Add meditation background if meditation section is active
            if (target === 'meditation') {
                const rect = btn.getBoundingClientRect();
                const x = ((rect.left + rect.width / 2) / window.innerWidth) * 100;
                const y = ((rect.top + rect.height / 2) / window.innerHeight) * 100;
                document.body.style.setProperty('--spread-x', x + '%');
                document.body.style.setProperty('--spread-y', y + '%');
                document.body.classList.add('meditation-active');
            }
            
            // Start inspiring music if quotes section is active
            if (target === 'quotes') {
                sounds.quotes.loop = true;
                sounds.quotes.volume = document.getElementById('volumeSlider').value / 100;
                sounds.quotes.play();
                
                // Read the current quote when entering quotes section
                setTimeout(() => {
                    readQuoteAloud();
                }, 1000);
            }
            
            // Trigger shuffle effect when Risk section is active
            if (target === 'risk') {
                setTimeout(() => {
                    shuffleBhojpuriIcons();
                }, 300);
            }
        });
    });
});

// Breathing Exercise
let breathingActive = false;
let breathingInterval;

// Voice instruction function (Only female voices)
function speakInstruction(text) {
    if ('speechSynthesis' in window) {
        // Ensure voices are loaded
        let voices = speechSynthesis.getVoices();
        
        // If voices not loaded yet, wait for them
        if (voices.length === 0) {
            speechSynthesis.addEventListener('voiceschanged', () => {
                speakInstruction(text);
            }, { once: true });
            return;
        }
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.7;
        utterance.pitch = 1.2;
        utterance.volume = 0.8; // Increased volume
        
        // Prioritize Hindi/Indian English female voices
        const hindiVoices = voices.filter(voice => {
            const name = voice.name.toLowerCase();
            const lang = voice.lang.toLowerCase();
            return (lang.includes('hi') || lang.includes('in') || name.includes('hindi') || name.includes('indian')) &&
                   (name.includes('female') || name.includes('veena') || name.includes('aditi'));
        });
        
        // Filter female voices
        const femaleVoices = voices.filter(voice => {
            const name = voice.name.toLowerCase();
            const isFemale = name.includes('female') || 
                           name.includes('veena') ||
                           name.includes('aditi') ||
                           name.includes('samantha') ||
                           name.includes('karen') ||
                           name.includes('susan') ||
                           name.includes('zira');
            
            const isMale = name.includes('male') ||
                          name.includes('david') ||
                          name.includes('daniel') ||
                          name.includes('mark') ||
                          name.includes('alex') ||
                          name.includes('tom');
            
            return isFemale && !isMale && voice.lang.includes('en');
        });
        
        // Use Hindi voice first, then female voice
        if (hindiVoices.length > 0) {
            utterance.voice = hindiVoices[0];
            utterance.lang = 'en-IN';
        } else if (femaleVoices.length > 0) {
            utterance.voice = femaleVoices[0];
            utterance.lang = 'en-IN';
        } else {
            const englishVoice = voices.find(voice => voice.lang.includes('en'));
            if (englishVoice) {
                utterance.voice = englishVoice;
                utterance.lang = 'en-IN';
                utterance.pitch = 1.3;
            }
        }
        
        speechSynthesis.speak(utterance);
    }
}

function startBreathing() {
    if (breathingActive) return;
    
    breathingActive = true;
    const circle = document.querySelector('.breathing-circle');
    const text = document.querySelector('.breathing-text');
    
    // Start with "Breathe In" after a small delay to ensure voice is ready
    setTimeout(() => {
        if (!breathingActive) return;
        text.textContent = 'Breathe In';
        speakInstruction('Breathe in');
        circle.classList.add('inhale');
    }, 500);
    
    // Set up the breathing cycle timing
    setTimeout(() => {
        if (!breathingActive) return;
        text.textContent = 'Hold';
        speakInstruction('Hold');
    }, 4500);
    
    setTimeout(() => {
        if (!breathingActive) return;
        text.textContent = 'Breathe Out';
        speakInstruction('Breathe out');
        circle.classList.remove('inhale');
    }, 6500);
    
    setTimeout(() => {
        if (!breathingActive) return;
        text.textContent = 'Hold';
        speakInstruction('Hold');
    }, 10500);
    
    // Continue with repeating cycles
    function breatheCycle() {
        if (!breathingActive) return;
        
        // Inhale phase
        text.textContent = 'Breathe In';
        speakInstruction('Breathe in');
        circle.classList.add('inhale');
        
        setTimeout(() => {
            if (!breathingActive) return;
            text.textContent = 'Hold';
            speakInstruction('Hold');
        }, 4000);
        
        setTimeout(() => {
            if (!breathingActive) return;
            text.textContent = 'Breathe Out';
            speakInstruction('Breathe out');
            circle.classList.remove('inhale');
        }, 6000);
        
        setTimeout(() => {
            if (!breathingActive) return;
            text.textContent = 'Hold';
            speakInstruction('Hold');
        }, 10000);
    }
    
    // Start repeating cycles after the first complete cycle
    breathingInterval = setInterval(breatheCycle, 12000);
}

function stopBreathing() {
    breathingActive = false;
    clearInterval(breathingInterval);
    speechSynthesis.cancel(); // Stop any ongoing voice instructions
    document.querySelector('.breathing-circle').classList.remove('inhale');
    document.querySelector('.breathing-text').textContent = 'Click to Start';
}

// Meditation Timer
let meditationTimer;
let meditationTime = 0;
let meditationActive = false;

function setMeditationTime(minutes) {
    if (!meditationActive) {
        meditationTime = minutes * 60;
        updateTimerDisplay();
        // Update slider to match button selection
        document.getElementById('timerSlider').value = minutes;
        document.getElementById('timerValue').textContent = minutes + ' min';
    }
}

function setCustomTimer(minutes) {
    if (!meditationActive) {
        meditationTime = minutes * 60;
        updateTimerDisplay();
        document.getElementById('timerValue').textContent = minutes + ' min';
    }
}

function adjustTimer(change) {
    if (!meditationActive) {
        const slider = document.getElementById('timerSlider');
        let newValue = parseInt(slider.value) + change;
        
        if (newValue >= 1 && newValue <= 60) {
            slider.value = newValue;
            setCustomTimer(newValue);
        }
    }
}

function updateTimerDisplay() {
    const minutes = Math.floor(meditationTime / 60);
    const seconds = meditationTime % 60;
    document.getElementById('timerDisplay').textContent = 
        `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

function startMeditation() {
    if (meditationActive || meditationTime === 0) return;
    
    meditationActive = true;
    
    // Start meditation music when timer starts
    sounds.meditation.loop = true;
    sounds.meditation.volume = document.getElementById('volumeSlider').value / 100;
    sounds.meditation.play();
    
    meditationTimer = setInterval(() => {
        meditationTime--;
        updateTimerDisplay();
        
        if (meditationTime === 0) {
            stopMeditation();
            alert('Meditation session complete! 🧘‍♀️');
        }
    }, 1000);
}

function pauseMeditation() {
    meditationActive = false;
    clearInterval(meditationTimer);
    
    // Pause meditation music when timer is paused
    if (sounds.meditation && !sounds.meditation.paused) {
        sounds.meditation.pause();
    }
}

function resetMeditation() {
    meditationActive = false;
    clearInterval(meditationTimer);
    meditationTime = 0;
    updateTimerDisplay();
    
    // Stop meditation music when timer is reset
    if (sounds.meditation && !sounds.meditation.paused) {
        sounds.meditation.pause();
        sounds.meditation.currentTime = 0;
    }
}

function stopMeditation() {
    pauseMeditation();
    resetMeditation();
}

// Ambient Sounds
const sounds = {
    rain: new Audio('Musics/rain-365610.mp3'),
    ocean: new Audio('Musics/ocean-waves-376898.mp3'),
    forest: new Audio('Musics/forestbirds-319791.mp3'),
    cricket: new Audio('Musics/cricket-chirping-383941.mp3'),
    meditation: new Audio('Musics/meditation-music-409195.mp3'),
    quotes: new Audio('Musics/inspiring-motivation-music-374880.mp3'),
    breathing: new Audio('Musics/just-relax-11157.mp3')
};

// Music tracks
const musicTracks = {
    softpop: new Audio('Musics/Relaxing_Music/6-Happy-Commercial-Piano(chosic.com).mp3'),
    instrumental: new Audio('Musics/Relaxing_Music/gentle-instrumental-1-322812.mp3'),
    lounge: new Audio('Musics/Relaxing_Music/lofi-chill-jazz-272869.mp3'),
    piano: new Audio('Musics/Relaxing_Music/barradeen-bedtime-after-a-coffee(chosic.com).mp3'),
    summer: new Audio('Musics/Relaxing_Music/summer-night-free-download-by-scandinavianz-amp-mehul-sharma-210856.mp3')
};

// Bhojpuri music tracks
const bhojpuriTracks = {
    folk: new Audio('Musics/Bhojpuri_musics/chalkata.mp3'),
    dance: new Audio('Musics/Bhojpuri_musics/manawa ke dude ho.mp3'),
    love: new Audio('Musics/Bhojpuri_musics/marad nhi maatha ke darad.mp3'),
    festival: new Audio('Musics/Bhojpuri_musics/Previous_Chalkata.mp3'),
    traditional: new Audio('Musics/Bhojpuri_musics/saj ke sawar ke jab aave lu.mp3')
};

let currentSound = null;

function toggleSound(soundName) {
    const btn = document.querySelector(`[onclick="toggleSound('${soundName}')"]`);
    
    if (currentSound && currentSound !== sounds[soundName]) {
        currentSound.pause();
        currentSound.currentTime = 0;
        document.querySelectorAll('.play-btn').forEach(b => {
            b.classList.remove('playing');
            b.textContent = 'Play';
        });
    }
    
    if (sounds[soundName].paused) {
        sounds[soundName].loop = true;
        sounds[soundName].play();
        currentSound = sounds[soundName];
        btn.classList.add('playing');
        btn.textContent = 'Stop';
    } else {
        sounds[soundName].pause();
        sounds[soundName].currentTime = 0;
        currentSound = null;
        btn.classList.remove('playing');
        btn.textContent = 'Play';
    }
}

function setVolume(value) {
    // Update volume for all sounds
    Object.values(sounds).forEach(sound => {
        sound.volume = value / 100;
    });
    
    // Update volume display
    document.getElementById('volumeValue').textContent = value + '%';
    
    // Store volume preference
    localStorage.setItem('relaxhub-volume', value);
}

// Music functions
let currentMusic = null;

function toggleMusic(musicName) {
    const btn = document.querySelector(`[onclick="toggleMusic('${musicName}')"]`);
    
    if (currentMusic && currentMusic !== musicTracks[musicName]) {
        currentMusic.pause();
        currentMusic.currentTime = 0;
        document.querySelectorAll('#music .play-btn').forEach(b => {
            b.classList.remove('playing');
            b.textContent = 'Play';
        });
    }
    
    if (musicTracks[musicName].paused) {
        musicTracks[musicName].loop = true;
        musicTracks[musicName].play();
        currentMusic = musicTracks[musicName];
        btn.classList.add('playing');
        btn.textContent = 'Stop';
    } else {
        musicTracks[musicName].pause();
        musicTracks[musicName].currentTime = 0;
        currentMusic = null;
        btn.classList.remove('playing');
        btn.textContent = 'Play';
    }
}

function setMusicVolume(value) {
    // Update volume for all music tracks
    Object.values(musicTracks).forEach(track => {
        track.volume = value / 100;
    });
    
    // Update volume display
    document.getElementById('musicVolumeValue').textContent = value + '%';
    
    // Store music volume preference
    localStorage.setItem('relaxhub-music-volume', value);
}

// Bhojpuri music functions
let currentBhojpuri = null;

function toggleBhojpuri(musicName) {
    const btn = document.querySelector(`[onclick="toggleBhojpuri('${musicName}')"]`);
    
    if (currentBhojpuri && currentBhojpuri !== bhojpuriTracks[musicName]) {
        currentBhojpuri.pause();
        currentBhojpuri.currentTime = 0;
        document.querySelectorAll('[onclick^="toggleBhojpuri"] .play-btn').forEach(b => {
            b.classList.remove('playing');
            b.textContent = 'Play';
        });
    }
    
    if (bhojpuriTracks[musicName].paused) {
        bhojpuriTracks[musicName].loop = true;
        bhojpuriTracks[musicName].play();
        currentBhojpuri = bhojpuriTracks[musicName];
        btn.classList.add('playing');
        btn.textContent = 'Stop';
    } else {
        bhojpuriTracks[musicName].pause();
        bhojpuriTracks[musicName].currentTime = 0;
        currentBhojpuri = null;
        btn.classList.remove('playing');
        btn.textContent = 'Play';
    }
}

function setBhojpuriVolume(value) {
    // Update volume for all Bhojpuri tracks
    Object.values(bhojpuriTracks).forEach(track => {
        track.volume = value / 100;
    });
    
    // Update volume display
    document.getElementById('bhojpuriVolumeValue').textContent = value + '%';
    
    // Store Bhojpuri volume preference
    localStorage.setItem('relaxhub-bhojpuri-volume', value);
}

// Inspirational Quotes
const quotes = [
    { text: "The present moment is the only time over which we have dominion.", author: "Thích Nhất Hạnh" },
    { text: "Meditation is not evasion; it is a serene encounter with reality.", author: "Thích Nhất Hạnh" },
    { text: "Peace comes from within. Do not seek it without.", author: "Buddha" },
    { text: "The mind is everything. What you think you become.", author: "Buddha" },
    { text: "Wherever you are, be there totally.", author: "Eckhart Tolle" },
    { text: "The quieter you become, the more able you are to hear.", author: "Rumi" },
    { text: "Meditation is the tongue of the soul and the language of our spirit.", author: "Jeremy Taylor" },
    { text: "In the midst of movement and chaos, keep stillness inside of you.", author: "Deepak Chopra" },
    { text: "The goal of meditation isn't to control your thoughts, it's to stop letting them control you.", author: "Anonymous" },
    { text: "Breathe in peace, breathe out stress.", author: "Anonymous" }
];

let currentQuoteIndex = 0;

function displayQuote() {
    const quote = quotes[currentQuoteIndex];
    document.getElementById('currentQuote').textContent = `"${quote.text}"`;
    document.getElementById('quoteAuthor').textContent = `— ${quote.author}`;
}

function nextQuote() {
    currentQuoteIndex = (currentQuoteIndex + 1) % quotes.length;
    displayQuote();
    
    // Read the quote aloud
    readQuoteAloud();
}

function readQuoteAloud() {
    const quote = quotes[currentQuoteIndex];
    const fullText = `${quote.text}. By ${quote.author}`;
    
    // Stop any ongoing speech
    speechSynthesis.cancel();
    
    // Use the same female voice function
    speakQuote(fullText);
}

function speakQuote(text) {
    if ('speechSynthesis' in window) {
        // Ensure voices are loaded
        let voices = speechSynthesis.getVoices();
        
        if (voices.length === 0) {
            speechSynthesis.addEventListener('voiceschanged', () => {
                speakQuote(text);
            }, { once: true });
            return;
        }
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.8; // Slightly faster for quotes
        utterance.pitch = 1.2;
        utterance.volume = 0.7;
        
        // Prioritize Hindi/Indian English female voices for quotes
        const hindiVoices = voices.filter(voice => {
            const name = voice.name.toLowerCase();
            const lang = voice.lang.toLowerCase();
            return (lang.includes('hi') || lang.includes('in') || name.includes('hindi') || name.includes('indian')) &&
                   (name.includes('female') || name.includes('veena') || name.includes('aditi'));
        });
        
        // Filter female voices
        const femaleVoices = voices.filter(voice => {
            const name = voice.name.toLowerCase();
            const isFemale = name.includes('female') || 
                           name.includes('veena') ||
                           name.includes('aditi') ||
                           name.includes('samantha') ||
                           name.includes('karen') ||
                           name.includes('susan') ||
                           name.includes('zira');
            
            const isMale = name.includes('male') ||
                          name.includes('david') ||
                          name.includes('daniel') ||
                          name.includes('mark') ||
                          name.includes('alex') ||
                          name.includes('tom');
            
            return isFemale && !isMale && voice.lang.includes('en');
        });
        
        // Use Hindi voice first, then female voice
        if (hindiVoices.length > 0) {
            utterance.voice = hindiVoices[0];
            utterance.lang = 'en-IN';
        } else if (femaleVoices.length > 0) {
            utterance.voice = femaleVoices[0];
            utterance.lang = 'en-IN';
        } else {
            const englishVoice = voices.find(voice => voice.lang.includes('en'));
            if (englishVoice) {
                utterance.voice = englishVoice;
                utterance.lang = 'en-IN';
                utterance.pitch = 1.3;
            }
        }
        
        speechSynthesis.speak(utterance);
    }
}

// Database functions
async function saveSession(type, duration) {
    try {
        await fetch('/api/sessions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ type, duration })
        });
    } catch (error) {
        console.error('Error saving session:', error);
    }
}

// Color Theme Management
function initializeColorTheme() {
    const savedBg = localStorage.getItem('relaxhub-bg-color');
    const savedText = localStorage.getItem('relaxhub-text-color');
    
    if (savedBg && savedText) {
        // Apply saved colors and skip popup
        applyColors(savedBg, savedText);
        showMainContent();
    } else {
        // Show color selection popup
        document.getElementById('colorPopup').style.display = 'flex';
    }
}

function applyColors(bgColor, textColor) {
    // Apply background color or gradient
    if (bgColor.includes('gradient')) {
        document.body.style.background = bgColor;
    } else {
        document.body.style.background = `linear-gradient(135deg, ${bgColor}, ${adjustBrightness(bgColor, -20)})`;
    }
    
    // Apply text color
    document.body.style.color = textColor;
    
    // Update CSS custom properties for consistent theming
    document.documentElement.style.setProperty('--primary-text', textColor);
    document.documentElement.style.setProperty('--primary-bg', bgColor);
    
    // Save to localStorage
    localStorage.setItem('relaxhub-bg-color', bgColor);
    localStorage.setItem('relaxhub-text-color', textColor);
}

function adjustBrightness(color, percent) {
    // Simple brightness adjustment for gradient effect
    const num = parseInt(color.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return '#' + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
        (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
        (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
}

function showMainContent() {
    // Hide popup
    document.getElementById('colorPopup').style.display = 'none';
    
    // Show main content with fade-in animation
    const mainContent = document.getElementById('mainContent');
    setTimeout(() => {
        mainContent.classList.add('fade-in');
    }, 100);
}

// Slot machine shuffle effect for Bhojpuri icons
function shuffleBhojpuriIcons() {
    const icons = document.querySelectorAll('#risk .sound-icon');
    const musicIcons = ['🎵', '🎶', '🎼', '🎹', '🎷', '🎸', '🎺'];
    const finalIcon = musicIcons[Math.floor(Math.random() * musicIcons.length)];
    
    // Start spinning all icons
    icons.forEach((icon, index) => {
        icon.classList.add('spinning');
        
        // Change icon rapidly during spin
        const spinInterval = setInterval(() => {
            if (icon.classList.contains('spinning')) {
                const randomIcon = musicIcons[Math.floor(Math.random() * musicIcons.length)];
                icon.textContent = randomIcon;
            }
        }, 50);
        
        // Stop each icon with delay (slot machine effect)
        setTimeout(() => {
            clearInterval(spinInterval);
            icon.classList.remove('spinning');
            icon.classList.add('stopping');
            icon.textContent = finalIcon;
            
            // Remove stopping class after animation
            setTimeout(() => {
                icon.classList.remove('stopping');
                
                // Show big icon after last icon stops
                if (index === icons.length - 1) {
                    setTimeout(() => {
                        showBigIcon(finalIcon);
                    }, 500);
                }
            }, 500);
        }, 1000 + (index * 200)); // Each icon stops 200ms after the previous
    });
}

function showBigIcon(icon) {
    document.getElementById('bhojpuriGrid').style.display = 'none';
    document.getElementById('bigIconResult').style.display = 'block';
    document.getElementById('bigMusicIcon').textContent = icon;
    
    // Play random Bhojpuri music automatically
    const trackKeys = Object.keys(bhojpuriTracks);
    const randomTrack = trackKeys[Math.floor(Math.random() * trackKeys.length)];
    const selectedTrack = bhojpuriTracks[randomTrack];
    
    selectedTrack.loop = true;
    selectedTrack.volume = document.getElementById('bhojpuriVolumeSlider').value / 100;
    selectedTrack.play();
    
    // Store current playing track for reset function
    window.currentShuffleTrack = selectedTrack;
}

function resetShuffle() {
    // Stop current playing track
    if (window.currentShuffleTrack) {
        window.currentShuffleTrack.pause();
        window.currentShuffleTrack.currentTime = 0;
        window.currentShuffleTrack = null;
    }
    
    document.getElementById('bhojpuriGrid').style.display = 'block';
    document.getElementById('bigIconResult').style.display = 'none';
    
    // Start new shuffle
    setTimeout(() => {
        shuffleBhojpuriIcons();
    }, 300);
}



// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    
    // Initialize volume from localStorage
    const savedVolume = localStorage.getItem('relaxhub-volume') || 50;
    if (document.getElementById('volumeSlider')) {
        document.getElementById('volumeSlider').value = savedVolume;
        document.getElementById('volumeValue').textContent = savedVolume + '%';
        setVolume(savedVolume);
    }
    
    // Initialize music volume from localStorage
    const savedMusicVolume = localStorage.getItem('relaxhub-music-volume') || 50;
    if (document.getElementById('musicVolumeSlider')) {
        document.getElementById('musicVolumeSlider').value = savedMusicVolume;
        document.getElementById('musicVolumeValue').textContent = savedMusicVolume + '%';
        setMusicVolume(savedMusicVolume);
    }
    
    // Initialize Bhojpuri volume from localStorage
    const savedBhojpuriVolume = localStorage.getItem('relaxhub-bhojpuri-volume') || 50;
    if (document.getElementById('bhojpuriVolumeSlider')) {
        document.getElementById('bhojpuriVolumeSlider').value = savedBhojpuriVolume;
        document.getElementById('bhojpuriVolumeValue').textContent = savedBhojpuriVolume + '%';
        setBhojpuriVolume(savedBhojpuriVolume);
    }
    
    // Show breathing section by default
    if (document.querySelector('[data-section="breathing"]')) {
        document.querySelector('[data-section="breathing"]').classList.add('active');
        document.getElementById('breathing').classList.add('active');
    }
    
    // Initialize timer display
    updateTimerDisplay();
    
    // Display first quote
    displayQuote();
    
    // Set up breathing circle click
    if (document.querySelector('.breathing-circle')) {
        document.querySelector('.breathing-circle').addEventListener('click', () => {
            if (breathingActive) {
                stopBreathing();
            } else {
                startBreathing();
            }
        });
    }
});