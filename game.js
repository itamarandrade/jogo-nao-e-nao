// ===== SISTEMA DE MÚSICA E EFEITOS SONOROS =====
let bgMusic = null;
let isMusicPlaying = false;
let musicInitialized = false;
let currentVolume = 0.4;
let audioContext = null;

function initMusic() {
    bgMusic = document.getElementById('bg-music');
    const musicToggle = document.getElementById('music-toggle');
    const volumeSlider = document.getElementById('volume-slider');
    const volumeControl = document.getElementById('volume-control');

    if (!bgMusic || !musicToggle) return;

    // Load volume from localStorage
    const savedVolume = localStorage.getItem('gameVolume');
    if (savedVolume !== null) {
        currentVolume = parseFloat(savedVolume);
    }

    bgMusic.volume = currentVolume;

    if (volumeSlider) {
        volumeSlider.value = currentVolume * 100;
        updateVolumeSliderBackground(volumeSlider, currentVolume * 100);

        // Volume slider event
        volumeSlider.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            currentVolume = value / 100;
            bgMusic.volume = currentVolume;
            localStorage.setItem('gameVolume', currentVolume.toString());
            updateVolumeSliderBackground(e.target, value);
            updateVolumeIcon();

            // If slider moved and music not playing, start it
            if (value > 0 && !isMusicPlaying && musicInitialized) {
                playMusic();
            }
            // If slider at 0, mute
            if (value === 0 && isMusicPlaying) {
                pauseMusic();
            }
        });
    }

    // Load music preference from localStorage
    const musicPreference = localStorage.getItem('musicEnabled');
    const shouldPlay = musicPreference !== 'false';

    // Click handler for toggle button
    musicToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleMusic();
    });

    // Mobile: expand on touch, collapse when touching outside
    if (volumeControl) {
        volumeControl.addEventListener('touchstart', (e) => {
            volumeControl.classList.add('expanded');
        });

        document.addEventListener('touchstart', (e) => {
            if (!volumeControl.contains(e.target)) {
                volumeControl.classList.remove('expanded');
            }
        });
    }

    // Start music on first user interaction
    const startMusicOnInteraction = () => {
        if (!musicInitialized) {
            musicInitialized = true;
            if (shouldPlay && currentVolume > 0) {
                playMusic();
            }
        }
        document.removeEventListener('click', startMusicOnInteraction);
        document.removeEventListener('touchstart', startMusicOnInteraction);
    };

    document.addEventListener('click', startMusicOnInteraction);
    document.addEventListener('touchstart', startMusicOnInteraction);

    // Initialize Web Audio API for sound effects
    initAudioContext();
}

function initAudioContext() {
    try {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
        console.log('Web Audio API not supported');
    }
}

function updateVolumeSliderBackground(slider, value) {
    slider.style.setProperty('--volume-percent', value + '%');
    slider.style.background = `linear-gradient(to right, var(--cor-amarelo) 0%, var(--cor-amarelo) ${value}%, rgba(255,255,255,0.3) ${value}%, rgba(255,255,255,0.3) 100%)`;

    const volumeControl = document.getElementById('volume-control');
    if (volumeControl && isMusicPlaying) {
        slider.style.background = `linear-gradient(to right, #4ade80 0%, #4ade80 ${value}%, rgba(255,255,255,0.3) ${value}%, rgba(255,255,255,0.3) 100%)`;
    }
}

function playMusic() {
    if (!bgMusic) return;

    bgMusic.play().then(() => {
        isMusicPlaying = true;
        updateMusicButton();
        localStorage.setItem('musicEnabled', 'true');
    }).catch(err => {
        console.log('Autoplay blocked, waiting for user interaction');
    });
}

function pauseMusic() {
    if (!bgMusic) return;

    bgMusic.pause();
    isMusicPlaying = false;
    updateMusicButton();
    localStorage.setItem('musicEnabled', 'false');
}

function toggleMusic() {
    if (isMusicPlaying) {
        pauseMusic();
    } else {
        // Restore volume if it was at 0
        if (currentVolume === 0) {
            currentVolume = 0.4;
            bgMusic.volume = currentVolume;
            const volumeSlider = document.getElementById('volume-slider');
            if (volumeSlider) {
                volumeSlider.value = 40;
                updateVolumeSliderBackground(volumeSlider, 40);
            }
            localStorage.setItem('gameVolume', currentVolume.toString());
        }
        playMusic();
    }
}

function updateVolumeIcon() {
    const musicToggle = document.getElementById('music-toggle');
    if (!musicToggle) return;

    const volumeSlider = document.getElementById('volume-slider');
    const value = volumeSlider ? parseInt(volumeSlider.value) : currentVolume * 100;

    let icon;
    if (value === 0 || !isMusicPlaying) {
        icon = 'fa-volume-xmark';
    } else if (value < 33) {
        icon = 'fa-volume-off';
    } else if (value < 66) {
        icon = 'fa-volume-low';
    } else {
        icon = 'fa-volume-high';
    }

    musicToggle.innerHTML = `<i class="fas ${icon}"></i>`;
}

function updateMusicButton() {
    const musicToggle = document.getElementById('music-toggle');
    const volumeControl = document.getElementById('volume-control');
    const volumeSlider = document.getElementById('volume-slider');

    if (!musicToggle) return;

    if (isMusicPlaying) {
        musicToggle.title = 'Desligar música';
        if (volumeControl) volumeControl.classList.add('playing');
        if (volumeSlider) {
            const value = parseInt(volumeSlider.value);
            updateVolumeSliderBackground(volumeSlider, value);
        }
    } else {
        musicToggle.title = 'Ligar música';
        if (volumeControl) volumeControl.classList.remove('playing');
        if (volumeSlider) {
            const value = parseInt(volumeSlider.value);
            volumeSlider.style.background = `linear-gradient(to right, var(--cor-amarelo) 0%, var(--cor-amarelo) ${value}%, rgba(255,255,255,0.3) ${value}%, rgba(255,255,255,0.3) 100%)`;
        }
    }
    updateVolumeIcon();
}

// ===== CONTROLE DE VOLUME DURANTE JOGOS =====
let isInGame = false;
let originalVolume = 0.4;

function enterGameMode() {
    if (!bgMusic) return;
    isInGame = true;
    originalVolume = currentVolume;
    // Diminui música de fundo para 15% do volume original durante o jogo
    bgMusic.volume = currentVolume * 0.15;
}

function exitGameMode() {
    if (!bgMusic) return;
    isInGame = false;
    // Restaura volume original
    bgMusic.volume = currentVolume;
}

// ===== SISTEMA DE EFEITOS SONOROS =====
function playSoundEffect(type) {
    if (!audioContext) {
        initAudioContext();
    }
    if (!audioContext) return;

    // Resume context if suspended (required for user interaction policy)
    if (audioContext.state === 'suspended') {
        audioContext.resume();
    }

    // Efeitos sonoros usam volume cheio (baseado no volume original, não no diminuído)
    const baseVolume = isInGame ? originalVolume : currentVolume;
    const effectVolume = baseVolume * 1.2; // Efeitos 20% mais altos que a música normal

    switch(type) {
        case 'click':
            playClickSound(effectVolume);
            break;
        case 'flip':
            playFlipSound(effectVolume);
            break;
        case 'match':
            playMatchSound(effectVolume);
            break;
        case 'wrong':
            playWrongSound(effectVolume);
            break;
        case 'victory':
            playVictorySound(effectVolume);
            break;
        case 'correct':
            playCorrectSound(effectVolume);
            break;
        case 'place':
            playPlaceSound(effectVolume);
            break;
    }
}

function playClickSound(volume) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(600, audioContext.currentTime + 0.1);

    gainNode.gain.setValueAtTime(volume * 0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.1);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

function playFlipSound(volume) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(400, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(800, audioContext.currentTime + 0.08);

    gainNode.gain.setValueAtTime(volume * 0.25, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.08);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.1);
}

function playMatchSound(volume) {
    // Play a pleasant chord
    const frequencies = [523.25, 659.25, 783.99]; // C5, E5, G5 (C major)

    frequencies.forEach((freq, i) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);

        const startTime = audioContext.currentTime + i * 0.05;
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(volume * 0.2, startTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.5);
    });
}

function playWrongSound(volume) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.2);

    gainNode.gain.setValueAtTime(volume * 0.15, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.2);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.25);
}

function playVictorySound(volume) {
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6

    notes.forEach((freq, i) => {
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(freq, audioContext.currentTime);

        const startTime = audioContext.currentTime + i * 0.15;
        gainNode.gain.setValueAtTime(0, startTime);
        gainNode.gain.linearRampToValueAtTime(volume * 0.25, startTime + 0.05);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + 0.5);

        oscillator.start(startTime);
        oscillator.stop(startTime + 0.6);
    });
}

function playCorrectSound(volume) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(900, audioContext.currentTime + 0.15);

    gainNode.gain.setValueAtTime(volume * 0.25, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.2);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.25);
}

function playPlaceSound(volume) {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(500, audioContext.currentTime + 0.1);

    gainNode.gain.setValueAtTime(volume * 0.2, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.15);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
}

// ===== TEMAS DISPONÍVEIS =====
const THEMES = {
    guns: {
        name: 'Guns N\' Roses',
        icon: 'fa-guitar',
        primaryColor: '#ff4400',
        secondaryColor: '#ffb800',
        bgGradient: '#000000',
        decorations: 'guns',
        logo: 'assets/logo-guns.png'
    },
    simples: {
        name: 'Simples',
        icon: 'fa-palette',
        primaryColor: '#ff6b00',
        secondaryColor: '#9b30ff',
        bgGradient: 'linear-gradient(135deg, #851595 0%, #2d1f3d 50%, #1a1a2e 100%)',
        decorations: 'simples',
        logo: 'assets/logo-simple.png'
    },
    natureza: {
        name: 'Natureza',
        icon: 'fa-leaf',
        primaryColor: '#4ade80',
        secondaryColor: '#a3e635',
        bgGradient: 'linear-gradient(135deg, #14532d 0%, #1a2e1a 50%, #0f1a0f 100%)',
        decorations: 'natureza',
        logo: 'assets/logo-simple.png'
    },
    oceano: {
        name: 'Oceano',
        icon: 'fa-water',
        primaryColor: '#38bdf8',
        secondaryColor: '#818cf8',
        bgGradient: 'linear-gradient(135deg, #0c4a6e 0%, #1e3a5f 50%, #0f172a 100%)',
        decorations: 'oceano',
        logo: 'assets/logo-simple.png'
    },
    sunset: {
        name: 'Pôr do Sol',
        icon: 'fa-sun',
        primaryColor: '#fb923c',
        secondaryColor: '#f472b6',
        bgGradient: 'linear-gradient(135deg, #9a3412 0%, #581c87 50%, #1e1b4b 100%)',
        decorations: 'sunset',
        logo: 'assets/logo-simple.png'
    },
    copa2026: {
        name: 'Copa do Mundo 2026',
        icon: 'fa-futbol',
        primaryColor: '#00a651',
        secondaryColor: '#ffcc00',
        bgGradient: 'linear-gradient(135deg, #002776 0%, #00a651 50%, #002776 100%)',
        decorations: 'copa2026',
        logo: 'assets/logo-copa2026.png'
    },
    movcidade: {
        name: 'Movcidade',
        icon: 'fa-city',
        primaryColor: '#0077b6',
        secondaryColor: '#00b4d8',
        bgGradient: 'linear-gradient(135deg, #023e8a 0%, #0077b6 50%, #0096c7 100%)',
        decorations: 'movcidade',
        logo: 'assets/logo-movcidade.png'
    },
    naoenao: {
        name: 'Não é Não',
        icon: 'fa-hand',
        primaryColor: '#f4c81e',
        secondaryColor: '#5e2d8a',
        // Roxo liso da identidade aprovada do carnaval (naoenao-modelo.pdf e folder de nov/2026).
        // O fundo de estrelas, nuvens e cidade (naoenao-fundo.png) é do MovCidade — pedido do cliente, 02/12/2026.
        bgGradient: '#79298a',
        decorations: 'naoenao',
        // Logo colorido do folder de nov/2026 (sem a folhagem do carnaval), com a frase
        logo: 'assets/naoenao-logo-cor.png',
        // Na frente das cartas da memória a frase fica ilegível: só o wordmark
        cardLogo: 'assets/naoenao-logo-cor-sem-frase.png',
        // Verso da carta do jogo da memória: roxo liso com moldura (o logo vem por cima, do cardLogo)
        cardBack: 'assets/naoenao-verso-carta.png',
        // Imagem do quebra-cabeça: o folder em formato quadrado (Estado Presente, logo e
        // assinaturas sobre o roxo liso). É separada do
        // `logo` de propósito — o wordmark sozinho tem muito fundo vazio, e peça sem
        // desenho não dá pista nenhuma de onde encaixa.
        puzzle: 'assets/naoenao-puzzle.png'
    }
};

// ===== DECORAÇÕES DOS TEMAS =====
function createThemeDecorations(themeName) {
    const container = document.getElementById('theme-decorations');
    if (!container) return;

    container.innerHTML = '';

    switch(themeName) {
        case 'guns':
            createGunsDecorations(container);
            break;
        case 'simples':
            createSimplesDecorations(container);
            break;
        case 'natureza':
            createNaturezaDecorations(container);
            break;
        case 'oceano':
            createOceanoDecorations(container);
            break;
        case 'sunset':
            createSunsetDecorations(container);
            break;
        case 'copa2026':
            createCopa2026Decorations(container);
            break;
        case 'movcidade':
            createMovcidadeDecorations(container);
            break;
    }
}

function createGunsDecorations(container) {
    const emojis = ['🎸', '🤘', '🌹', '🔥', '⚡', '💀', '🎵'];
    for (let i = 0; i < 10; i++) {
        const item = document.createElement('div');
        item.className = 'mascara';
        item.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        item.style.left = Math.random() * 90 + 5 + '%';
        item.style.top = Math.random() * 90 + 5 + '%';
        item.style.animationDuration = (Math.random() * 4 + 3) + 's';
        item.style.animationDelay = (Math.random() * 2) + 's';
        item.style.opacity = '0.4';
        item.style.fontSize = (Math.random() * 16 + 16) + 'px';
        container.appendChild(item);
    }
}

function createSimplesDecorations(container) {
    const emojis = ['✊', '💜', '🧡', '✨', '💪'];
    for (let i = 0; i < 5; i++) {
        const item = document.createElement('div');
        item.className = 'mascara';
        item.textContent = emojis[i % emojis.length];
        item.style.left = Math.random() * 90 + 5 + '%';
        item.style.top = Math.random() * 90 + 5 + '%';
        item.style.animationDuration = (Math.random() * 4 + 3) + 's';
        item.style.animationDelay = (Math.random() * 2) + 's';
        item.style.opacity = '0.4';
        container.appendChild(item);
    }
}

function createNaturezaDecorations(container) {
    const folhas = ['🍃', '🌿', '🌱', '☘️', '🍀'];
    for (let i = 0; i < 15; i++) {
        const folha = document.createElement('div');
        folha.className = 'mascara';
        folha.textContent = folhas[Math.floor(Math.random() * folhas.length)];
        folha.style.left = Math.random() * 100 + '%';
        folha.style.top = Math.random() * 100 + '%';
        folha.style.animationDuration = (Math.random() * 4 + 3) + 's';
        folha.style.opacity = '0.4';
        container.appendChild(folha);
    }
}

function createOceanoDecorations(container) {
    const oceano = ['🐚', '🌊', '⭐', '🐠', '🦋'];
    for (let i = 0; i < 12; i++) {
        const item = document.createElement('div');
        item.className = 'mascara';
        item.textContent = oceano[Math.floor(Math.random() * oceano.length)];
        item.style.left = Math.random() * 100 + '%';
        item.style.top = Math.random() * 100 + '%';
        item.style.animationDuration = (Math.random() * 4 + 3) + 's';
        item.style.opacity = '0.3';
        container.appendChild(item);
    }
}

function createSunsetDecorations(container) {
    const sunset = ['☀️', '🌅', '🦅', '✨', '🌸'];
    for (let i = 0; i < 10; i++) {
        const item = document.createElement('div');
        item.className = 'mascara';
        item.textContent = sunset[Math.floor(Math.random() * sunset.length)];
        item.style.left = Math.random() * 100 + '%';
        item.style.top = Math.random() * 100 + '%';
        item.style.animationDuration = (Math.random() * 4 + 3) + 's';
        item.style.opacity = '0.3';
        container.appendChild(item);
    }
}

function createCopa2026Decorations(container) {
    const emojis = ['⚽', '🏆', '🇧🇷', '🥅', '🏟️', '🎉', '⭐', '🇺🇸', '🇲🇽', '🇨🇦'];
    for (let i = 0; i < 15; i++) {
        const item = document.createElement('div');
        item.className = 'mascara';
        item.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        item.style.left = Math.random() * 100 + '%';
        item.style.top = Math.random() * 100 + '%';
        item.style.animationDuration = (Math.random() * 4 + 3) + 's';
        item.style.animationDelay = (Math.random() * 2) + 's';
        item.style.opacity = '0.4';
        item.style.fontSize = (Math.random() * 16 + 16) + 'px';
        container.appendChild(item);
    }
}

function createMovcidadeDecorations(container) {
    const emojis = ['🏙️', '🚌', '🚲', '🌳', '🏛️', '🌆', '🚶', '🛤️'];
    for (let i = 0; i < 10; i++) {
        const item = document.createElement('div');
        item.className = 'mascara';
        item.textContent = emojis[Math.floor(Math.random() * emojis.length)];
        item.style.left = Math.random() * 100 + '%';
        item.style.top = Math.random() * 100 + '%';
        item.style.animationDuration = (Math.random() * 4 + 3) + 's';
        item.style.animationDelay = (Math.random() * 2) + 's';
        item.style.opacity = '0.35';
        item.style.fontSize = (Math.random() * 14 + 14) + 'px';
        container.appendChild(item);
    }
}

// ===== CONFIGURAÇÕES PADRÃO =====
const DEFAULT_CONFIG = {
    theme: 'naoenao',
    primaryColor: '#f4c81e',
    secondaryColor: '#5e2d8a',
    logo: null, // null = usar assets/logo-png.png
    puzzleImage: null, // null = usar assets/logo-png.png
    registrationEnabled: false, // true = formulário completo, false = só nome
    deduplicationEnabled: false, // true = impede CPF duplicado
    gamesEnabled: {
        memory: true,
        puzzle: true,
        quiz: true
    },
    quizQuestions: [
        // 🟢 NÍVEL FÁCIL (10 perguntas)
        { question: "\"Não\" significa \"não\", mesmo que a pessoa esteja sorrindo?", answer: true, level: "easy", awareness: "Sorriso não é consentimento." },
        { question: "Insistir depois de ouvir \"não\" é errado?", answer: true, level: "easy", awareness: "Insistência é desrespeito." },
        { question: "Silêncio significa consentimento?", answer: false, level: "easy", awareness: "Consentimento precisa ser claro." },
        { question: "Uma pessoa pode mudar de ideia depois de dizer \"sim\"?", answer: true, level: "easy", awareness: "Consentimento pode ser retirado." },
        { question: "Beijo sem permissão é violência?", answer: true, level: "easy", awareness: "Qualquer contato sem consentimento é violência." },
        { question: "Segurar alguém pelo braço sem autorização é errado?", answer: true, level: "easy", awareness: "Tocar sem permissão é violência." },
        { question: "Se alguém disser \"para\", a outra pessoa deve parar imediatamente?", answer: true, level: "easy", awareness: "Parar é obrigatório." },
        { question: "Roupas curtas significam que a pessoa quer contato?", answer: false, level: "easy", awareness: "Roupa não é convite." },
        { question: "Em situação de perigo imediato, ligar 190 é correto?", answer: true, level: "easy", awareness: "190 aciona a Polícia Militar." },
        { question: "Pedir ajuda à equipe do evento é um direito da vítima?", answer: true, level: "easy", awareness: "A vítima não está sozinha." },

        // 🟡 NÍVEL MÉDIO (10 perguntas)
        { question: "Flertar dá direito a tocar sem permissão?", answer: false, level: "medium", awareness: "Flertar não é autorização." },
        { question: "Se a pessoa estiver bêbada, o consentimento é válido?", answer: false, level: "medium", awareness: "Sem consciência, não há consentimento." },
        { question: "A Lei Maria da Penha protege apenas mulheres casadas?", answer: false, level: "medium", awareness: "Vale para namoro, ex e outras relações." },
        { question: "A Lei Maria da Penha só se aplica em agressão física?", answer: false, level: "medium", awareness: "Vale também para violência psicológica, moral e sexual." },
        { question: "Divulgar foto íntima sem autorização é crime? (Lei Carolina Dieckmann)", answer: true, level: "medium", awareness: "Expor intimidade sem consentimento é crime." },
        { question: "Comentários de cunho sexual podem ser assédio?", answer: true, level: "medium", awareness: "Palavras também ferem." },
        { question: "Seguir alguém de forma insistente pode ser assédio?", answer: true, level: "medium", awareness: "Intimidação também é violência." },
        { question: "A vítima pode procurar ajuda mesmo sem denunciar?", answer: true, level: "medium", awareness: "Apoio independe de denúncia." },
        { question: "O telefone 180 orienta e encaminha mulheres para a rede de apoio?", answer: true, level: "medium", awareness: "180 é gratuito e funciona 24h." },
        { question: "Culpar a vítima pela violência é correto?", answer: false, level: "medium", awareness: "A culpa nunca é da vítima." },

        // 🔴 NÍVEL DIFÍCIL (10 perguntas)
        { question: "Importunação sexual é crime no Brasil?", answer: true, level: "hard", awareness: "Lei nº 13.718/2018." },
        { question: "Beijo forçado pode ser enquadrado como crime?", answer: true, level: "hard", awareness: "Pode configurar importunação sexual." },
        { question: "Estar alcoolizado isenta alguém de responsabilidade criminal?", answer: false, level: "hard", awareness: "Álcool não justifica crime." },
        { question: "A palavra da vítima tem valor legal?", answer: true, level: "hard", awareness: "A Justiça reconhece seu valor." },
        { question: "O Protocolo \"Não é Não\" é previsto em lei?", answer: true, level: "hard", awareness: "Lei nº 14.786/2023." },
        { question: "O protocolo determina acolhimento humanizado e sem julgamento?", answer: true, level: "hard", awareness: "A vítima deve ser respeitada." },
        { question: "A vítima deve ser afastada do agressor e colocada em local seguro?", answer: true, level: "hard", awareness: "Segurança vem primeiro." },
        { question: "Em caso de violência sexual ou risco imediato, ligar 190 é correto?", answer: true, level: "hard", awareness: "Polícia Militar garante proteção imediata." },
        { question: "Em necessidade de atendimento médico urgente, o número correto é 192?", answer: true, level: "hard", awareness: "192 aciona o SAMU." },
        { question: "A vítima pode denunciar mesmo sem testemunhas?", answer: true, level: "hard", awareness: "A denúncia é um direito." }
    ],
    memoryIcons: [
        { image: 'assets/cards/nao-e-nao-roxo.png', name: 'Não é Não Roxo' },
        { image: 'assets/cards/nao-e-nao-branco.png', name: 'Não é Não Branco' },
        { image: 'assets/cards/192-samu.png', name: 'SAMU 192' },
        { image: 'assets/cards/maria-da-penha.png', name: 'Maria da Penha' },
        { image: 'assets/cards/respeito.png', name: 'Respeito' },
        { image: 'assets/cards/disque-180.png', name: 'Disque 180' },
        { image: 'assets/cards/ligue-190.png', name: 'Ligue 190' },
        { image: 'assets/cards/mao-pare.png', name: 'Mão Pare' }
    ]
};

// Lista completa de imagens disponíveis para seleção no Dashboard
const AVAILABLE_ICONS = [
    { image: 'assets/cards/nao-e-nao-roxo.png', name: 'Não é Não Roxo' },
    { image: 'assets/cards/nao-e-nao-branco.png', name: 'Não é Não Branco' },
    { image: 'assets/cards/192-samu.png', name: 'SAMU 192' },
    { image: 'assets/cards/maria-da-penha.png', name: 'Maria da Penha' },
    { image: 'assets/cards/respeito.png', name: 'Respeito' },
    { image: 'assets/cards/disque-180.png', name: 'Disque 180' },
    { image: 'assets/cards/ligue-190.png', name: 'Ligue 190' },
    { image: 'assets/cards/mao-pare.png', name: 'Mão Pare' }
];

// ===== FUNÇÕES DE CONFIGURAÇÃO (localStorage) =====
function loadConfig() {
    try {
        const saved = localStorage.getItem('gameConfig');
        if (saved) {
            const config = JSON.parse(saved);
            // Mesclar com padrão para garantir que todas as propriedades existam
            return { ...DEFAULT_CONFIG, ...config };
        }
    } catch (e) {
        console.error('Erro ao carregar configurações:', e);
    }
    return { ...DEFAULT_CONFIG };
}

function saveConfig(config) {
    try {
        localStorage.setItem('gameConfig', JSON.stringify(config));
        applyConfig(config);
        return true;
    } catch (e) {
        console.error('Erro ao salvar configurações:', e);
        return false;
    }
}

function resetConfig() {
    localStorage.removeItem('gameConfig');
    applyConfig(DEFAULT_CONFIG);
    return { ...DEFAULT_CONFIG };
}

function applyConfig(config) {
    // Aplicar tema
    const themeName = config.theme || 'guns';
    const theme = THEMES[themeName] || THEMES.guns;

    // Classe do tema no body (permite CSS específico por tema, ex.: naoenao)
    Array.from(document.body.classList)
        .filter(c => c.startsWith('theme-'))
        .forEach(c => document.body.classList.remove(c));
    document.body.classList.add('theme-' + themeName);

    // Aplicar cor principal (usa do config ou do tema)
    const primaryColor = config.primaryColor || theme.primaryColor;
    document.documentElement.style.setProperty('--cor-amarelo', primaryColor);

    // Aplicar cor secundária (usa do config ou do tema)
    const secondaryColor = config.secondaryColor || theme.secondaryColor;
    document.documentElement.style.setProperty('--cor-roxo', secondaryColor);

    // Aplicar gradiente de fundo do tema
    document.documentElement.style.setProperty('--bg-gradient', theme.bgGradient);
    document.body.style.background = theme.bgGradient;

    // Aplicar nas telas também (todas, incluindo splash e start)
    document.querySelectorAll('.screen').forEach(screen => {
        screen.style.background = 'transparent';
    });

    // Criar decorações do tema
    createThemeDecorations(themeName);

    // Aplicar logo (usa logo do tema se não tiver logo customizado)
    const logoSrc = config.logo || theme.logo || 'assets/logo-png.png';
    document.querySelectorAll('.splash-logo, .logo-image').forEach(img => {
        img.src = logoSrc;
    });

    // Aplicar arte do verso das cartas (tema pode não ter: cai no gradiente padrão)
    const cardBack = config.cardBack || theme.cardBack || '';
    document.documentElement.style.setProperty(
        '--carta-verso',
        cardBack ? `url('${cardBack}')` : 'none'
    );

    // Aplicar marca d'água nas telas de jogo
    applyWatermark(logoSrc);

    // Logo como fundo da tela de comemoração (vale para memória, quebra-cabeça e quiz)
    applyVictoryBackdrop(logoSrc);

    // Aplicar imagem do puzzle (será usado quando o puzzle for gerado)
    window.puzzleImageSrc = config.puzzleImage || theme.puzzle || theme.logo || 'assets/logo-png.png';

    // Aplicar jogos habilitados
    const gamesEnabled = config.gamesEnabled || { memory: true, puzzle: true, quiz: true };

    const memoryBtn = document.querySelector('[onclick="startMemoryGame()"]');
    const puzzleBtn = document.querySelector('[onclick="startPuzzleGame()"]');
    const quizBtn = document.querySelector('[onclick="startQuizGame()"]');

    if (memoryBtn) memoryBtn.style.display = gamesEnabled.memory ? 'flex' : 'none';
    if (puzzleBtn) puzzleBtn.style.display = gamesEnabled.puzzle ? 'flex' : 'none';
    if (quizBtn) quizBtn.style.display = gamesEnabled.quiz ? 'flex' : 'none';
}

function applyWatermark(logoSrc) {
    // Remover marcas d'água existentes
    document.querySelectorAll('.watermark').forEach(w => w.remove());

    // Adicionar marca d'água nas telas de jogo
    const gameScreens = ['screen-memory', 'screen-puzzle', 'screen-quiz'];

    gameScreens.forEach(screenId => {
        const screen = document.getElementById(screenId);
        if (screen) {
            const watermark = document.createElement('div');
            watermark.className = 'watermark';
            watermark.style.cssText = `
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 70%;
                height: 70%;
                background-image: url('${logoSrc}');
                background-size: contain;
                background-position: center;
                background-repeat: no-repeat;
                opacity: 0.08;
                pointer-events: none;
                z-index: 0;
            `;
            screen.insertBefore(watermark, screen.firstChild);
        }
    });
}

// Fundo da tela de vitória: o logo da campanha atrás da comemoração,
// no mesmo espírito da abertura (splash). Vale para os três jogos,
// porque todos terminam na mesma #screen-victory.
function applyVictoryBackdrop(logoSrc) {
    const screen = document.getElementById('screen-victory');
    if (!screen) return;

    let backdrop = screen.querySelector('.victory-backdrop');
    if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.className = 'victory-backdrop';
        screen.insertBefore(backdrop, screen.firstChild);
    }
    backdrop.style.backgroundImage = `url('${logoSrc}')`;
}

// Variável global para configurações
let gameConfig = loadConfig();

// ===== CONFIGURAÇÃO DOS ÍCONES (usa config) =====
// ICONS agora é uma função que retorna os ícones configurados
function getIcons() {
    return gameConfig.memoryIcons || DEFAULT_CONFIG.memoryIcons;
}

// Manter compatibilidade com código antigo
const ICONS = DEFAULT_CONFIG.memoryIcons;

// ===== VARIÁVEIS GLOBAIS =====
let currentGame = null;
let timer = null;
let seconds = 0;
let moves = 0;
let playerName = '';

// ===== JOGO DA MEMÓRIA - VARIÁVEIS =====
const TOTAL_PAIRS = 8;
let memoryCards = [];
let flippedCards = [];
let matchedPairs = 0;
let isLocked = false;

// ===== QUEBRA-CABEÇA ENCAIXE - VARIÁVEIS =====
let puzzlePieces = [];
let placedPieces = [];   // dimensionado em startPuzzleGame, conforme PUZZLE_LADO
let draggedPiece = null;
let draggedTile = null;
let dragOffsetX = 0;
let dragOffsetY = 0;

// ===== QUIZ - VARIÁVEIS =====
let quizQuestions = [];
let currentQuestionIndex = 0;
let correctAnswers = 0;
let quizAnswered = false;

// ===== NAVEGAÇÃO ENTRE TELAS =====
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    setTimeout(() => {
        document.getElementById(screenId).classList.add('active');
        // Diz ao CSS qual tela está aberta (a faixa de logos some na abertura e no painel)
        document.body.dataset.tela = screenId;

        // Inicializar dashboard quando abrir
        if (screenId === 'screen-dashboard') {
            initDashboard();
        }
    }, 100);
}

function goToStart() {
    stopTimer();
    exitGameMode();
    currentGame = null;
    showScreen('screen-start');
}

function quitGame() {
    stopTimer();
    exitGameMode();
    goToStart();
}

// ===== TIMER =====
function startTimer(timerElementId) {
    stopTimer();
    seconds = 0;
    const timerElement = document.getElementById(timerElementId);
    timer = setInterval(() => {
        seconds++;
        timerElement.textContent = formatTime(seconds);
    }, 1000);
}

function stopTimer() {
    if (timer) {
        clearInterval(timer);
        timer = null;
    }
}

function formatTime(totalSeconds) {
    const mins = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const secs = (totalSeconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
}

// ===== NOME DO JOGADOR =====
function getPlayerName() {
    const input = document.getElementById('player-name');
    playerName = input.value.trim() || 'Jogador';
    return playerName;
}

// ===== VITÓRIA =====
function showVictory() {
    stopTimer();
    exitGameMode();
    document.getElementById('final-time').textContent = formatTime(seconds);
    document.getElementById('final-moves').textContent = moves;
    document.getElementById('winner-name').textContent = playerName || 'Jogador';
    showScreen('screen-victory');
    createConfetti();
    incrementGamesCompleted();
}

function incrementGamesCompleted() {
    const count = parseInt(localStorage.getItem('games_completed') || '0');
    localStorage.setItem('games_completed', (count + 1).toString());
}

function createConfetti() {
    const confettiContainer = document.getElementById('confetti');
    confettiContainer.innerHTML = '';
    const colors = ['#ffb800', '#868fc6', '#851595', '#ff6b9d', '#4ade80'];
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti-piece';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 3 + 's';
        confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
        confettiContainer.appendChild(confetti);
    }
}

function playAgain() {
    if (currentGame === 'memory') {
        startMemoryGame();
    } else if (currentGame === 'puzzle') {
        startPuzzleGame();
    } else if (currentGame === 'quiz') {
        startQuizGame();
    }
}

// ===== UTILITÁRIOS =====
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// =====================================================
// JOGO DA MEMÓRIA
// =====================================================
function startMemoryGame() {
    playSoundEffect('click');
    enterGameMode();
    currentGame = 'memory';
    matchedPairs = 0;
    moves = 0;
    flippedCards = [];
    isLocked = false;

    document.getElementById('memory-moves').textContent = '0';
    document.getElementById('memory-timer').textContent = '00:00';
    document.getElementById('memory-pairs').textContent = `0/${TOTAL_PAIRS}`;

    generateMemoryCards();
    showScreen('screen-memory');
    startTimer('memory-timer');
}

function generateMemoryCards() {
    const board = document.getElementById('memory-board');
    board.innerHTML = '';

    const selectedIcons = shuffleArray([...getIcons()]).slice(0, TOTAL_PAIRS);
    memoryCards = [];

    selectedIcons.forEach((iconData, index) => {
        memoryCards.push({ id: index, ...iconData });
        memoryCards.push({ id: index, ...iconData });
    });

    memoryCards = shuffleArray(memoryCards);

    memoryCards.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.className = 'card flipped'; // Começa virada
        cardElement.dataset.index = index;
        cardElement.dataset.id = card.id;

        // Mesma regra do splash: logo enviado no dashboard tem prioridade sobre o do tema
        const temaAtual = THEMES[gameConfig.theme] || {};
        const cardLogo = gameConfig.logo || temaAtual.cardLogo || temaAtual.logo || 'assets/logo-png.png';
        cardElement.innerHTML = `
            <div class="card-inner">
                <div class="card-face card-front"><img src="${cardLogo}" alt="Logo" class="card-front-logo"></div>
                <div class="card-face card-back"><img src="${card.image}" alt="${card.name}" class="card-image"></div>
            </div>
        `;

        cardElement.addEventListener('click', () => flipCard(cardElement));
        cardElement.addEventListener('touchstart', (e) => {
            e.preventDefault();
            flipCard(cardElement);
        }, { passive: false });

        board.appendChild(cardElement);
    });

    // Bloqueia interação durante a visualização
    isLocked = true;

    // Após 3 segundos, vira todas as cartas de volta
    setTimeout(() => {
        document.querySelectorAll('.card.flipped').forEach(card => {
            if (!card.classList.contains('matched')) {
                card.classList.remove('flipped');
            }
        });
        isLocked = false;
    }, 3000);
}

function flipCard(cardElement) {
    if (isLocked) return;
    if (cardElement.classList.contains('flipped')) return;
    if (cardElement.classList.contains('matched')) return;
    if (flippedCards.length >= 2) return;

    playSoundEffect('flip');
    cardElement.classList.add('flipped');
    flippedCards.push(cardElement);

    if (flippedCards.length === 2) {
        moves++;
        document.getElementById('memory-moves').textContent = moves;
        checkMemoryMatch();
    }
}

function checkMemoryMatch() {
    isLocked = true;
    const [card1, card2] = flippedCards;
    const id1 = card1.dataset.id;
    const id2 = card2.dataset.id;

    if (id1 === id2) {
        playSoundEffect('match');
        setTimeout(() => {
            card1.classList.add('matched');
            card2.classList.add('matched');
            matchedPairs++;
            document.getElementById('memory-pairs').textContent = `${matchedPairs}/${TOTAL_PAIRS}`;
            flippedCards = [];
            isLocked = false;

            if (matchedPairs === TOTAL_PAIRS) {
                playSoundEffect('victory');
                setTimeout(showVictory, 500);
            }
        }, 300);
    } else {
        playSoundEffect('wrong');
        card1.classList.add('wrong');
        card2.classList.add('wrong');
        setTimeout(() => {
            card1.classList.remove('flipped', 'wrong');
            card2.classList.remove('flipped', 'wrong');
            flippedCards = [];
            isLocked = false;
        }, 1000);
    }
}

// =====================================================
// QUEBRA-CABEÇA ENCAIXE
// =====================================================
// Lado do tabuleiro: 2 = 4 peças (fácil), 3 = 9 peças (o original).
// Está aqui em cima porque é o único número a mexer para mudar a dificuldade —
// o tabuleiro, o recorte da imagem e a checagem de vitória saem todos daqui.
const PUZZLE_LADO = 3;
const PUZZLE_TOTAL = PUZZLE_LADO * PUZZLE_LADO;

let dragSourceSlot = null; // Slot de onde a peça está sendo arrastada

function startPuzzleGame() {
    playSoundEffect('click');
    enterGameMode();
    currentGame = 'puzzle';
    moves = 0;
    placedPieces = new Array(PUZZLE_TOTAL).fill(null);

    document.getElementById('puzzle-timer').textContent = '00:00';
    document.getElementById('puzzle-moves').textContent = '0';

    showScreen('screen-puzzle');
    startTimer('puzzle-timer');

    generatePuzzle();
}

function generatePuzzle() {
    const board = document.getElementById('puzzle-board');
    const piecesContainer = document.getElementById('puzzle-pieces');
    board.innerHTML = '';
    piecesContainer.innerHTML = '';

    // o tabuleiro acompanha o lado escolhido
    board.style.gridTemplateColumns = `repeat(${PUZZLE_LADO}, 1fr)`;
    board.style.gridTemplateRows = `repeat(${PUZZLE_LADO}, 1fr)`;

    // Criar slots vazios no tabuleiro
    for (let i = 0; i < PUZZLE_TOTAL; i++) {
        const slot = document.createElement('div');
        slot.className = 'puzzle-slot';
        slot.dataset.slot = i;
        board.appendChild(slot);
    }

    // Criar peças embaralhadas
    puzzlePieces = shuffleArray(Array.from({ length: PUZZLE_TOTAL }, (_, i) => i));
    const puzzleImage = gameConfig.puzzleImage || (THEMES[gameConfig.theme] || {}).puzzle || (THEMES[gameConfig.theme] || {}).logo || 'assets/logo-png.png';

    // imagem inteira e bem apagada atrás dos slots, como guia de onde cada peça vai.
    // Vai num pseudo-elemento (ver .puzzle-board::before) porque background com opacidade
    // própria não existe — no elemento direto ela ficava forte a ponto de parecer resolvido.
    board.style.setProperty('--puzzle-guia', `url('${puzzleImage}')`);

    // A peça na bandeja nasce do tamanho do slot, e a bandeja ganha uma coluna por peça
    // do tabuleiro. É o que faz o PUZZLE_LADO ser mesmo o único número a mexer: com 9
    // peças a 95px a bandeja virava uma torre de 5 fileiras.
    //
    // 02/12/2026: a medida era feita uma vez só, no próximo quadro. Se a tela do
    // quebra-cabeça ainda não tinha tamanho (transição de tela), o slot media 0 e as
    // peças nasciam com 0px — viravam pontinhos na bandeja. Agora: medida zero nunca é
    // gravada (fica o tamanho padrão do CSS) e o ResizeObserver mede de novo quando o
    // tabuleiro ganha tamanho de verdade, e também se a tela girar ou mudar de tamanho.
    const area = board.closest('.puzzle-area') || board.parentElement;
    area.style.setProperty('--puzzle-colunas', PUZZLE_LADO);
    area.style.removeProperty('--puzzle-peca');
    const medirPeca = () => {
        const slot = board.querySelector('.puzzle-slot');
        if (!slot) return;
        const lado = Math.round(slot.getBoundingClientRect().width);
        if (lado >= 20) area.style.setProperty('--puzzle-peca', `${lado}px`);
    };
    if (window.puzzleResizeObserver) window.puzzleResizeObserver.disconnect();
    if ('ResizeObserver' in window) {
        window.puzzleResizeObserver = new ResizeObserver(medirPeca);
        window.puzzleResizeObserver.observe(board);
    }
    requestAnimationFrame(medirPeca);

    puzzlePieces.forEach(tile => {
        const piece = createPuzzlePiece(tile, puzzleImage);
        piecesContainer.appendChild(piece);
    });
}

function createPuzzlePiece(tile, puzzleImage, isPlaced = false) {
    const piece = document.createElement('div');
    piece.className = 'puzzle-piece' + (isPlaced ? ' placed' : '');
    piece.dataset.tile = tile;

    const row = Math.floor(tile / PUZZLE_LADO);
    const col = tile % PUZZLE_LADO;
    const passo = 100 / (PUZZLE_LADO - 1);   // 2 peças por lado => 0% e 100%
    piece.style.backgroundImage = `url('${puzzleImage}')`;
    piece.style.backgroundSize = `${PUZZLE_LADO * 100}% ${PUZZLE_LADO * 100}%`;
    piece.style.backgroundPosition = `${col * passo}% ${row * passo}%`;

    // Mouse events
    piece.addEventListener('mousedown', handlePieceMouseDown);

    // Touch events
    piece.addEventListener('touchstart', handlePieceTouchStart, { passive: false });

    return piece;
}

function isPuzzleSolved() {
    for (let i = 0; i < PUZZLE_TOTAL; i++) {
        if (placedPieces[i] !== i) return false;
    }
    return true;
}

// ===== MOUSE EVENTS =====
function handlePieceMouseDown(e) {
    e.preventDefault();

    draggedPiece = e.target;
    draggedTile = parseInt(e.target.dataset.tile);

    // Verificar se a peça está em um slot
    const parentSlot = draggedPiece.closest('.puzzle-slot');
    dragSourceSlot = parentSlot ? parseInt(parentSlot.dataset.slot) : null;

    const rect = draggedPiece.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;

    // Clonar para arrastar
    const clone = draggedPiece.cloneNode(true);
    clone.id = 'dragging-piece';
    clone.className = 'puzzle-piece';
    clone.style.position = 'fixed';
    clone.style.zIndex = '9999';
    clone.style.pointerEvents = 'none';
    clone.style.width = rect.width + 'px';
    clone.style.height = rect.height + 'px';
    clone.style.left = (e.clientX - dragOffsetX) + 'px';
    clone.style.top = (e.clientY - dragOffsetY) + 'px';
    clone.style.opacity = '0.9';
    clone.style.transform = 'scale(1.1)';
    clone.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
    clone.style.borderColor = 'var(--cor-amarelo)';
    document.body.appendChild(clone);

    draggedPiece.style.opacity = '0.3';

    document.addEventListener('mousemove', handlePieceMouseMove);
    document.addEventListener('mouseup', handlePieceMouseUp);
}

function handlePieceMouseMove(e) {
    const clone = document.getElementById('dragging-piece');
    if (!clone) return;

    clone.style.left = (e.clientX - dragOffsetX) + 'px';
    clone.style.top = (e.clientY - dragOffsetY) + 'px';

    // Highlight slot ou área de peças
    document.querySelectorAll('.puzzle-slot').forEach(s => s.classList.remove('drag-over'));
    document.getElementById('puzzle-pieces')?.classList.remove('drag-over');

    const elementBelow = document.elementFromPoint(e.clientX, e.clientY);
    const slot = elementBelow?.closest('.puzzle-slot');
    const piecesArea = elementBelow?.closest('.puzzle-pieces');

    if (slot) {
        slot.classList.add('drag-over');
    } else if (piecesArea) {
        piecesArea.classList.add('drag-over');
    }
}

function handlePieceMouseUp(e) {
    document.removeEventListener('mousemove', handlePieceMouseMove);
    document.removeEventListener('mouseup', handlePieceMouseUp);

    const clone = document.getElementById('dragging-piece');
    if (clone) clone.remove();

    if (!draggedPiece) return;
    draggedPiece.style.opacity = '1';

    document.querySelectorAll('.puzzle-slot').forEach(s => s.classList.remove('drag-over'));
    document.getElementById('puzzle-pieces')?.classList.remove('drag-over');

    const elementBelow = document.elementFromPoint(e.clientX, e.clientY);
    const slot = elementBelow?.closest('.puzzle-slot');
    const piecesArea = elementBelow?.closest('.puzzle-pieces');

    if (slot) {
        const slotIndex = parseInt(slot.dataset.slot);
        handlePieceDrop(slot, slotIndex);
    } else if (piecesArea && dragSourceSlot !== null) {
        // Devolver peça para área de escolha
        returnPieceToPool();
    }

    draggedPiece = null;
    draggedTile = null;
    dragSourceSlot = null;
}

// ===== TOUCH EVENTS =====
function handlePieceTouchStart(e) {
    e.preventDefault();

    const touch = e.touches[0];
    draggedPiece = e.target;
    draggedTile = parseInt(e.target.dataset.tile);

    // Verificar se a peça está em um slot
    const parentSlot = draggedPiece.closest('.puzzle-slot');
    dragSourceSlot = parentSlot ? parseInt(parentSlot.dataset.slot) : null;

    const rect = draggedPiece.getBoundingClientRect();
    dragOffsetX = touch.clientX - rect.left;
    dragOffsetY = touch.clientY - rect.top;

    // Clonar para arrastar
    const clone = draggedPiece.cloneNode(true);
    clone.id = 'dragging-piece';
    clone.className = 'puzzle-piece';
    clone.style.position = 'fixed';
    clone.style.zIndex = '9999';
    clone.style.pointerEvents = 'none';
    clone.style.width = rect.width + 'px';
    clone.style.height = rect.height + 'px';
    clone.style.left = (touch.clientX - dragOffsetX) + 'px';
    clone.style.top = (touch.clientY - dragOffsetY) + 'px';
    clone.style.opacity = '0.9';
    clone.style.transform = 'scale(1.1)';
    clone.style.boxShadow = '0 10px 30px rgba(0,0,0,0.5)';
    clone.style.borderColor = 'var(--cor-amarelo)';
    document.body.appendChild(clone);

    draggedPiece.style.opacity = '0.3';

    document.addEventListener('touchmove', handlePieceTouchMove, { passive: false });
    document.addEventListener('touchend', handlePieceTouchEnd);
}

function handlePieceTouchMove(e) {
    e.preventDefault();
    const touch = e.touches[0];
    const clone = document.getElementById('dragging-piece');
    if (!clone) return;

    clone.style.left = (touch.clientX - dragOffsetX) + 'px';
    clone.style.top = (touch.clientY - dragOffsetY) + 'px';

    // Highlight slot ou área de peças
    document.querySelectorAll('.puzzle-slot').forEach(s => s.classList.remove('drag-over'));
    document.getElementById('puzzle-pieces')?.classList.remove('drag-over');

    const elementBelow = document.elementFromPoint(touch.clientX, touch.clientY);
    const slot = elementBelow?.closest('.puzzle-slot');
    const piecesArea = elementBelow?.closest('.puzzle-pieces');

    if (slot) {
        slot.classList.add('drag-over');
    } else if (piecesArea) {
        piecesArea.classList.add('drag-over');
    }
}

function handlePieceTouchEnd(e) {
    document.removeEventListener('touchmove', handlePieceTouchMove);
    document.removeEventListener('touchend', handlePieceTouchEnd);

    const clone = document.getElementById('dragging-piece');
    if (clone) clone.remove();

    if (!draggedPiece) return;
    draggedPiece.style.opacity = '1';

    const touch = e.changedTouches[0];
    document.querySelectorAll('.puzzle-slot').forEach(s => s.classList.remove('drag-over'));
    document.getElementById('puzzle-pieces')?.classList.remove('drag-over');

    const elementBelow = document.elementFromPoint(touch.clientX, touch.clientY);
    const slot = elementBelow?.closest('.puzzle-slot');
    const piecesArea = elementBelow?.closest('.puzzle-pieces');

    if (slot) {
        const slotIndex = parseInt(slot.dataset.slot);
        handlePieceDrop(slot, slotIndex);
    } else if (piecesArea && dragSourceSlot !== null) {
        // Devolver peça para área de escolha
        returnPieceToPool();
    }

    draggedPiece = null;
    draggedTile = null;
    dragSourceSlot = null;
}

// ===== HANDLE DROP =====
function handlePieceDrop(targetSlot, targetSlotIndex) {
    const puzzleImage = gameConfig.puzzleImage || (THEMES[gameConfig.theme] || {}).puzzle || (THEMES[gameConfig.theme] || {}).logo || 'assets/logo-png.png';
    const isTargetFilled = targetSlot.classList.contains('filled');

    // Se soltar no mesmo slot de origem, cancelar
    if (dragSourceSlot !== null && dragSourceSlot === targetSlotIndex) {
        return;
    }

    // Se veio de um slot
    if (dragSourceSlot !== null) {
        const sourceSlot = document.querySelector(`.puzzle-slot[data-slot="${dragSourceSlot}"]`);

        if (isTargetFilled) {
            // Trocar peças entre slots
            const targetPiece = targetSlot.querySelector('.puzzle-piece');
            const targetTile = parseInt(targetPiece.dataset.tile);

            // Mover peça do target para o source
            targetPiece.remove();
            const newSourcePiece = createPuzzlePiece(targetTile, puzzleImage, true);
            if (targetTile === dragSourceSlot) newSourcePiece.classList.add('correct');
            else newSourcePiece.classList.remove('correct');
            sourceSlot.appendChild(newSourcePiece);
            placedPieces[dragSourceSlot] = targetTile;

            // Mover peça arrastada para o target
            draggedPiece.remove();
            const newTargetPiece = createPuzzlePiece(draggedTile, puzzleImage, true);
            if (draggedTile === targetSlotIndex) newTargetPiece.classList.add('correct');
            targetSlot.appendChild(newTargetPiece);
            placedPieces[targetSlotIndex] = draggedTile;

        } else {
            // Mover para slot vazio
            draggedPiece.remove();
            sourceSlot.classList.remove('filled');
            placedPieces[dragSourceSlot] = null;

            const newPiece = createPuzzlePiece(draggedTile, puzzleImage, true);
            if (draggedTile === targetSlotIndex) newPiece.classList.add('correct');
            targetSlot.appendChild(newPiece);
            targetSlot.classList.add('filled');
            placedPieces[targetSlotIndex] = draggedTile;
        }
    } else {
        // Veio da área de peças
        if (isTargetFilled) {
            // Trocar: peça do slot vai para área, peça arrastada vai para slot
            const targetPiece = targetSlot.querySelector('.puzzle-piece');
            const targetTile = parseInt(targetPiece.dataset.tile);

            // Mover peça do slot para área
            targetPiece.remove();
            const returnedPiece = createPuzzlePiece(targetTile, puzzleImage, false);
            document.getElementById('puzzle-pieces').appendChild(returnedPiece);

            // Colocar peça arrastada no slot
            draggedPiece.remove();
            const newPiece = createPuzzlePiece(draggedTile, puzzleImage, true);
            if (draggedTile === targetSlotIndex) newPiece.classList.add('correct');
            targetSlot.appendChild(newPiece);
            placedPieces[targetSlotIndex] = draggedTile;
        } else {
            // Colocar em slot vazio
            draggedPiece.remove();
            const newPiece = createPuzzlePiece(draggedTile, puzzleImage, true);
            if (draggedTile === targetSlotIndex) newPiece.classList.add('correct');
            targetSlot.appendChild(newPiece);
            targetSlot.classList.add('filled');
            placedPieces[targetSlotIndex] = draggedTile;
        }
    }

    playSoundEffect('place');
    moves++;
    document.getElementById('puzzle-moves').textContent = moves;

    // Verificar vitória
    if (isPuzzleSolved()) {
        playSoundEffect('victory');
        setTimeout(showVictory, 500);
    }
}

// ===== RETURN PIECE TO POOL =====
function returnPieceToPool() {
    if (dragSourceSlot === null) return;

    const puzzleImage = gameConfig.puzzleImage || (THEMES[gameConfig.theme] || {}).puzzle || (THEMES[gameConfig.theme] || {}).logo || 'assets/logo-png.png';
    const sourceSlot = document.querySelector(`.puzzle-slot[data-slot="${dragSourceSlot}"]`);

    // Remover do slot
    draggedPiece.remove();
    sourceSlot.classList.remove('filled');
    placedPieces[dragSourceSlot] = null;

    // Adicionar na área de peças
    const returnedPiece = createPuzzlePiece(draggedTile, puzzleImage, false);
    document.getElementById('puzzle-pieces').appendChild(returnedPiece);

    moves++;
    document.getElementById('puzzle-moves').textContent = moves;
}

// =====================================================
// QUIZ (Verdadeiro ou Falso)
// =====================================================
function startQuizGame() {
    playSoundEffect('click');
    enterGameMode();
    currentGame = 'quiz';
    moves = 0;
    currentQuestionIndex = 0;
    correctAnswers = 0;
    quizAnswered = false;

    // Selecionar perguntas por nível: 2 fáceis, 3 médias, 5 difíceis
    const allQuestions = gameConfig.quizQuestions;

    const easyQuestions = shuffleArray(allQuestions.filter(q => q.level === 'easy'));
    const mediumQuestions = shuffleArray(allQuestions.filter(q => q.level === 'medium'));
    const hardQuestions = shuffleArray(allQuestions.filter(q => q.level === 'hard'));
    const otherQuestions = shuffleArray(allQuestions.filter(q => !q.level)); // Perguntas sem nível definido

    // Selecionar a quantidade desejada de cada nível
    let selectedQuestions = [
        ...easyQuestions.slice(0, 2),
        ...mediumQuestions.slice(0, 3),
        ...hardQuestions.slice(0, 5)
    ];

    // Se não tiver perguntas suficientes com níveis, completar com perguntas sem nível ou repetir
    if (selectedQuestions.length < 10 && otherQuestions.length > 0) {
        const remaining = 10 - selectedQuestions.length;
        selectedQuestions = [...selectedQuestions, ...otherQuestions.slice(0, remaining)];
    }

    // Embaralhar as perguntas selecionadas
    quizQuestions = shuffleArray(selectedQuestions);

    document.getElementById('quiz-timer').textContent = '00:00';
    document.getElementById('quiz-total').textContent = quizQuestions.length;
    document.getElementById('quiz-score').textContent = `0/${quizQuestions.length}`;

    showScreen('screen-quiz');
    startTimer('quiz-timer');

    showQuestion();
}

function showQuestion() {
    if (currentQuestionIndex >= quizQuestions.length) {
        moves = correctAnswers;
        playSoundEffect('victory');
        setTimeout(showVictory, 500);
        return;
    }

    const question = quizQuestions[currentQuestionIndex];
    quizAnswered = false;

    // Atualizar UI
    document.getElementById('quiz-current').textContent = currentQuestionIndex + 1;
    document.getElementById('quiz-question').textContent = question.question;

    // Atualizar barra de progresso
    const progress = ((currentQuestionIndex) / quizQuestions.length) * 100;
    document.getElementById('quiz-progress-bar').style.width = progress + '%';

    // Resetar botões
    const btnTrue = document.getElementById('btn-true');
    const btnFalse = document.getElementById('btn-false');
    btnTrue.disabled = false;
    btnFalse.disabled = false;
    btnTrue.classList.remove('correct', 'wrong');
    btnFalse.classList.remove('correct', 'wrong');

    // Esconder feedback
    document.getElementById('quiz-feedback').classList.remove('show', 'correct', 'wrong');
}

function answerQuiz(answer) {
    if (quizAnswered) return;
    quizAnswered = true;

    const question = quizQuestions[currentQuestionIndex];
    const isCorrect = answer === question.answer;

    const btnTrue = document.getElementById('btn-true');
    const btnFalse = document.getElementById('btn-false');
    const feedback = document.getElementById('quiz-feedback');

    // Desabilitar botões
    btnTrue.disabled = true;
    btnFalse.disabled = true;

    // Mostrar resultado visual nos botões
    if (isCorrect) {
        playSoundEffect('correct');
        if (answer) {
            btnTrue.classList.add('correct');
        } else {
            btnFalse.classList.add('correct');
        }
        correctAnswers++;
    } else {
        playSoundEffect('wrong');
        if (answer) {
            btnTrue.classList.add('wrong');
            btnFalse.classList.add('correct');
        } else {
            btnFalse.classList.add('wrong');
            btnTrue.classList.add('correct');
        }
    }

    // Atualizar placar
    document.getElementById('quiz-score').textContent = `${correctAnswers}/${quizQuestions.length}`;

    // Mostrar feedback com mensagem de conscientização (sempre aparece)
    feedback.classList.remove('correct', 'wrong');
    feedback.classList.add('show', isCorrect ? 'correct' : 'wrong');
    feedback.querySelector('.feedback-icon').innerHTML = isCorrect
        ? '<i class="fas fa-check-circle"></i>'
        : '<i class="fas fa-times-circle"></i>';

    // Sempre mostrar a mensagem de conscientização
    let feedbackText = isCorrect ? 'Correto! ' : 'Incorreto! ';
    if (question.awareness) {
        feedbackText += question.awareness;
    }
    feedback.querySelector('.feedback-text').textContent = feedbackText;

    // Próxima pergunta após delay (aumentado para dar tempo de ler a conscientização)
    setTimeout(() => {
        currentQuestionIndex++;
        showQuestion();
    }, 3000);
}

// ===== PREVENIR ZOOM EM TOUCH =====
document.addEventListener('gesturestart', (e) => e.preventDefault());
document.addEventListener('gesturechange', (e) => e.preventDefault());
document.addEventListener('gestureend', (e) => e.preventDefault());

let lastTouchEnd = 0;
document.addEventListener('touchend', (e) => {
    const tag = e.target.tagName.toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
        e.preventDefault();
    }
    lastTouchEnd = now;
}, false);

// ===== DADOS DOS JOGADORES =====
const PLAYERS_STORAGE_KEY = 'game_players_data';

function getPlayersData() {
    const data = localStorage.getItem(PLAYERS_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
}

/** Só os dígitos — a comparação de CPF não pode depender da máscara. */
function cpfLimpo(valor) {
    return String(valor || '').replace(/\D/g, '');
}

/**
 * Guarda um cadastro.
 *
 * ## Uma pessoa, uma linha
 * O CPF é a identidade do cadastro. Se a mesma pessoa jogar de novo, o registro
 * dela é ATUALIZADO — não nasce outro. Assim a lista final tem uma linha por
 * pessoa, que é o que serve para contato depois, e não uma linha por partida.
 *
 * O que é preservado: o `id`, a data e a hora do PRIMEIRO cadastro. O que é
 * atualizado: nome e consentimento (a pessoa pode ter corrigido), mais a
 * contagem de partidas e a última vez que jogou.
 *
 * Sem CPF (modo simples, só nome) não há como saber que é a mesma pessoa —
 * cada partida vira uma linha, como antes.
 */
function savePlayerData(playerData) {
    const players = getPlayersData();
    const cpf = cpfLimpo(playerData.cpf);
    const agora = new Date();

    const carimbo = {
        timestamp: agora.toISOString(),
        date: agora.toLocaleDateString('pt-BR'),
        time: agora.toLocaleTimeString('pt-BR')
    };

    // ---- Mesma pessoa: atualiza ----
    if (cpf.length === 11) {
        const i = players.findIndex(p => cpfLimpo(p.cpf) === cpf);
        if (i >= 0) {
            const atualizado = {
                ...players[i],
                name: playerData.name || players[i].name,
                cpf: playerData.cpf || players[i].cpf,
                consent: playerData.consent === true || players[i].consent === true,
                registered: playerData.registered === true || players[i].registered === true,
                vezes: (Number(players[i].vezes) || 1) + 1,
                ultimaVez: carimbo.timestamp
            };
            players[i] = atualizado;
            localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(players));

            if (typeof BancoOffline !== 'undefined') {
                BancoOffline.persistir(atualizado);
            }
            return atualizado;
        }
    }

    // ---- Pessoa nova ----
    // Date.now() repete se dois cadastros caírem no mesmo milissegundo, e o id
    // é a chave usada na junção das cópias — o sufixo garante que dois
    // registros nunca se confundam.
    const registro = {
        ...playerData,
        id: `${Date.now()}${Math.random().toString(36).slice(2, 6)}`,
        ...carimbo,
        vezes: 1,
        ultimaVez: carimbo.timestamp
    };

    players.push(registro);
    localStorage.setItem(PLAYERS_STORAGE_KEY, JSON.stringify(players));

    // Cópia no IndexedDB e no arquivo CSV do disco (ver storage.js). É
    // assíncrono e nunca lança: se a cópia falhar, o cadastro já está salvo
    // aqui e a pessoa não pode ser impedida de jogar por causa disso.
    if (typeof BancoOffline !== 'undefined') {
        BancoOffline.persistir(registro);
    }

    return registro;
}

function exportPlayersCSV() {
    const players = getPlayersData();
    if (players.length === 0) {
        alert('Nenhum dado para exportar!');
        return;
    }

    // Usa o mesmo formato do arquivo gravado automaticamente (storage.js): um
    // formato só no projeto, então o que se exporta à mão pode ser restaurado
    // depois, e vice-versa.
    if (typeof BancoOffline !== 'undefined') {
        BancoOffline.baixarCSV();
        return;
    }

    // Retaguarda, caso o storage.js não tenha sido carregado.
    const escapar = (v) => {
        const t = String(v ?? '');
        return /[;"\n\r]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
    };
    const headers = ['ID', 'Nome', 'CPF', 'Consentimento', 'Cadastro completo',
                     'Data', 'Hora', 'Vezes que jogou', 'Última vez', 'Timestamp'];
    const rows = players.map(p => [
        p.id, p.name, p.cpf,
        p.consent ? 'Sim' : 'Não',
        p.registered ? 'Sim' : 'Não',
        p.date, p.time,
        Number(p.vezes) || 1,
        p.ultimaVez || p.timestamp || '',
        p.timestamp
    ].map(escapar));

    const csvContent = [headers.join(';'), ...rows.map(r => r.join(';'))].join('\r\n');
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `jogadores_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
}

function clearPlayersData() {
    if (confirm('Tem certeza que deseja limpar TODOS os dados dos jogadores? Esta ação não pode ser desfeita!')) {
        localStorage.removeItem(PLAYERS_STORAGE_KEY);
        alert('Dados limpos com sucesso!');
        if (typeof renderPlayersTable === 'function') {
            renderPlayersTable();
        }
        if (typeof updateStats === 'function') {
            updateStats();
        }
    }
}

function getPlayersStats() {
    const players = getPlayersData();
    const today = new Date().toLocaleDateString('pt-BR');
    const todayPlayers = players.filter(p => p.date === today);
    const withRegistration = players.filter(p => p.registered);
    const gamesCompleted = parseInt(localStorage.getItem('games_completed') || '0');

    return {
        total: players.length,
        today: todayPlayers.length,
        withRegistration: withRegistration.length,
        onlyName: players.length - withRegistration.length,
        gamesCompleted: gamesCompleted
    };
}

// ===== FORMULÁRIO DE CADASTRO =====
function isRegistrationEnabled() {
    return gameConfig.registrationEnabled === true;
}

function formatCPF(input) {
    let value = input.value.replace(/\D/g, '');
    if (value.length > 11) value = value.slice(0, 11);
    if (value.length > 9) {
        value = `${value.slice(0, 3)}.${value.slice(3, 6)}.${value.slice(6, 9)}-${value.slice(9)}`;
    } else if (value.length > 6) {
        value = `${value.slice(0, 3)}.${value.slice(3, 6)}.${value.slice(6)}`;
    } else if (value.length > 3) {
        value = `${value.slice(0, 3)}.${value.slice(3)}`;
    }
    input.value = value;
}

function validateCPF(cpf) {
    const clean = cpf.replace(/\D/g, '');
    if (clean.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(clean)) return false; // 111.111.111-11 etc
    let sum = 0;
    for (let i = 0; i < 9; i++) sum += parseInt(clean[i]) * (10 - i);
    let digit = 11 - (sum % 11);
    if (digit >= 10) digit = 0;
    if (parseInt(clean[9]) !== digit) return false;
    sum = 0;
    for (let i = 0; i < 10; i++) sum += parseInt(clean[i]) * (11 - i);
    digit = 11 - (sum % 11);
    if (digit >= 10) digit = 0;
    return parseInt(clean[10]) === digit;
}

function isDeduplicationEnabled() {
    return gameConfig.deduplicationEnabled === true;
}

function checkDuplicateCPF(cpf) {
    if (!cpf || !isDeduplicationEnabled()) return false;
    const cleanCpf = cpf.replace(/\D/g, '');
    if (cleanCpf.length !== 11) return false;
    const players = getPlayersData();
    return players.some(p => (p.cpf || '').replace(/\D/g, '') === cleanCpf);
}

function submitRegistration() {
    const name = document.getElementById('reg-name').value.trim();
    const cpf = document.getElementById('reg-cpf').value.trim();
    const consent = document.getElementById('reg-consent').checked;

    if (!name) {
        alert('Por favor, informe seu nome!');
        return;
    }

    if (!consent) {
        alert('Você precisa autorizar o uso dos seus dados para continuar!');
        return;
    }

    // Validação e deduplicação por CPF
    if (cpf) {
        if (!validateCPF(cpf)) {
            alert('CPF inválido! Por favor, informe um CPF válido.');
            return;
        }
    }

    // A verificação de CPF decide se a pessoa PODE jogar de novo:
    //
    //   LIGADA   → CPF obrigatório e quem já jogou é barrado aqui.
    //   DESLIGADA→ pode jogar à vontade. Se informar CPF, o `savePlayerData`
    //              reconhece a pessoa e ATUALIZA o cadastro dela em vez de
    //              criar outra linha — a lista final continua com uma linha
    //              por pessoa.
    if (isDeduplicationEnabled()) {
        if (!cpf || !validateCPF(cpf)) {
            alert('Por favor, informe um CPF válido! A verificação de CPF está ativada.');
            return;
        }
        if (checkDuplicateCPF(cpf)) {
            alert('Este CPF já foi cadastrado! Cada pessoa pode jogar apenas uma vez.');
            return;
        }
    }

    // Salvar dados
    savePlayerData({
        name: name,
        cpf: cpf,
        consent: consent,
        registered: true
    });

    // Definir nome do jogador
    playerName = name.split(' ')[0]; // Primeiro nome
    document.getElementById('welcome-name').textContent = playerName;

    // Limpar formulário
    document.getElementById('register-form').reset();

    // Ir para seleção de jogos
    showScreen('screen-start');
}

// ===== IR PARA SELEÇÃO DE JOGOS =====
function goToGameSelection() {
    playSoundEffect('click');
    getPlayerName();

    // Salvar dados mesmo no modo simples (só nome)
    if (!isRegistrationEnabled()) {
        savePlayerData({
            name: playerName,
            consent: false,
            registered: false
        });
    }

    document.getElementById('welcome-name').textContent = playerName;
    showScreen('screen-start');
}

// ===== SPLASH SCREEN =====
// ===== ATALHO DO OPERADOR PARA O PAINEL =====

/** Toques necessários no canto. */
const TOQUES_PARA_PAINEL = 5;

/**
 * Intervalo máximo ENTRE dois toques.
 *
 * Conta de um toque para o outro, não do primeiro até o último: medir a janela
 * total obrigaria o operador a ser rápido, e quem toca com calma perderia a
 * contagem sem entender por quê. Assim ele pode ir no ritmo dele, desde que não
 * pare no meio — e uma sequência acidental, espaçada, não abre o painel.
 */
const INTERVALO_ENTRE_TOQUES_MS = 2000;

/**
 * Cria uma área invisível no canto superior esquerdo que, tocada 5 vezes
 * seguidas, abre o painel de controle.
 *
 * ## Por que precisa existir
 * A engrenagem do painel fica na tela de escolha do jogo — ou seja, só depois
 * de se cadastrar. Com a verificação de CPF ligada, o operador que já jogou é
 * barrado no cadastro e **nunca mais consegue chegar ao painel**. Em tela cheia
 * (kiosk), sem barra de endereço, ficaria sem saída.
 *
 * ## Por que um canto, e não um CPF mestre
 * Um CPF fixo que qualquer pessoa possa digitar é adivinhável, e o painel tem
 * o botão "Limpar Dados" — alguém do público poderia apagar o evento inteiro.
 * O canto não aparece na tela, não é anunciado e não deixa rastro na lista de
 * jogadores.
 *
 * Funciona em QUALQUER tela: cadastro, jogo, resultado.
 */
function criarAtalhoDoPainel() {
    if (document.getElementById('atalho-painel')) return;
    // No próprio painel o atalho não faz sentido (o game.js é carregado lá
    // também) e ainda cobriria a primeira aba do menu lateral.
    if (!document.getElementById('screen-splash')) return;

    const area = document.createElement('div');
    area.id = 'atalho-painel';
    area.setAttribute('aria-hidden', 'true');
    area.style.cssText = [
        'position:fixed', 'top:0', 'left:0',
        'width:70px', 'height:70px',
        'z-index:99999',
        'background:transparent',
        'cursor:default',
    ].join(';');

    let toques = 0;
    let ultimoToque = 0;

    const contar = (e) => {
        e.stopPropagation();
        e.preventDefault();

        const agora = Date.now();
        // Recomeça se demorou demais DESDE O TOQUE ANTERIOR.
        if (agora - ultimoToque > INTERVALO_ENTRE_TOQUES_MS) toques = 0;
        ultimoToque = agora;
        toques += 1;

        // Um retorno discreto para o operador saber que está contando, sem
        // chamar atenção de quem estiver por perto.
        area.style.background = `rgba(255,255,255,${0.03 * toques})`;
        setTimeout(() => { area.style.background = 'transparent'; }, 250);

        if (toques >= TOQUES_PARA_PAINEL) {
            toques = 0;
            window.location.href = 'dashboard.html';
        }
    };

    area.addEventListener('pointerdown', contar, true);
    document.body.appendChild(area);
}

function initSplashScreen() {
    createSplashParticles();
    criarAtalhoDoPainel();

    // Adiciona evento de clique na splash screen
    const splashScreen = document.getElementById('screen-splash');
    splashScreen.addEventListener('click', handleSplashClick);
    splashScreen.addEventListener('touchend', handleSplashClick);
}

function handleSplashClick(e) {
    e.preventDefault();
    const splashScreen = document.getElementById('screen-splash');

    // Remove os listeners para evitar múltiplos cliques
    splashScreen.removeEventListener('click', handleSplashClick);
    splashScreen.removeEventListener('touchend', handleSplashClick);

    // Vai para a tela apropriada
    if (isRegistrationEnabled()) {
        showScreen('screen-register');
    } else {
        showScreen('screen-name');
    }
}


function createSplashParticles() {
    // Sem partículas - fundo limpo
}

// =====================================================
// DASHBOARD
// =====================================================
let tempConfig = {};
let newQuestionAnswer = true;
let newQuestionLevel = 'medium';

function initDashboard() {
    tempConfig = { ...gameConfig };

    // Cor principal
    document.getElementById('config-color').value = tempConfig.primaryColor;
    document.getElementById('color-preview').textContent = tempConfig.primaryColor;

    // Remover listeners antigos clonando elementos
    const colorInput = document.getElementById('config-color');
    const newColorInput = colorInput.cloneNode(true);
    colorInput.parentNode.replaceChild(newColorInput, colorInput);

    newColorInput.addEventListener('input', (e) => {
        tempConfig.primaryColor = e.target.value;
        document.getElementById('color-preview').textContent = e.target.value;
        document.documentElement.style.setProperty('--cor-amarelo', e.target.value);
    });

    // Cor secundária
    const secondaryColor = tempConfig.secondaryColor || '#868fc6';
    document.getElementById('config-color-secondary').value = secondaryColor;
    document.getElementById('color-secondary-preview').textContent = secondaryColor;

    const colorSecondaryInput = document.getElementById('config-color-secondary');
    const newColorSecondaryInput = colorSecondaryInput.cloneNode(true);
    colorSecondaryInput.parentNode.replaceChild(newColorSecondaryInput, colorSecondaryInput);

    newColorSecondaryInput.addEventListener('input', (e) => {
        tempConfig.secondaryColor = e.target.value;
        document.getElementById('color-secondary-preview').textContent = e.target.value;
        document.documentElement.style.setProperty('--cor-roxo', e.target.value);
    });

    // Logo preview
    if (tempConfig.logo) {
        document.getElementById('logo-preview').src = tempConfig.logo;
    } else {
        document.getElementById('logo-preview').src = 'assets/logo-png.png';
    }

    // Puzzle preview
    if (tempConfig.puzzleImage) {
        document.getElementById('puzzle-preview').src = tempConfig.puzzleImage;
    } else {
        const themeLogo = (THEMES[tempConfig.theme] || {}).logo || 'assets/logo-png.png';
        document.getElementById('puzzle-preview').src = themeLogo;
    }

    renderQuizQuestions();
    renderIconsGrid();
}

function switchDashTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));

    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
    document.getElementById(tabId).classList.add('active');
}

function previewLogo(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => {
            tempConfig.logo = e.target.result;
            document.getElementById('logo-preview').src = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function resetLogo() {
    tempConfig.logo = null;
    document.getElementById('logo-preview').src = 'assets/logo-png.png';
    document.getElementById('config-logo').value = '';
}

function previewPuzzle(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => {
            tempConfig.puzzleImage = e.target.result;
            document.getElementById('puzzle-preview').src = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function resetPuzzleImage() {
    tempConfig.puzzleImage = null;
    const themeLogo = (THEMES[tempConfig.theme] || {}).logo || 'assets/logo-png.png';
    document.getElementById('puzzle-preview').src = themeLogo;
    document.getElementById('config-puzzle').value = '';
}

function renderQuizQuestions() {
    const list = document.getElementById('quiz-questions-list');
    list.innerHTML = '';

    const levelLabels = { easy: '🟢', medium: '🟡', hard: '🔴' };
    const levelNames = { easy: 'Fácil', medium: 'Médio', hard: 'Difícil' };

    tempConfig.quizQuestions.forEach((q, index) => {
        const item = document.createElement('div');
        item.className = 'question-item';
        const levelEmoji = levelLabels[q.level] || '⚪';
        const levelName = levelNames[q.level] || 'Sem nível';
        item.innerHTML = `
            <span class="q-level" title="${levelName}">${levelEmoji}</span>
            <span class="q-text">${q.question}</span>
            <span class="q-answer ${q.answer ? 'true' : 'false'}">${q.answer ? 'V' : 'F'}</span>
            <button class="btn-delete-q" onclick="deleteQuestion(${index})"><i class="fas fa-trash"></i></button>
        `;
        list.appendChild(item);
    });

    // Mostrar contagem por nível
    const easyCount = tempConfig.quizQuestions.filter(q => q.level === 'easy').length;
    const mediumCount = tempConfig.quizQuestions.filter(q => q.level === 'medium').length;
    const hardCount = tempConfig.quizQuestions.filter(q => q.level === 'hard').length;

    const countInfo = document.getElementById('quiz-level-count');
    if (countInfo) {
        countInfo.innerHTML = `🟢 Fácil: ${easyCount} | 🟡 Médio: ${mediumCount} | 🔴 Difícil: ${hardCount}`;
    }
}

function setNewAnswer(value) {
    newQuestionAnswer = value;
    document.getElementById('answer-true').classList.toggle('active', value);
    document.getElementById('answer-false').classList.toggle('active', !value);
}

function setNewLevel(level) {
    newQuestionLevel = level;
    document.querySelectorAll('.level-btn').forEach(btn => btn.classList.remove('active'));
    const activeBtn = document.querySelector(`.level-btn[data-level="${level}"]`);
    if (activeBtn) activeBtn.classList.add('active');
}

function addQuizQuestion() {
    const textarea = document.getElementById('new-question');
    const awarenessInput = document.getElementById('new-awareness');
    const question = textarea.value.trim();
    const awareness = awarenessInput ? awarenessInput.value.trim() : '';

    if (!question) {
        alert('Digite uma pergunta!');
        return;
    }

    if (!awareness) {
        alert('Digite a mensagem de conscientização!');
        return;
    }

    tempConfig.quizQuestions.push({
        question: question,
        answer: newQuestionAnswer,
        level: newQuestionLevel,
        awareness: awareness
    });

    textarea.value = '';
    if (awarenessInput) awarenessInput.value = '';
    renderQuizQuestions();
}

function deleteQuestion(index) {
    if (tempConfig.quizQuestions.length <= 3) {
        alert('O quiz precisa ter pelo menos 3 perguntas!');
        return;
    }
    tempConfig.quizQuestions.splice(index, 1);
    renderQuizQuestions();
}

function renderIconsGrid() {
    const grid = document.getElementById('icons-grid');
    grid.innerHTML = '';

    const selectedNames = tempConfig.memoryIcons.map(i => i.name);

    AVAILABLE_ICONS.forEach(iconData => {
        const item = document.createElement('div');
        item.className = 'icon-item' + (selectedNames.includes(iconData.name) ? ' selected' : '');
        item.innerHTML = `<img src="${iconData.image}" alt="${iconData.name}" style="width:40px;height:40px;object-fit:contain;">`;
        item.title = iconData.name;
        item.onclick = () => toggleIcon(iconData, item);
        grid.appendChild(item);
    });

    updateIconsCount();
}

function toggleIcon(iconData, element) {
    const index = tempConfig.memoryIcons.findIndex(i => i.name === iconData.name);

    if (index >= 0) {
        tempConfig.memoryIcons.splice(index, 1);
        element.classList.remove('selected');
    } else {
        tempConfig.memoryIcons.push(iconData);
        element.classList.add('selected');
    }

    updateIconsCount();
}

function updateIconsCount() {
    const count = tempConfig.memoryIcons.length;
    document.getElementById('selected-count').textContent = count;
    document.getElementById('selected-count').style.color = count >= 8 ? '#4ade80' : '#ff6b6b';
}

function saveAllConfig() {
    if (tempConfig.memoryIcons.length < 8) {
        alert('Selecione pelo menos 8 ícones para o jogo da memória!');
        return;
    }

    if (tempConfig.quizQuestions.length < 3) {
        alert('Adicione pelo menos 3 perguntas para o quiz!');
        return;
    }

    gameConfig = { ...tempConfig };
    saveConfig(gameConfig);

    alert('Configurações salvas com sucesso!');
    goToStart();
}

function resetAllConfig() {
    if (confirm('Deseja restaurar todas as configurações para o padrão?')) {
        tempConfig = resetConfig();
        gameConfig = { ...DEFAULT_CONFIG };
        initDashboard();
        alert('Configurações restauradas!');
    }
}

// ===== INICIALIZAÇÃO =====
document.addEventListener('DOMContentLoaded', () => {
    // Aplicar configurações salvas
    applyConfig(gameConfig);

    // Inicializar sistema de música
    initMusic();

    showScreen('screen-splash');
    initSplashScreen();
});
