/**
 * JJ BLAST - GAME.JS COMPLETO
 * VERSÃO SINISTRA - Todas Melhorias Implementadas
 */

if (window.jjblastLoaded) {
    console.warn('⚠️ JJ BLAST já carregado');
} else {
    window.jjblastLoaded = true;

    // ============================================
    // SUPABASE CONFIG
    // ============================================
    const SUPABASE_URL = 'https://ofuumnsskbxkziskemkd.supabase.co';
    const SUPABASE_KEY = 'sb_publishable_RK413Mlx9VeiaUXWnru2qw_z7-XTCvM';

    let supabaseClient = null;
    let isOnline = false;

    // ============================================
    // SETTINGS
    // ============================================
    const SETTINGS = {
        sound: true,
        vibration: true,
        particles: true,
        music: true,
        nightMode: false
    };

    // ============================================
    // THEMES
    // ============================================
    const THEMES = {
        cyberpunk: { id: 'cyberpunk', name: 'Cyberpunk', icon: '🎨', colors: ['#00f3ff', '#ff0055', '#bc13fe'], requirement: 0, class: '' },
        green: { id: 'green', name: 'Neon Green', icon: '🟢', colors: ['#00ff9d', '#00f3ff', '#00ff66'], requirement: 2000, class: 'theme-green' },
        sunset: { id: 'sunset', name: 'Sunset Orange', icon: '🌅', colors: ['#ffaa00', '#ff0055', '#ff6600'], requirement: 5000, class: 'theme-sunset' },
        ice: { id: 'ice', name: 'Ice Blue', icon: '🔵', colors: ['#00ccff', '#0099ff', '#0066ff'], requirement: 10000, class: 'theme-ice' },
        gold: { id: 'gold', name: 'Gold Edition', icon: '🟡', colors: ['#ffd700', '#ffaa00', '#ff8800'], requirement: 20000, class: 'theme-gold' },
        inferno: { id: 'inferno', name: '🔥 INFERNO', icon: '💀', colors: ['#ff0000', '#ff6600', '#ff9900'], requirement: 50000, class: 'theme-inferno' }
    };

    let currentTheme = 'cyberpunk';

    // ============================================
    // GAME MODES
    // ============================================
    const GAME_MODES = {
        CLASSIC: 'classic',
        ZEN: 'zen',
        TIME_ATTACK: 'time_attack',
        SURVIVAL: 'survival',
        INFERNO: 'inferno' // ✅ NOVO MODO INFERNO
    };

    // ============================================
    // DAILY CHALLENGES
    // ============================================
    const DAILY_CHALLENGES = [
        { id: 'score_500', name: 'Score 500', desc: 'Faça 500 pontos em uma partida', target: 500, type: 'score' },
        { id: 'combo_3', name: 'Combo 3x', desc: 'Alcance combo x3', target: 3, type: 'combo' },
        { id: 'lines_5', name: '5 Linhas', desc: 'Limpe 5 linhas em uma partida', target: 5, type: 'lines' },
        { id: 'survive_5min', name: 'Sobreviva', desc: 'Sobreviva por 5 minutos', target: 300, type: 'time' }
    ];

    // ============================================
    // DAILY TOURNAMENT (✅ NOVO)
    // ============================================
    const DAILY_TOURNAMENT = {
        target: 3000,
        participants: 0,
        yourRank: 0,
        endsIn: ''
    };

    // ============================================
    // GAME STATE
    // ============================================
    const STATE = {
        grid: [],
        score: 0,
        combo: 0,
        maxCombo: 0,
        pieces: [null, null, null],
        nextPiece: null,
        isDragging: false,
        dragData: null,
        dragClone: null,
        dragOffsetX: 0,
        dragOffsetY: 0,
        playerName: 'Agent',
        audioCtx: null,
        gameActive: false,
        lives: 3,
        linesCleared: 0,
        gamesPlayed: 0,
        gameMode: GAME_MODES.CLASSIC,
        timeRemaining: 60,
        timerInterval: null,
        dailyRewardClaimed: false,
        playerRank: 'Bronze',
        totalScoreAllTime: 0,
        bgmPlaying: false,
        audioInitialized: false,
        coins: 0,
        streakCount: 0,
        lastMoveCleared: false,
        tutorialCompleted: false,
        dailyChallenge: null,
        powerUps: {
            shuffle: 3,
            bomb: 2,
            extraLife: 1
        },
        rotationAngle: 0,
        
        // ✅ NOVO: SISTEMA DE XP/NÍVEL
        level: 1,
        xp: 0,
        xpToNextLevel: 100,
        loginStreak: 1,
        
        // ✅ NOVO: ESTADOS ESPECIAIS
        furyMode: false,
        furyModeTimer: null,
        bulletTime: false,
        bulletTimeTimer: null,
        hotPieceActive: false,
        
        // ✅ NOVO: DESBLOQUEÁVEIS
        unlockedModes: ['classic', 'zen', 'time_attack'],
        skins: ['default'],
        currentSkin: 'default'
    };

    // ============================================
    // CONFIG
    // ============================================
    const CONFIG = {
        GRID_SIZE: 8,
        COLORS: ['c-1', 'c-2', 'c-3', 'c-4', 'c-5', 'c-gold'],
        HOT_COLOR: 'c-hot',
        MAX_PARTICLES: 200,
        SHAPES: [
            [[1]], [[1,1]], [[1],[1]], [[1,1,1]], [[1],[1],[1]],
            [[1,1,1,1]], [[1],[1],[1],[1]], [[1,1],[1,1]],
            [[1,0],[1,1]], [[0,1],[1,1]], [[1,1,1],[0,1,0]],
            [[1,1,0],[0,1,1]], [[0,1,1],[1,1,0]], [[1,0,0],[1,1,1]],
            [[1,1,1],[1,0,0]], [[1,1,1],[1,0,1]], [[1,0,1],[1,1,1]],
            [[1,1],[1,0],[1,0]], [[1,1],[0,1],[0,1]],
            [[1,1,1,1,1]], [[1],[1],[1],[1],[1]],
            [[1,1,1],[0,0,1]], [[1,0],[1,0],[1,1]], [[0,1],[0,1],[1,1]]
        ],
        RANKS: [
            { name: 'Bronze', minScore: 0, color: '#cd7f32' },
            { name: 'Prata', minScore: 1000, color: '#c0c0c0' },
            { name: 'Ouro', minScore: 3000, color: '#ffd700' },
            { name: 'Platina', minScore: 5000, color: '#00f3ff' },
            { name: 'Diamante', minScore: 10000, color: '#ff0055' },
            { name: 'Lendário', minScore: 20000, color: '#bc13fe' },
            { name: '🔥 INFERNO', minScore: 50000, color: '#ff0000' }
        ],
        POWERUP_COSTS: {
            shuffle: 50,
            bomb: 100,
            extraLife: 200
        },
        // ✅ XP POR AÇÃO
        XP_VALUES: {
            line: 10,
            combo: 5,
            perfect: 50,
            game: 20
        }
    };

    const DOM = {};

    // ============================================
    // AUDIO SYSTEM (✅ COM MÚSICA DINÂMICA)
    // ============================================
    const AudioSys = {
        bgmOscillators: [],
        bgmInterval: null,
        bgmPlaying: false,
        bgmNoteIndex: 0,
        bgmAudio: null,
        melody: [261.63, 329.63, 392.00, 523.25, 392.00, 329.63, 261.63, 329.63, 392.00, 440.00, 523.25, 659.25, 523.25, 440.00, 392.00, 329.63],
        
        // ✅ FRASES DE VOZ (Sintetizadas)
        voiceMessages: {
            combo3: 'Combo!',
            combo5: 'Unstoppable!',
            combo10: 'Godlike!',
            perfect: 'Perfect!',
            gameOver: 'Game Over...'
        },
        
        init: () => {
            if (STATE.audioInitialized) return;
            AudioSys.bgmAudio = document.getElementById('bgm-mp3');
            if (AudioSys.bgmAudio) {
                AudioSys.bgmAudio.volume = 0.05;
                AudioSys.bgmAudio.loop = true;
            }
            STATE.audioInitialized = true;
        },
        
        initAudioContext: () => {
            if (!STATE.audioCtx) {
                try {
                    STATE.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                    if (STATE.audioCtx.state === 'suspended') STATE.audioCtx.resume();
                } catch (e) { console.warn('AudioContext:', e.message); }
            }
        },
        
        // ✅ MÚSICA DINÂMICA (ACELERA COM COMBO)
        updateBGMSpeed: () => {
            if (!AudioSys.bgmAudio) return;
            
            if (STATE.furyMode) {
                AudioSys.bgmAudio.playbackRate = 2.0;
            } else if (STATE.combo >= 10) {
                AudioSys.bgmAudio.playbackRate = 1.5;
            } else if (STATE.combo >= 5) {
                AudioSys.bgmAudio.playbackRate = 1.3;
            } else if (STATE.combo >= 3) {
                AudioSys.bgmAudio.playbackRate = 1.1;
            } else {
                AudioSys.bgmAudio.playbackRate = 1.0;
            }
            
            // ✅ QUASE GAME OVER - Música fica tensa
            if (STATE.lives <= 1 && STATE.gameActive) {
                AudioSys.bgmAudio.volume = 0.02;
            } else {
                AudioSys.bgmAudio.volume = 0.05;
            }
        },
        
        playBGM: () => {
            if (!SETTINGS.music || AudioSys.bgmPlaying) return;
            AudioSys.initAudioContext();
            if (AudioSys.bgmAudio) {
                AudioSys.bgmAudio.play().then(() => { AudioSys.bgmPlaying = true; })
                    .catch(() => AudioSys.start8BitBGM());
            } else {
                AudioSys.start8BitBGM();
            }
        },
        
        start8BitBGM: () => {
            if (!STATE.audioCtx || AudioSys.bgmPlaying) return;
            AudioSys.bgmPlaying = true;
            AudioSys.bgmNoteIndex = 0;
            AudioSys.bgmInterval = setInterval(() => {
                if (!AudioSys.bgmPlaying || !SETTINGS.music) { clearInterval(AudioSys.bgmInterval); return; }
                AudioSys.playNote(AudioSys.melody[AudioSys.bgmNoteIndex], 0.15);
                AudioSys.bgmNoteIndex = (AudioSys.bgmNoteIndex + 1) % AudioSys.melody.length;
            }, 180);
        },
        
        stopBGM: () => {
            AudioSys.bgmPlaying = false;
            if (AudioSys.bgmAudio) { AudioSys.bgmAudio.pause(); AudioSys.bgmAudio.currentTime = 0; }
            if (AudioSys.bgmInterval) { clearInterval(AudioSys.bgmInterval); AudioSys.bgmInterval = null; }
            AudioSys.bgmOscillators.forEach(osc => { try { osc.stop(); } catch(e) {} });
            AudioSys.bgmOscillators = [];
        },
        
        playNote: (freq, duration) => {
            if (!STATE.audioCtx) return;
            const osc = STATE.audioCtx.createOscillator();
            const gain = STATE.audioCtx.createGain();
            osc.connect(gain); gain.connect(STATE.audioCtx.destination);
            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, STATE.audioCtx.currentTime);
            gain.gain.setValueAtTime(0.05, STATE.audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, STATE.audioCtx.currentTime + duration);
            osc.start(); osc.stop(STATE.audioCtx.currentTime + duration);
        },
        
        // ✅ VOZ SINTETIZADA
        playVoice: (type) => {
            if (!SETTINGS.sound || !window.speechSynthesis) return;
            
            const msg = new SpeechSynthesisUtterance(AudioSys.voiceMessages[type]);
            msg.lang = 'en-US';
            msg.rate = 1.2;
            msg.pitch = 0.8;
            msg.volume = 0.5;
            window.speechSynthesis.speak(msg);
        },
        
        play: (type) => {
            if (!SETTINGS.sound || !STATE.audioCtx) return;
            const ctx = STATE.audioCtx;
            const now = ctx.currentTime;
            
            const createSound = (oscType, freq, duration, gainVal = 0.1) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain); gain.connect(ctx.destination);
                osc.type = oscType;
                osc.frequency.setValueAtTime(freq, now);
                gain.gain.setValueAtTime(gainVal, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
                osc.start(now); osc.stop(now + duration);
            };
            
            switch(type) {
                case 'pop': createSound('sine', 400, 0.1); break;
                case 'place': createSound('triangle', 200, 0.15, 0.2); break;
                case 'clear': [440, 554, 659, 880].forEach((f, i) => createSound('sine', f, 0.5, 0.05)); break;
                case 'clearBig': [440, 554, 659, 784, 880, 1046].forEach((f, i) => createSound('sine', f, 0.6, 0.08)); break;
                case 'gameover': 
                    createSound('sawtooth', 200, 1, 0.3); 
                    AudioSys.playVoice('gameOver');
                    break;
                case 'combo': createSound('square', 300, 0.3, 0.15); break;
                case 'comboHigh': [400, 500, 600, 700].forEach((f, i) => setTimeout(() => createSound('square', f, 0.2, 0.12), i * 50)); break;
                case 'life_lost': createSound('sawtooth', 150, 0.3, 0.2); break;
                case 'timer_warning': createSound('square', 800, 0.2, 0.1); break;
                case 'button': createSound('sine', 600, 0.1, 0.1); break;
                case 'unlock': [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => createSound('sine', f, 0.5, 0.1), i * 100)); break;
                case 'streak': createSound('square', 500, 0.4, 0.2); break;
                case 'powerup': [600, 700, 800, 900, 1000].forEach((f, i) => setTimeout(() => createSound('sine', f, 0.15, 0.1), i * 40)); break;
                case 'rotate': createSound('triangle', 350, 0.1, 0.15); break;
                case 'tutorial': createSound('sine', 500, 0.2, 0.1); break;
                case 'fury': [200, 300, 400, 500, 600, 700, 800].forEach((f, i) => setTimeout(() => createSound('sawtooth', f, 0.1, 0.15), i * 30)); break;
                case 'levelup': [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => setTimeout(() => createSound('sine', f, 0.3, 0.15), i * 80)); break;
                case 'hot': createSound('square', 600, 0.4, 0.2); break;
                case 'critical': [400, 500, 600, 700, 800, 900, 1000, 1100].forEach((f, i) => setTimeout(() => createSound('sawtooth', f, 0.1, 0.15), i * 40)); break;
            }
        }
    };

    // ============================================
    // HAPTIC
    // ============================================
    function haptic(type = 'light') {
        if (!SETTINGS.vibration || !navigator.vibrate) return;
        const patterns = {
            light: [10], medium: [20], heavy: [30],
            success: [50, 50, 50], error: [100, 50, 100],
            combo: [20, 30, 20, 30, 20], timer: [50, 50, 50, 50, 50],
            streak: [40, 40, 40, 40, 40],
            powerup: [30, 30, 30, 30, 30, 30, 30],
            rotate: [15, 15],
            fury: [50, 50, 50, 50, 50, 50, 50, 50, 50, 50],
            levelup: [100, 100, 100, 100, 100],
            critical: [80, 80, 80, 80, 80, 80, 80, 80]
        };
        navigator.vibrate(patterns[type] || patterns.light);
    }

    // ============================================
    // SCREEN SHAKE
    // ============================================
    function screenShake(intensity = 5) {
        document.body.style.animation = 'none';
        document.body.offsetHeight;
        document.body.style.animation = `shake ${0.3}s ease-out`;
    }

    // ============================================
    // FLOATING SCORE
    // ============================================
    function showFloatingScore(x, y, points, color = 'var(--neon-green)', text = null) {
        const el = document.createElement('div');
        el.className = 'floating-score';
        el.innerText = text || `+${points}`;
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        el.style.color = color;
        el.style.textShadow = `0 0 10px ${color}`;
        el.style.fontSize = points > 500 ? '2rem' : '1.5rem';
        el.style.fontWeight = 'bold';
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1000);
    }

    // ============================================
    // SCREEN FLASH
    // ============================================
    function showScreenFlash(color = 'rgba(0, 243, 255, 0.3)') {
        const flash = document.createElement('div');
        flash.style.cssText = `position:fixed;top:0;left:0;width:100%;height:100%;background:${color};z-index:999;pointer-events:none;animation:fadeOut 0.5s;`;
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), 500);
    }

    // ============================================
    // PERFECT CLEAR
    // ============================================
    function showPerfectClear() {
        const el = document.createElement('div');
        el.className = 'perfect-clear';
        el.innerText = 'PERFECT! 💎';
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1000);
    }

    // ============================================
    // ✅ CRITICAL HIT (NOVO)
    // ============================================
    function showCriticalHit() {
        const el = document.createElement('div');
        el.style.cssText = `position:fixed;top:30%;left:50%;transform:translate(-50%,-50%);font-size:4rem;color:#ff0055;font-family:var(--font-display);font-weight:bold;text-shadow:0 0 30px #ff0055;z-index:1000;animation:popIn 0.3s;pointer-events:none;`;
        el.innerText = '💥 CRITICAL!';
        document.body.appendChild(el);
        AudioSys.play('critical');
        haptic('critical');
        setTimeout(() => el.remove(), 1500);
    }

    // ============================================
    // ✅ BIG COMBO MESSAGE (NOVO)
    // ============================================
    function showBigComboMessage(combo) {
        if (combo < 5) return;
        
        const messages = {
            5: '🔥 COMBO x5!',
            10: '💀 COMBO x10!',
            15: '👑 LENDÁRIO!',
            20: '🎮 GOD MODE!',
            25: '💎 DIVINO!',
            30: '🔥 INFERNO!'
        };
        
        const msg = messages[combo] || `🔥 COMBO x${combo}!`;
        const el = document.createElement('div');
        el.style.cssText = `position:fixed;top:40%;left:50%;transform:translate(-50%,-50%) scale(0);font-size:3.5rem;color:#ff6600;font-family:var(--font-display);font-weight:bold;text-shadow:0 0 40px #ff6600, 0 0 80px #ff3300;z-index:1000;animation:popIn 0.5s forwards;pointer-events:none;`;
        el.innerText = msg;
        document.body.appendChild(el);
        
        if (combo >= 10) {
            AudioSys.playVoice('combo10');
        } else if (combo >= 5) {
            AudioSys.playVoice('combo5');
        }
        
        setTimeout(() => el.remove(), 2000);
    }

    // ============================================
    // STREAK EFFECT
    // ============================================
    function showStreakEffect(count, x, y) {
        if (count < 3) return;
        const el = document.createElement('div');
        el.style.cssText = `position:fixed;left:${x}px;top:${y}px;transform:translate(-50%,-50%);font-size:2.5rem;z-index:1000;pointer-events:none;animation:popIn 0.5s;color:#ff6600;text-shadow:0 0 20px #ff6600;font-weight:bold;`;
        el.innerText = `${count}x STREAK! 🔥`;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1000);
    }

    // ============================================
    // ✅ LEVEL UP EFFECT (NOVO)
    // ============================================
    function showLevelUp() {
        const el = document.createElement('div');
        el.style.cssText = `position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:linear-gradient(135deg, #ffd700, #ff6600);padding:40px 60px;border-radius:30px;color:white;font-family:var(--font-display);font-size:2rem;z-index:1000;text-align:center;box-shadow:0 0 50px #ffd700, 0 0 100px #ff6600;animation:popIn 0.5s;`;
        el.innerHTML = `
            <div style="font-size:4rem">⭐</div>
            <div>LEVEL UP!</div>
            <div style="font-size:1.5rem;margin-top:10px">Nível ${STATE.level}</div>
            <div style="font-size:1rem;margin-top:10px;color:#ffcc00">+50 💰</div>
        `;
        document.body.appendChild(el);
        AudioSys.play('levelup');
        haptic('levelup');
        setTimeout(() => el.remove(), 3000);
    }

    // ============================================
    // ✅ FURY MODE EFFECT (NOVO)
    // ============================================
    function activateFuryMode() {
        if (STATE.furyMode) return;
        
        STATE.furyMode = true;
        document.body.style.filter = 'hue-rotate(90deg) contrast(1.3) saturate(1.5)';
        document.body.classList.add('fury-mode');
        
        // Power-ups grátis!
        const originalCosts = { ...CONFIG.POWERUP_COSTS };
        CONFIG.POWERUP_COSTS.shuffle = 0;
        CONFIG.POWERUP_COSTS.bomb = 0;
        CONFIG.POWERUP_COSTS.extraLife = 0;
        
        AudioSys.play('fury');
        haptic('fury');
        
        const el = document.createElement('div');
        el.style.cssText = `position:fixed;top:10%;left:50%;transform:translateX(-50%);font-size:2.5rem;color:#ff0000;font-family:var(--font-display);font-weight:bold;text-shadow:0 0 30px #ff0000;z-index:1000;animation:popIn 0.5s;`;
        el.innerText = '🔥 FURY MODE! 🔥';
        document.body.appendChild(el);
        
        STATE.furyModeTimer = setTimeout(() => {
            STATE.furyMode = false;
            document.body.style.filter = '';
            document.body.classList.remove('fury-mode');
            CONFIG.POWERUP_COSTS = originalCosts;
            el.remove();
        }, 10000);
    }

    // ============================================
    // ✅ BULLET TIME (NOVO)
    // ============================================
    function activateBulletTime() {
        if (STATE.bulletTime) return;
        
        STATE.bulletTime = true;
        document.body.style.filter = 'contrast(1.5) saturate(2)';
        
        const el = document.createElement('div');
        el.style.cssText = `position:fixed;top:15%;left:50%;transform:translateX(-50%);font-size:1.5rem;color:#00f3ff;font-family:var(--font-display);font-weight:bold;text-shadow:0 0 20px #00f3ff;z-index:1000;`;
        el.innerText = '⏱️ BULLET TIME';
        document.body.appendChild(el);
        
        STATE.bulletTimeTimer = setTimeout(() => {
            STATE.bulletTime = false;
            document.body.style.filter = '';
            el.remove();
        }, 3000);
    }

    // ============================================
    // PARTICLES
    // ============================================
    const Particles = {
        ctx: null, items: [], animationFrame: null,
        init: () => { Particles.ctx = DOM.canvas.getContext('2d'); Particles.resize(); },
        resize: () => { if (DOM.canvas) { DOM.canvas.width = window.innerWidth; DOM.canvas.height = window.innerHeight; } },
        spawn: (x, y, colorClass, type = 'normal') => {
            if (!SETTINGS.particles) return;
            if (Particles.items.length >= CONFIG.MAX_PARTICLES) return;
            const colors = { 
                'c-gold': '#ffd700',
                'c-1': '#00f3ff',
                'c-2': '#ff0055',
                'c-3': '#bc13fe',
                'c-4': '#00ff9d',
                'c-5': '#ffaa00',
                'c-hot': '#ff6600'
            };
            const color = colors[colorClass] || getComputedStyle(document.documentElement).getPropertyValue(`--${colorClass.replace('c-', 'neon-')}`).trim() || '#00f3ff';
            const count = type === 'explosion' ? 30 : 15;
            const speed = type === 'explosion' ? 30 : 18;
            for (let i = 0; i < count; i++) {
                Particles.items.push({ x, y, vx: (Math.random() - 0.5) * speed, vy: (Math.random() - 0.5) * speed, life: 1.0, color, size: Math.random() * 6 + 3, gravity: 0.4 });
            }
        },
        spawnMany: (x, y, colorClass, count = 50) => {
            for (let i = 0; i < count; i++) {
                setTimeout(() => Particles.spawn(x + (Math.random() - 0.5) * 100, y + (Math.random() - 0.5) * 100, colorClass, 'explosion'), i * 10);
            }
        },
        update: () => {
            if (!Particles.ctx || (!STATE.gameActive && Particles.items.length === 0)) return;
            const ctx = Particles.ctx;
            ctx.clearRect(0, 0, DOM.canvas.width, DOM.canvas.height);
            for (let i = Particles.items.length - 1; i >= 0; i--) {
                const p = Particles.items[i];
                p.x += p.vx; p.y += p.vy; p.vy += p.gravity; p.life -= 0.02;
                if (p.life <= 0) { Particles.items.splice(i, 1); }
                else { ctx.globalAlpha = p.life; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); }
            }
            if (Particles.items.length > 0 || STATE.gameActive) Particles.animationFrame = requestAnimationFrame(Particles.update);
        },
        stop: () => { if (Particles.animationFrame) cancelAnimationFrame(Particles.animationFrame); }
    };

    // ============================================
    // TUTORIAL SYSTEM
    // ============================================
    function showTutorial() {
        if (STATE.tutorialCompleted) return;
        
        const steps = [
            { text: 'Bem-vindo ao JJ BLAST! 🎮', duration: 2000 },
            { text: 'Arraste as peças para o tabuleiro', duration: 2500 },
            { text: 'Complete linhas ou colunas para ganhar pontos', duration: 2500 },
            { text: 'Faça combos para multiplicar seus pontos! 🔥', duration: 2500 },
            { text: 'Combo x10 ativa FURY MODE! 💀', duration: 2500 },
            { text: 'Boa sorte!', duration: 1500 }
        ];
        
        let currentStep = 0;
        
        const showStep = () => {
            if (currentStep >= steps.length) {
                STATE.tutorialCompleted = true;
                localStorage.setItem('jjblast_tutorial', 'true');
                return;
            }
            
            const overlay = document.createElement('div');
            overlay.style.cssText = 'position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:rgba(0,0,0,0.9);padding:30px 50px;border-radius:20px;color:white;font-family:var(--font-display);font-size:1.2rem;z-index:1000;text-align:center;border:2px solid var(--neon-blue);box-shadow:0 0 30px var(--neon-blue);';
            overlay.innerText = steps[currentStep].text;
            document.body.appendChild(overlay);
            
            AudioSys.play('tutorial');
            
            setTimeout(() => {
                overlay.remove();
                currentStep++;
                showStep();
            }, steps[currentStep].duration);
        };
        
        showStep();
    }

    // ============================================
    // ✅ LOGIN STREAK (NOVO)
    // ============================================
    function checkLoginStreak() {
        const lastLogin = localStorage.getItem('jjblast_last_login');
        const today = new Date().toDateString();
        
        if (lastLogin !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastLogin === yesterday.toDateString()) {
                STATE.loginStreak++;
            } else {
                STATE.loginStreak = 1;
            }
            
            localStorage.setItem('jjblast_last_login', today);
            localStorage.setItem('jjblast_streak', STATE.loginStreak);
            
            if (STATE.loginStreak >= 3) {
                STATE.coins += 100;
                showFloatingScore(window.innerWidth / 2, window.innerHeight / 2, 100, '#ffd700', '🔥 STREAK BONUS!');
            }
        }
    }

    // ============================================
    // ✅ XP SYSTEM (NOVO)
    // ============================================
    function addXP(amount) {
        STATE.xp += amount;
        
        if (STATE.xp >= STATE.xpToNextLevel) {
            STATE.level++;
            STATE.xp = 0;
            STATE.xpToNextLevel = Math.floor(STATE.xpToNextLevel * 1.5);
            STATE.coins += 50;
            showLevelUp();
            
            // Desbloqueia modo Inferno no nível 10
            if (STATE.level >= 10 && !STATE.unlockedModes.includes('inferno')) {
                STATE.unlockedModes.push('inferno');
                showUnlockNotification('🔥 MODO INFERNO DESBLOQUEADO!');
            }
        }
        
        updateXPUI();
    }

    function updateXPUI() {
        const el = document.getElementById('xp-display');
        if (!el) return;
        
        const percent = (STATE.xp / STATE.xpToNextLevel) * 100;
        el.innerHTML = `
            <div style="font-size:0.7rem;color:#aaa;">NÍVEL ${STATE.level}</div>
            <div style="background:rgba(255,255,255,0.1);border-radius:5px;height:6px;overflow:hidden;">
                <div style="background:var(--neon-green);width:${percent}%;height:100%;transition:width 0.3s;"></div>
            </div>
            <div style="font-size:0.6rem;color:#888;">${STATE.xp}/${STATE.xpToNextLevel} XP</div>
        `;
    }

    // ============================================
    // DAILY CHALLENGE
    // ============================================
    function generateDailyChallenge() {
        const today = new Date().toDateString();
        const lastChallenge = localStorage.getItem('jjblast_daily_challenge_date');
        
        if (lastChallenge === today) {
            const saved = localStorage.getItem('jjblast_daily_challenge');
            if (saved) {
                STATE.dailyChallenge = JSON.parse(saved);
                return;
            }
        }
        
        const challenge = DAILY_CHALLENGES[Math.floor(Math.random() * DAILY_CHALLENGES.length)];
        STATE.dailyChallenge = { ...challenge, progress: 0, completed: false };
        
        localStorage.setItem('jjblast_daily_challenge_date', today);
        localStorage.setItem('jjblast_daily_challenge', JSON.stringify(STATE.dailyChallenge));
        
        // ✅ Gera torneio diário
        DAILY_TOURNAMENT.participants = Math.floor(Math.random() * 200) + 50;
        DAILY_TOURNAMENT.yourRank = Math.floor(Math.random() * DAILY_TOURNAMENT.participants);
        DAILY_TOURNAMENT.endsIn = `${Math.floor(Math.random() * 12) + 12}h ${Math.floor(Math.random() * 60)}m`;
    }

    function updateDailyChallenge(type, value) {
        if (!STATE.dailyChallenge || STATE.dailyChallenge.completed) return;
        if (STATE.dailyChallenge.type !== type) return;
        
        STATE.dailyChallenge.progress = Math.max(STATE.dailyChallenge.progress, value);
        
        if (STATE.dailyChallenge.progress >= STATE.dailyChallenge.target) {
            STATE.dailyChallenge.completed = true;
            STATE.coins += 100;
            localStorage.setItem('jjblast_coins', STATE.coins);
            showFloatingScore(window.innerWidth / 2, window.innerHeight / 2, 100, '#ffd700', '🎯 DESAFIO COMPLETO!');
            AudioSys.play('unlock');
            haptic('success');
        }
        
        localStorage.setItem('jjblast_daily_challenge', JSON.stringify(STATE.dailyChallenge));
        updateDailyChallengeUI();
    }

    function updateDailyChallengeUI() {
        const el = document.getElementById('daily-challenge-display');
        if (!el || !STATE.dailyChallenge) return;
        
        const progress = Math.min(STATE.dailyChallenge.progress, STATE.dailyChallenge.target);
        const percent = (progress / STATE.dailyChallenge.target) * 100;
        
        el.innerHTML = `
            <div style="font-size:0.8rem;color:#aaa;margin-bottom:5px;">🎯 DESAFIO DIÁRIO</div>
            <div style="font-size:0.9rem;">${STATE.dailyChallenge.desc}</div>
            <div style="background:rgba(255,255,255,0.1);border-radius:5px;margin-top:5px;height:8px;overflow:hidden;">
                <div style="background:var(--neon-green);width:${percent}%;height:100%;transition:width 0.3s;"></div>
            </div>
            <div style="font-size:0.8rem;margin-top:5px;">${progress}/${STATE.dailyChallenge.target} ${STATE.dailyChallenge.completed ? '✅' : ''}</div>
        `;
    }

    // ============================================
    // POWER-UPS
    // ============================================
    function usePowerUp(type) {
        if (!STATE.gameActive) return;
        
        const costs = CONFIG.POWERUP_COSTS;
        
        if (type === 'shuffle' && STATE.powerUps.shuffle > 0) {
            if (!STATE.furyMode && STATE.coins < costs.shuffle) { alert('💰 Moedas insuficientes!'); return; }
            if (!STATE.furyMode) STATE.coins -= costs.shuffle;
            STATE.powerUps.shuffle--;
            localStorage.setItem('jjblast_powerups', JSON.stringify(STATE.powerUps));
            localStorage.setItem('jjblast_coins', STATE.coins);
            shufflePieces();
            AudioSys.play('powerup');
            haptic('powerup');
            showFloatingScore(window.innerWidth / 2, window.innerHeight / 2, 0, '#00f3ff', '🔀 EMBARALHAR!');
        }
        else if (type === 'bomb' && STATE.powerUps.bomb > 0) {
            if (!STATE.furyMode && STATE.coins < costs.bomb) { alert('💰 Moedas insuficientes!'); return; }
            if (!STATE.furyMode) STATE.coins -= costs.bomb;
            STATE.powerUps.bomb--;
            localStorage.setItem('jjblast_powerups', JSON.stringify(STATE.powerUps));
            localStorage.setItem('jjblast_coins', STATE.coins);
            activatePowerUpBomb();
            AudioSys.play('powerup');
            haptic('heavy');
            showFloatingScore(window.innerWidth / 2, window.innerHeight / 2, 0, '#ff3333', '💣 BOMBA!');
        }
        else if (type === 'extraLife' && STATE.powerUps.extraLife > 0 && STATE.lives < 3) {
            if (!STATE.furyMode && STATE.coins < costs.extraLife) { alert('💰 Moedas insuficientes!'); return; }
            if (!STATE.furyMode) STATE.coins -= costs.extraLife;
            STATE.powerUps.extraLife--;
            STATE.lives++;
            localStorage.setItem('jjblast_powerups', JSON.stringify(STATE.powerUps));
            localStorage.setItem('jjblast_coins', STATE.coins);
            updateLivesDisplay();
            AudioSys.play('powerup');
            haptic('success');
            showFloatingScore(window.innerWidth / 2, window.innerHeight / 2, 0, '#00ff9d', '❤️ VIDA EXTRA!');
        }
        
        updatePowerUpsUI();
    }

    function shufflePieces() {
        STATE.pieces = STATE.pieces.map(p => {
            if (p) {
                const newShape = CONFIG.SHAPES[Math.floor(Math.random() * CONFIG.SHAPES.length)];
                const newColor = CONFIG.COLORS[Math.floor(Math.random() * CONFIG.COLORS.length)];
                return { shape: newShape, color: newColor, id: p.id };
            }
            return p;
        });
        renderDock();
    }

    function activatePowerUpBomb() {
        let removed = 0;
        const indices = [];
        for (let i = 0; i < 64; i++) {
            if (STATE.grid[i] !== null) indices.push(i);
        }
        
        for (let i = 0; i < Math.min(10, indices.length); i++) {
            const randomIdx = Math.floor(Math.random() * indices.length);
            const idx = indices[randomIdx];
            if (STATE.grid[idx] !== null) {
                const cellColor = STATE.grid[idx];
                STATE.grid[idx] = null;
                const cell = DOM.grid.children[idx];
                if (cell) {
                    const rect = cell.getBoundingClientRect();
                    Particles.spawn(rect.left + rect.width / 2, rect.top + rect.height / 2, cellColor, 'explosion');
                    cell.classList.add('anim-clear');
                }
                removed++;
            }
        }
        
        setTimeout(() => updateGridVisuals(), 300);
        screenShake(10);
    }

    function updatePowerUpsUI() {
        if (DOM.powerupShuffle) DOM.powerupShuffle.innerHTML = `🔀 ${STATE.powerUps.shuffle}`;
        if (DOM.powerupBomb) DOM.powerupBomb.innerHTML = `💣 ${STATE.powerUps.bomb}`;
        if (DOM.powerupLife) DOM.powerupLife.innerHTML = `❤️ ${STATE.powerUps.extraLife}`;
    }

    // ============================================
    // PIECE ROTATION
    // ============================================
    function rotatePiece() {
        if (!STATE.isDragging || !STATE.dragData) return;
        
        const shape = STATE.dragData.shape;
        const rows = shape.length;
        const cols = shape[0].length;
        
        const rotated = [];
        for (let c = 0; c < cols; c++) {
            rotated[c] = [];
            for (let r = rows - 1; r >= 0; r--) {
                rotated[c][rows - 1 - r] = shape[r][c];
            }
        }
        
        STATE.dragData.shape = rotated;
        STATE.rotationAngle = (STATE.rotationAngle + 90) % 360;
        
        AudioSys.play('rotate');
        haptic('rotate');
        
        if (STATE.dragClone) {
            STATE.dragClone.remove();
            const newClone = createPieceDOM(STATE.dragData.shape, STATE.dragData.color, STATE.dragData.isHot);
            newClone.classList.add('drag-clone');
            newClone.style.left = STATE.dragClone.style.left;
            newClone.style.top = STATE.dragClone.style.top;
            document.body.appendChild(newClone);
            STATE.dragClone = newClone;
        }
    }

    // ============================================
    // SETTINGS
    // ============================================
    function loadSettings() {
        const saved = localStorage.getItem('jjblast_settings');
        if (saved) Object.assign(SETTINGS, JSON.parse(saved));
        currentTheme = localStorage.getItem('jjblast_theme') || 'cyberpunk';
        applyTheme(currentTheme);
        STATE.coins = parseInt(localStorage.getItem('jjblast_coins') || '0');
        STATE.tutorialCompleted = localStorage.getItem('jjblast_tutorial') === 'true';
        const powerUps = localStorage.getItem('jjblast_powerups');
        if (powerUps) STATE.powerUps = JSON.parse(powerUps);
        
        // ✅ Carrega XP/Nível
        STATE.level = parseInt(localStorage.getItem('jjblast_level') || '1');
        STATE.xp = parseInt(localStorage.getItem('jjblast_xp') || '0');
        STATE.xpToNextLevel = parseInt(localStorage.getItem('jjblast_xp_to_next') || '100');
        STATE.loginStreak = parseInt(localStorage.getItem('jjblast_streak') || '1');
        STATE.unlockedModes = JSON.parse(localStorage.getItem('jjblast_unlocked_modes') || '["classic","zen","time_attack"]');
        
        if (SETTINGS.nightMode) {
            document.body.classList.add('night-mode');
        }
        
        checkLoginStreak();
    }
    function saveSettings() { localStorage.setItem('jjblast_settings', JSON.stringify(SETTINGS)); }
    function toggleSetting(key) { 
        SETTINGS[key] = !SETTINGS[key]; 
        saveSettings(); 
        updateSettingsUI(); 
        if (key === 'music') { if (SETTINGS.music) AudioSys.playBGM(); else AudioSys.stopBGM(); }
        if (key === 'nightMode') {
            document.body.classList.toggle('night-mode', SETTINGS.nightMode);
        }
    }
    function updateSettingsUI() { ['sound', 'vibration', 'particles', 'music', 'nightMode'].forEach(key => { const toggle = document.getElementById(`toggle-${key}`); if (toggle) toggle.classList.toggle('active', SETTINGS[key]); }); }
    function togglePanel(panelId) { AudioSys.play('button'); haptic('light'); const panel = document.getElementById(panelId); if (panel) { panel.classList.toggle('hidden'); if (panelId === 'badges-panel') showBadges(); if (panelId === 'themes-panel') showThemes(); if (panelId === 'powerups-panel') showPowerUps(); } }

    // ============================================
    // THEMES
    // ============================================
    function applyTheme(themeId) {
        document.body.classList.remove('theme-green', 'theme-sunset', 'theme-ice', 'theme-gold', 'theme-inferno');
        const theme = THEMES[themeId];
        if (theme && theme.class) document.body.classList.add(theme.class);
        currentTheme = themeId;
        localStorage.setItem('jjblast_theme', themeId);
    }
    function checkThemeUnlocks() {
        const totalScore = parseInt(localStorage.getItem('jjblast_total_score') || '0');
        const unlocked = JSON.parse(localStorage.getItem('jjblast_themes') || '[]');
        if (!unlocked.includes('cyberpunk')) unlocked.push('cyberpunk');
        Object.values(THEMES).forEach(theme => {
            if (theme.id !== 'cyberpunk' && !unlocked.includes(theme.id) && totalScore >= theme.requirement) {
                unlocked.push(theme.id);
                showUnlockNotification(`🎨 Tema ${theme.name} desbloqueado!`);
            }
        });
        localStorage.setItem('jjblast_themes', JSON.stringify(unlocked));
    }
    function showUnlockNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `position:fixed;top:100px;left:50%;transform:translateX(-50%);background:linear-gradient(135deg,var(--neon-purple),var(--neon-pink));padding:15px 30px;border-radius:10px;color:white;font-family:var(--font-display);font-size:1rem;z-index:1000;animation:popIn 0.5s;`;
        notification.innerText = message;
        document.body.appendChild(notification);
        AudioSys.play('unlock'); haptic('success');
        setTimeout(() => notification.remove(), 3000);
    }
    function showThemes() {
        if (!DOM.themesList) return;
        const unlocked = JSON.parse(localStorage.getItem('jjblast_themes') || '[]');
        DOM.themesList.innerHTML = '';
        Object.values(THEMES).forEach(theme => {
            const isUnlocked = unlocked.includes(theme.id);
            const isActive = currentTheme === theme.id;
            const div = document.createElement('div');
            div.className = `theme-item ${isActive ? 'active' : ''} ${!isUnlocked ? 'locked' : ''}`;
            const dots = theme.colors.map(color => `<div class="theme-dot" style="background: ${color}"></div>`).join('');
            div.innerHTML = `<div class="theme-item-preview"><span style="font-size: 2rem">${theme.icon}</span><div><strong>${theme.name}</strong><div class="theme-color-dots">${dots}</div>${!isUnlocked ? `<div class="theme-requirement">🔓 Desbloqueia em ${theme.requirement.toLocaleString('pt-BR')} pts</div>` : ''}</div></div><button class="theme-btn ${isUnlocked ? 'select' : 'locked'}" ${!isUnlocked ? 'disabled' : ''} onclick="selectTheme('${theme.id}')">${isActive ? '✅ ATIVO' : (isUnlocked ? 'SELECIONAR' : '🔒')}</button>`;
            DOM.themesList.appendChild(div);
        });
    }
    function selectTheme(themeId) {
        AudioSys.play('button'); haptic('light');
        const unlocked = JSON.parse(localStorage.getItem('jjblast_themes') || '[]');
        if (!unlocked.includes(themeId)) { alert('🔒 Este tema ainda está bloqueado!'); return; }
        applyTheme(themeId); showThemes();
    }

    // ============================================
    // POWER-UPS PANEL
    // ============================================
    function showPowerUps() {
        if (!DOM.powerupsList) return;
        DOM.powerupsList.innerHTML = `
            <div class="powerup-item">
                <span>🔀 Embaralhar</span>
                <span>${STATE.powerUps.shuffle}x</span>
                <button onclick="buyPowerUp('shuffle', ${CONFIG.POWERUP_COSTS.shuffle})">Comprar (${CONFIG.POWERUP_COSTS.shuffle}💰)</button>
            </div>
            <div class="powerup-item">
                <span>💣 Bomba</span>
                <span>${STATE.powerUps.bomb}x</span>
                <button onclick="buyPowerUp('bomb', ${CONFIG.POWERUP_COSTS.bomb})">Comprar (${CONFIG.POWERUP_COSTS.bomb}💰)</button>
            </div>
            <div class="powerup-item">
                <span>❤️ Vida Extra</span>
                <span>${STATE.powerUps.extraLife}x</span>
                <button onclick="buyPowerUp('extraLife', ${CONFIG.POWERUP_COSTS.extraLife})">Comprar (${CONFIG.POWERUP_COSTS.extraLife}💰)</button>
            </div>
            <div style="margin-top:15px;text-align:center;color:#aaa;">💰 Suas moedas: ${STATE.coins}</div>
            <div style="margin-top:10px;text-align:center;font-size:0.8rem;color:#888;">🔥 FURY MODE: Power-ups grátis!</div>
        `;
    }

    function buyPowerUp(type, cost) {
        if (STATE.coins >= cost) {
            STATE.coins -= cost;
            STATE.powerUps[type]++;
            localStorage.setItem('jjblast_coins', STATE.coins);
            localStorage.setItem('jjblast_powerups', JSON.stringify(STATE.powerUps));
            AudioSys.play('unlock');
            haptic('success');
            showPowerUps();
            updatePowerUpsUI();
            alert(`✅ ${type} comprado!`);
        } else {
            alert('❌ Moedas insuficientes!');
        }
    }

    // ============================================
    // DAILY REWARD
    // ============================================
    function checkDailyReward() { const lastClaim = localStorage.getItem('jjblast_daily_claim'); STATE.dailyRewardClaimed = (lastClaim === new Date().toDateString()); updateDailyRewardUI(); }
    function claimDailyReward() {
        AudioSys.play('button'); haptic('light');
        if (STATE.dailyRewardClaimed) { alert('🎁 Você já coletou a recompensa de hoje!'); return; }
        const rewards = [100, 200, 300, 400, 500, 400, 300];
        const reward = rewards[new Date().getDay()] || 100;
        STATE.coins += reward;
        localStorage.setItem('jjblast_coins', STATE.coins);
        localStorage.setItem('jjblast_daily_claim', new Date().toDateString());
        STATE.dailyRewardClaimed = true;
        AudioSys.play('unlock'); haptic('success');
        showFloatingScore(window.innerWidth / 2, window.innerHeight / 2, reward);
        updateDailyRewardUI();
        alert(`🎁 Recompensa Diária: +${reward} moedas!`);
    }
    function updateDailyRewardUI() {
        if (DOM.dailyRewardBtn) {
            if (STATE.dailyRewardClaimed) { DOM.dailyRewardBtn.innerHTML = '✅ RECOMPENSA COLETADA'; DOM.dailyRewardBtn.disabled = true; DOM.dailyRewardBtn.style.opacity = '0.5'; }
            else { DOM.dailyRewardBtn.innerHTML = '🎁 COLETAR RECOMPENSA'; DOM.dailyRewardBtn.disabled = false; DOM.dailyRewardBtn.style.opacity = '1'; }
        }
    }

    // ============================================
    // RANK
    // ============================================
    function calculateRank() {
        STATE.totalScoreAllTime = parseInt(localStorage.getItem('jjblast_total_score') || '0');
        for (let i = CONFIG.RANKS.length - 1; i >= 0; i--) { if (STATE.totalScoreAllTime >= CONFIG.RANKS[i].minScore) { STATE.playerRank = CONFIG.RANKS[i].name; break; } }
        if (DOM.rankDisplay) { const rank = CONFIG.RANKS.find(r => r.name === STATE.playerRank); DOM.rankDisplay.innerHTML = `🏅 ${STATE.playerRank}`; if (rank) DOM.rankDisplay.style.color = rank.color; }
    }
    function updateTotalScore(points) { STATE.totalScoreAllTime += points; localStorage.setItem('jjblast_total_score', STATE.totalScoreAllTime); calculateRank(); checkThemeUnlocks(); }

    // ============================================
    // MODE
    // ============================================
    function selectGameMode(modeId) {
        AudioSys.play('button'); haptic('light');
        
        // ✅ Verifica se modo está desbloqueado
        if (!STATE.unlockedModes.includes(modeId)) {
            alert('🔒 Este modo ainda está bloqueado!');
            return;
        }
        
        STATE.gameMode = modeId;
        document.querySelectorAll('.mode-btn').forEach(btn => btn.classList.remove('selected'));
        event.target.classList.add('selected');
        const modeNames = { [GAME_MODES.CLASSIC]: '🎮 Clássico', [GAME_MODES.ZEN]: '🧘 Zen', [GAME_MODES.TIME_ATTACK]: '⏱️ Time Attack', [GAME_MODES.SURVIVAL]: '🛡️ Survival', [GAME_MODES.INFERNO]: '🔥 Inferno' };
        if (DOM.selectedModeText) DOM.selectedModeText.innerText = `Modo atual: ${modeNames[modeId]}`;
        if (DOM.modeIndicator) DOM.modeIndicator.innerText = modeNames[modeId];
    }

    // ============================================
    // SUPABASE
    // ============================================
    function initSupabase() { try { if (window.supabase) { supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY); testConnection(); } else updateNetworkStatus(false); } catch (err) { console.error('Supabase Erro:', err.message); updateNetworkStatus(false); } }
    async function testConnection() { try { const { error } = await supabaseClient.from('leaderboard').select('id').limit(1); isOnline = !error; updateNetworkStatus(isOnline); if (isOnline) fetchLeaderboard(); } catch (err) { isOnline = false; updateNetworkStatus(false); } }
    function updateNetworkStatus(online) { if (DOM.networkStatus) { DOM.networkStatus.style.background = online ? '#00ff9d' : '#ff0055'; DOM.networkStatus.style.boxShadow = `0 0 ${online ? '10' : '5'}px ${online ? '#00ff9d' : '#ff0055'}`; } }
    async function fetchLeaderboard() {
        if (!DOM.lbList) return;
        if (!isOnline || !supabaseClient) { DOM.lbList.innerHTML = '<li style="text-align:center; color:#ffaa00">🌐 Offline</li>'; return; }
        DOM.lbList.innerHTML = '<li style="text-align:center">🔄 Carregando...</li>';
        try {
            const { data, error } = await supabaseClient.from('leaderboard').select('*').order('score', { ascending: false }).limit(5);
            if (error) throw error;
            DOM.lbList.innerHTML = '';
            if (!data || data.length === 0) { DOM.lbList.innerHTML = '<li style="text-align:center">Seja o primeiro! 🏆</li>'; return; }
            data.forEach((entry, index) => { const li = document.createElement('li'); li.innerHTML = `#${index + 1} ${entry.player_name} <span>${entry.score}</span>`; DOM.lbList.appendChild(li); });
        } catch (err) { console.error('DB Erro:', err.message); DOM.lbList.innerHTML = '<li style="text-align:center; color:#ff0055">❌ Offline</li>'; isOnline = false; updateNetworkStatus(false); }
    }
    async function saveScoreToDB(name, score) { const sanitizedName = name.replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/script/gi, '').substring(0, 20); if (score < 100 || !isOnline || !supabaseClient) return; try { await supabaseClient.from('leaderboard').insert([{ player_name: sanitizedName, score, game_mode: STATE.gameMode }]); setTimeout(() => fetchLeaderboard(), 500); } catch (err) { console.error('DB Erro:', err.message); } }

    // ============================================
    // STATS
    // ============================================
    function loadStats() { STATE.gamesPlayed = parseInt(localStorage.getItem('jjblast_games_played') || '0'); const best = parseInt(localStorage.getItem('jjblast_best') || '0'); if (DOM.statsGames) DOM.statsGames.innerText = STATE.gamesPlayed; if (DOM.best) DOM.best.innerText = best.toLocaleString('pt-BR'); if (DOM.statsBest) DOM.statsBest.innerText = best.toLocaleString('pt-BR'); calculateRank(); checkDailyReward(); generateDailyChallenge(); }
    function saveStats() { 
        localStorage.setItem('jjblast_games_played', STATE.gamesPlayed); 
        if (STATE.score > parseInt(localStorage.getItem('jjblast_best') || '0')) localStorage.setItem('jjblast_best', STATE.score); 
        updateTotalScore(STATE.score);
        // ✅ Salva XP/Nível
        localStorage.setItem('jjblast_level', STATE.level);
        localStorage.setItem('jjblast_xp', STATE.xp);
        localStorage.setItem('jjblast_xp_to_next', STATE.xpToNextLevel);
        localStorage.setItem('jjblast_unlocked_modes', JSON.stringify(STATE.unlockedModes));
    }
    function updateLivesDisplay() {
        if (!DOM.lives) return;
        if (STATE.gameMode === GAME_MODES.ZEN) { DOM.lives.parentElement.style.display = 'none'; return; }
        DOM.lives.parentElement.style.display = 'block';
        let hearts = ''; for (let i = 0; i < STATE.lives; i++) hearts += '❤️'; for (let i = STATE.lives; i < 3; i++) hearts += '🖤';
        DOM.lives.innerText = hearts;
        DOM.lives.parentElement.classList.toggle('low-lives', STATE.lives <= 1);
    }
    function loseLife() {
        STATE.lives--; updateLivesDisplay(); AudioSys.play('life_lost'); haptic('error');
        if (STATE.lives <= 0) { setTimeout(() => triggerGameOver(), 500); }
        else { STATE.grid = new Array(64).fill(null); STATE.pieces = [null, null, null]; STATE.nextPiece = null; STATE.combo = 0; STATE.streakCount = 0; updateGridVisuals(); generatePieces(); screenShake(10); }
    }

    // ============================================
    // BADGES
    // ============================================
    const BADGES = [
        { id: 'first_1000', name: 'Iniciante', icon: '🥉', desc: 'Faça 1000 pontos' },
        { id: 'combo_5', name: 'Combo Master', icon: '🔥', desc: 'Alcance combo x5' },
        { id: 'score_5000', name: 'Lendário', icon: '👑', desc: 'Faça 5000 pontos' },
        { id: 'survivor', name: 'Sobrevivente', icon: '🛡️', desc: 'Jogue 10 partidas' },
        { id: 'perfect', name: 'Perfeito', icon: '💎', desc: 'Limpe 4+ linhas de vez' },
        { id: 'time_master', name: 'Speedster', icon: '⚡', desc: 'Faça 2000+ no Time Attack' },
        { id: 'zen_master', name: 'Zen Master', icon: '🧘', desc: 'Faça 5000+ no Modo Zen' },
        { id: 'streak_10', name: 'Em Chamas', icon: '🔥', desc: 'Faça 10 streaks' },
        { id: 'fury_mode', name: 'Fúria', icon: '💀', desc: 'Ative Fury Mode 5 vezes' },
        { id: 'inferno_clear', name: 'Inferno', icon: '🔥', desc: 'Complete uma partida no modo Inferno' }
    ];
    function showBadges() {
        if (!DOM.badgesList) return;
        const earned = JSON.parse(localStorage.getItem('jjblast_badges') || '[]');
        DOM.badgesList.innerHTML = '';
        BADGES.forEach(badge => {
            const div = document.createElement('div');
            div.className = `badge-item ${earned.includes(badge.id) ? 'earned' : 'locked'}`;
            div.innerHTML = `<span style="font-size:2rem">${earned.includes(badge.id) ? badge.icon : '🔒'}</span><div><strong>${badge.name}</strong><p style="margin:5px 0 0; font-size:0.8rem; color:#aaa">${badge.desc}</p></div>`;
            DOM.badgesList.appendChild(div);
        });
    }
    function checkBadges(gameStats) {
        const earned = JSON.parse(localStorage.getItem('jjblast_badges') || '[]');
        BADGES.forEach(badge => {
            if (earned.includes(badge.id)) return;
            let unlocked = false;
            if (badge.id === 'first_1000' && gameStats.score >= 1000) unlocked = true;
            if (badge.id === 'combo_5' && gameStats.combo >= 5) unlocked = true;
            if (badge.id === 'score_5000' && gameStats.score >= 5000) unlocked = true;
            if (badge.id === 'survivor' && STATE.gamesPlayed >= 10) unlocked = true;
            if (badge.id === 'perfect' && gameStats.maxLines >= 4) unlocked = true;
            if (badge.id === 'time_master' && STATE.gameMode === GAME_MODES.TIME_ATTACK && gameStats.score >= 2000) unlocked = true;
            if (badge.id === 'zen_master' && STATE.gameMode === GAME_MODES.ZEN && gameStats.score >= 5000) unlocked = true;
            if (badge.id === 'streak_10' && gameStats.streaks >= 10) unlocked = true;
            if (badge.id === 'fury_mode' && gameStats.furyActivations >= 5) unlocked = true;
            if (badge.id === 'inferno_clear' && STATE.gameMode === GAME_MODES.INFERNO && gameStats.score > 0) unlocked = true;
            if (unlocked) { earned.push(badge.id); showBadgeUnlock(badge); }
        });
        localStorage.setItem('jjblast_badges', JSON.stringify(earned));
    }
    function showBadgeUnlock(badge) {
        haptic('success'); AudioSys.play('unlock');
        const overlay = document.createElement('div');
        overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center;z-index:1000;';
        overlay.innerHTML = `<div style="background:linear-gradient(135deg,var(--neon-purple),var(--neon-pink));padding:30px;border-radius:20px;text-align:center;animation:popIn 0.5s;"><div style="font-size:4rem">${badge.icon}</div><h3 style="margin:10px 0">CONQUISTA!</h3><p>${badge.name}</p></div>`;
        document.body.appendChild(overlay);
        setTimeout(() => overlay.remove(), 3000);
    }

    // ============================================
    // DOM
    // ============================================
    function initDOM() {
        DOM.grid = document.getElementById('grid-board');
        DOM.dock = [document.getElementById('slot-0'), document.getElementById('slot-1'), document.getElementById('slot-2')];
        DOM.score = document.getElementById('score-display');
        DOM.lives = document.getElementById('lives-display');
        DOM.best = document.getElementById('best-display');
        DOM.combo = document.getElementById('combo-display');
        DOM.startScreen = document.getElementById('start-screen');
        DOM.gameOverScreen = document.getElementById('game-over-screen');
        DOM.finalScore = document.getElementById('final-score');
        DOM.canvas = document.getElementById('particle-canvas');
        DOM.lbList = document.getElementById('leaderboard-list');
        DOM.btnStart = document.getElementById('btn-start');
        DOM.btnRetry = document.getElementById('btn-retry');
        DOM.btnShare = document.getElementById('btn-share');
        DOM.btnBackMenu = document.getElementById('btn-back-menu');
        DOM.playerNameInput = document.getElementById('player-name');
        DOM.networkStatus = document.getElementById('network-status');
        DOM.settingsPanel = document.getElementById('settings-panel');
        DOM.badgesPanel = document.getElementById('badges-panel');
        DOM.badgesList = document.getElementById('badges-list');
        DOM.themesPanel = document.getElementById('themes-panel');
        DOM.themesList = document.getElementById('themes-list');
        DOM.loadingScreen = document.getElementById('loading-screen');
        DOM.statsGames = document.getElementById('stats-games');
        DOM.statsBest = document.getElementById('stats-best');
        DOM.statsCombo = document.getElementById('stats-combo');
        DOM.statsLines = document.getElementById('stats-lines');
        DOM.statsMode = document.getElementById('stats-mode');
        DOM.timerDisplay = document.getElementById('timer-display');
        DOM.dailyRewardBtn = document.getElementById('btn-daily-reward');
        DOM.selectedModeText = document.getElementById('selected-mode-text');
        DOM.modeIndicator = document.getElementById('mode-indicator');
        DOM.rankDisplay = document.getElementById('rank-display');
        DOM.livesBox = document.getElementById('lives-box');
        DOM.powerupsList = document.getElementById('powerups-list');
        DOM.powerupShuffle = document.getElementById('powerup-shuffle');
        DOM.powerupBomb = document.getElementById('powerup-bomb');
        DOM.powerupLife = document.getElementById('powerup-life');
    }

    // ============================================
    // INIT
    // ============================================
    function init() {
        console.log('🎮 JJ BLAST - Iniciando...');
        initDOM(); loadSettings(); updateSettingsUI(); loadStats(); checkThemeUnlocks();
        if (!DOM.grid || !DOM.btnStart) { console.error('❌ Elementos DOM faltando!'); hideLoading(); return; }
        Particles.init(); Particles.update(); initSupabase(); AudioSys.init();
        window.addEventListener('resize', () => Particles.resize());
        DOM.btnStart.addEventListener('click', () => { AudioSys.play('button'); haptic('light'); startGame(); });
        DOM.btnRetry?.addEventListener('click', () => { AudioSys.play('button'); haptic('light'); startGame(); });
        DOM.btnShare?.addEventListener('click', shareScore);
        DOM.dailyRewardBtn?.addEventListener('click', claimDailyReward);
        DOM.btnBackMenu?.addEventListener('click', () => { AudioSys.play('button'); haptic('light'); backToMenu(); });
        document.querySelectorAll('button').forEach(btn => { btn.addEventListener('click', () => { if (!btn.id || !['btn-start', 'btn-retry', 'btn-share', 'btn-back-menu'].includes(btn.id)) { AudioSys.play('button'); haptic('light'); } }); });
        
        document.addEventListener('dblclick', (e) => {
            if (STATE.isDragging) rotatePiece();
        });
        
        fetchLeaderboard();
        console.log('✅ Jogo PRONTO!');
        hideLoading();
        showStartScreen();
        
        if (!STATE.tutorialCompleted) {
            setTimeout(showTutorial, 2000);
        }
    }
    function hideLoading() { if (DOM.loadingScreen) setTimeout(() => DOM.loadingScreen.classList.add('hidden'), 1500); }
    function showStartScreen() { if (DOM.startScreen) DOM.startScreen.classList.remove('hidden'); }
    function backToMenu() { AudioSys.play('button'); haptic('light'); stopTimer(); DOM.gameOverScreen.classList.add('hidden'); DOM.startScreen.classList.remove('hidden'); if (SETTINGS.music) AudioSys.playBGM(); }

    // ============================================
    // GAME LOGIC
    // ============================================
    function startGame() {
        console.log('🚀 Starting game...', STATE.gameMode);
        AudioSys.initAudioContext();
        const nameInput = DOM.playerNameInput ? DOM.playerNameInput.value.trim() : '';
        STATE.playerName = nameInput || `Agent_${Math.floor(Math.random() * 1000)}`;
        if (SETTINGS.music) AudioSys.playBGM();
        STATE.score = 0; STATE.combo = 0; STATE.maxCombo = 0; STATE.linesCleared = 0;
        STATE.grid = new Array(64).fill(null);
        STATE.pieces = [null, null, null];
        STATE.nextPiece = null;
        STATE.isDragging = false; STATE.dragData = null; STATE.dragClone = null;
        STATE.gameActive = true;
        STATE.streakCount = 0;
        STATE.lastMoveCleared = false;
        STATE.rotationAngle = 0;
        STATE.furyMode = false;
        STATE.bulletTime = false;
        if (STATE.furyModeTimer) { clearTimeout(STATE.furyModeTimer); STATE.furyModeTimer = null; }
        if (STATE.bulletTimeTimer) { clearTimeout(STATE.bulletTimeTimer); STATE.bulletTimeTimer = null; }
        document.body.style.filter = '';
        
        // ✅ MODO INFERNO - Mais difícil
        if (STATE.gameMode === GAME_MODES.INFERNO) {
            STATE.lives = 1;
            CONFIG.GRID_SIZE = 10; // Grid maior
        } else if (STATE.gameMode === GAME_MODES.ZEN) {
            STATE.lives = 999;
        } else if (STATE.gameMode === GAME_MODES.SURVIVAL) {
            STATE.lives = 1;
        } else {
            STATE.lives = 3;
        }
        
        updateScore(0); updateLivesDisplay(); hideCombo(); stopTimer();
        DOM.startScreen.classList.add('hidden');
        DOM.gameOverScreen.classList.remove('hidden'); DOM.gameOverScreen.classList.add('hidden');
        DOM.settingsPanel?.classList.add('hidden'); DOM.badgesPanel?.classList.add('hidden'); DOM.themesPanel?.classList.add('hidden');
        renderGrid(); generatePieces();
        if (STATE.gameMode === GAME_MODES.TIME_ATTACK || STATE.gameMode === GAME_MODES.INFERNO) startTimer();
        STATE.gamesPlayed++; localStorage.setItem('jjblast_games_played', STATE.gamesPlayed);
        updatePowerUpsUI();
        updateXPUI();
        console.log('✅ Game started!');
    }
    function renderGrid() { if (!DOM.grid) return; DOM.grid.innerHTML = ''; for (let i = 0; i < 64; i++) { const cell = document.createElement('div'); cell.className = 'cell'; cell.dataset.index = i; DOM.grid.appendChild(cell); } updateGridVisuals(); }
    function updateGridVisuals() { if (!DOM.grid) return; const cells = DOM.grid.children; for (let i = 0; i < 64; i++) { cells[i].className = 'cell'; if (STATE.grid[i]) cells[i].classList.add('filled', STATE.grid[i]); } }
    function generatePieces() { 
        for (let i = 0; i < 3; i++) { 
            if (STATE.pieces[i] === null) { 
                const shape = CONFIG.SHAPES[Math.floor(Math.random() * CONFIG.SHAPES.length)]; 
                const color = CONFIG.COLORS[Math.floor(Math.random() * CONFIG.COLORS.length)];
                // ✅ 10% de chance de peça QUENTE
                const isHot = Math.random() < 0.1;
                STATE.pieces[i] = { shape, color, id: i, isHot }; 
            } 
        } 
        renderDock(); checkGameOver(); 
    }
    function renderDock() { STATE.pieces.forEach((p, i) => { if (DOM.dock[i]) { DOM.dock[i].innerHTML = ''; if (p) { const el = createPieceDOM(p.shape, p.color, p.isHot); el.dataset.slot = i; setupDrag(el, p); DOM.dock[i].appendChild(el); } } }); }
    function createPieceDOM(shape, color, isHot = false) {
        const container = document.createElement('div');
        container.className = 'draggable-piece';
        if (isHot) container.classList.add('hot-piece');
        container.style.gridTemplateColumns = `repeat(${shape[0].length}, 1fr)`;
        shape.forEach(row => {
            row.forEach(val => {
                const block = document.createElement('div');
                if (val) {
                    block.className = `p-block ${color}`;
                    if (isHot) block.classList.add('hot');
                } else block.style.visibility = 'hidden';
                container.appendChild(block);
            });
        });
        return container;
    }

    // ============================================
    // DRAG
    // ============================================
    function setupDrag(el, pieceData) {
        let clone = null; let originalOpacity = '1';
        let cleanup = () => { document.removeEventListener('pointermove', onPointerMove); document.removeEventListener('pointerup', onPointerUp); };
        const onPointerDown = (e) => {
            if (!STATE.gameActive) return; e.preventDefault();
            STATE.isDragging = true; STATE.dragData = pieceData;
            STATE.rotationAngle = 0;
            AudioSys.play('pop'); haptic('light');
            const clientX = e.clientX; const clientY = e.clientY;
            originalOpacity = el.style.opacity || '1'; el.style.opacity = '0.3';
            clone = el.cloneNode(true); clone.classList.add('drag-clone');
            const gridRect = DOM.grid.getBoundingClientRect();
            const cellSize = gridRect.width / CONFIG.GRID_SIZE;
            const blocks = clone.querySelectorAll('.p-block');
            blocks.forEach(b => { b.style.width = `${cellSize - 2}px`; b.style.height = `${cellSize - 2}px`; });
            clone.style.gridTemplateColumns = `repeat(${pieceData.shape[0].length}, 1fr)`; clone.style.gap = '2px';
            document.body.appendChild(clone); STATE.dragClone = clone;
            STATE.dragOffsetX = clone.offsetWidth / 2; STATE.dragOffsetY = clone.offsetHeight / 2;
            updateClonePosition(clientX, clientY);
            document.addEventListener('pointermove', onPointerMove, { passive: false });
            document.addEventListener('pointerup', onPointerUp);
        };
        const onPointerMove = (e) => {
            if (!STATE.isDragging || !clone) return; e.preventDefault();
            const clientX = e.clientX; const clientY = e.clientY;
            updateClonePosition(clientX, clientY); updateGhost(clientX, clientY, pieceData.shape);
        };
        const onPointerUp = (e) => {
            cleanup();
            const clientX = e.clientX; const clientY = e.clientY;
            const placed = tryPlacePiece(clientX, clientY, pieceData);
            if (placed) { STATE.pieces[pieceData.id] = null; renderDock(); AudioSys.play('place'); haptic('medium'); if (STATE.pieces.every(p => p === null)) setTimeout(generatePieces, 300); else checkGameOver(); }
            else { el.style.opacity = originalOpacity; haptic('error'); }
            if (clone) { clone.remove(); clone = null; }
            STATE.dragClone = null; STATE.isDragging = false; STATE.dragData = null; STATE.rotationAngle = 0; clearGhost();
        };
        const updateClonePosition = (x, y) => { if (!clone) return; clone.style.left = `${x - STATE.dragOffsetX}px`; clone.style.top = `${y - STATE.dragOffsetY}px`; };
        el.addEventListener('pointerdown', onPointerDown);
    }

    // ============================================
    // GHOST & PLACEMENT
    // ============================================
    function getGridCellFromPoint(clientX, clientY) { if (!DOM.grid) return null; const rect = DOM.grid.getBoundingClientRect(); if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return null; const cellSize = rect.width / CONFIG.GRID_SIZE; const col = Math.floor((clientX - rect.left) / cellSize); const row = Math.floor((clientY - rect.top) / cellSize); return { row, col }; }
    function getBestPlacement(clientX, clientY, shape) { const cell = getGridCellFromPoint(clientX, clientY); if (!cell) return null; const startRow = cell.row - Math.floor(shape.length / 2); const startCol = cell.col - Math.floor(shape[0].length / 2); return { startRow, startCol }; }
    function updateGhost(clientX, clientY, shape) { clearGhost(); const placement = getBestPlacement(clientX, clientY, shape); if (!placement) return; if (canPlace(shape, placement.startRow, placement.startCol)) drawGhost(shape, placement.startRow, placement.startCol); }
    function drawGhost(shape, startRow, startCol) { if (!DOM.grid) return; const cells = DOM.grid.children; for (let r = 0; r < shape.length; r++) { for (let c = 0; c < shape[0].length; c++) { if (shape[r][c] === 1) { const gridRow = startRow + r; const gridCol = startCol + c; if (gridRow >= 0 && gridRow < CONFIG.GRID_SIZE && gridCol >= 0 && gridCol < CONFIG.GRID_SIZE) { const idx = gridRow * CONFIG.GRID_SIZE + gridCol; if (cells[idx]) cells[idx].classList.add('ghost'); } } } } }
    function clearGhost() { if (!DOM.grid) return; const cells = DOM.grid.children; for (let cell of cells) cell.classList.remove('ghost'); }
    function canPlace(shape, startRow, startCol) { for (let r = 0; r < shape.length; r++) { for (let c = 0; c < shape[0].length; c++) { if (shape[r][c] === 1) { const gridRow = startRow + r; const gridCol = startCol + c; if (gridRow < 0 || gridRow >= CONFIG.GRID_SIZE || gridCol < 0 || gridCol >= CONFIG.GRID_SIZE) return false; const idx = gridRow * CONFIG.GRID_SIZE + gridCol; if (STATE.grid[idx] !== null) return false; } } } return true; }
    function tryPlacePiece(clientX, clientY, piece) {
        const placement = getBestPlacement(clientX, clientY, piece.shape);
        if (!placement) return false;
        if (!canPlace(piece.shape, placement.startRow, placement.startCol)) return false;
        for (let r = 0; r < piece.shape.length; r++) {
            for (let c = 0; c < piece.shape[0].length; c++) {
                if (piece.shape[r][c] === 1) {
                    const gridRow = placement.startRow + r;
                    const gridCol = placement.startCol + c;
                    const idx = gridRow * CONFIG.GRID_SIZE + gridCol;
                    STATE.grid[idx] = piece.color;
                    if (DOM.grid && DOM.grid.children[idx]) {
                        const cell = DOM.grid.children[idx];
                        const rect = cell.getBoundingClientRect();
                        Particles.spawn(rect.left + rect.width / 2, rect.top + rect.height / 2, piece.color);
                        cell.classList.add('highlight');
                        setTimeout(() => cell.classList.remove('highlight'), 500);
                    }
                }
            }
        }
        
        // ✅ PEÇA QUENTE - Bônus de pontos
        if (piece.isHot) {
            STATE.score += 500;
            updateScore(STATE.score);
            AudioSys.play('hot');
            haptic('success');
            showFloatingScore(DOM.grid.getBoundingClientRect().left + DOM.grid.getBoundingClientRect().width / 2, DOM.grid.getBoundingClientRect().top + DOM.grid.getBoundingClientRect().height / 2, 500, '#ff6600', '🔥 HOT PIECE!');
        }
        
        updateGridVisuals();
        checkLines();
        return true;
    }

    // ============================================
    // LINE CLEARING
    // ============================================
    function checkLines() {
        const rowsToClear = []; 
        const colsToClear = [];
        
        for (let r = 0; r < CONFIG.GRID_SIZE; r++) { 
            let full = true; 
            for (let c = 0; c < CONFIG.GRID_SIZE; c++) { 
                if (STATE.grid[r * CONFIG.GRID_SIZE + c] === null) { full = false; break; } 
            } 
            if (full) rowsToClear.push(r); 
        }
        for (let c = 0; c < CONFIG.GRID_SIZE; c++) { 
            let full = true; 
            for (let r = 0; r < CONFIG.GRID_SIZE; r++) { 
                if (STATE.grid[r * CONFIG.GRID_SIZE + c] === null) { full = false; break; } 
            } 
            if (full) colsToClear.push(c); 
        }
        
        const linesCleared = rowsToClear.length + colsToClear.length;
        STATE.linesCleared += linesCleared;
        
        if (linesCleared > 0) {
            updateDailyChallenge('lines', STATE.linesCleared);
            
            if (STATE.lastMoveCleared) {
                STATE.streakCount++;
                if (STATE.streakCount >= 3) {
                    AudioSys.play('streak');
                    haptic('streak');
                    showStreakEffect(STATE.streakCount, 
                        DOM.grid.getBoundingClientRect().left + DOM.grid.getBoundingClientRect().width / 2,
                        DOM.grid.getBoundingClientRect().top + DOM.grid.getBoundingClientRect().height / 2
                    );
                }
            } else {
                STATE.streakCount = 1;
            }
            STATE.lastMoveCleared = true;
            
            STATE.combo++; 
            if (STATE.combo > STATE.maxCombo) STATE.maxCombo = STATE.combo;
            const totalPoints = linesCleared * 100 * STATE.combo;
            updateScore(STATE.score + totalPoints);
            
            // ✅ XP GAIN
            addXP(CONFIG.XP_VALUES.line * linesCleared + CONFIG.XP_VALUES.combo * STATE.combo);
            
            if (linesCleared >= 4) {
                showScreenFlash('rgba(0, 243, 255, 0.4)');
            } else if (linesCleared >= 2) {
                showScreenFlash('rgba(0, 255, 157, 0.2)');
            } else {
                showScreenFlash('rgba(255, 255, 255, 0.1)');
            }
            
            if (linesCleared >= 4) {
                AudioSys.play('clearBig');
            } else {
                AudioSys.play('clear');
            }
            
            if (STATE.combo >= 5) {
                AudioSys.play('comboHigh');
                haptic('heavy');
            } else {
                AudioSys.play('combo');
                haptic('combo');
            }
            
            // ✅ MENSAGEM DE COMBO GRANDE
            showBigComboMessage(STATE.combo);
            
            // ✅ CRITICAL HIT
            if (linesCleared >= 4) {
                showCriticalHit();
                addXP(CONFIG.XP_VALUES.perfect);
            }
            
            // ✅ FURY MODE NO COMBO x10
            if (STATE.combo >= 10 && !STATE.furyMode) {
                activateFuryMode();
            }
            
            // ✅ BULLET TIME NO COMBO x15
            if (STATE.combo >= 15 && !STATE.bulletTime) {
                activateBulletTime();
            }
            
            // ✅ ATUALIZA MÚSICA DINÂMICA
            AudioSys.updateBGMSpeed();
            
            showCombo(STATE.combo);
            const gridRect = DOM.grid.getBoundingClientRect();
            showFloatingScore(gridRect.left + gridRect.width / 2, gridRect.top + gridRect.height / 2, totalPoints);
            
            if (linesCleared >= 4) { 
                screenShake(15);
                haptic('heavy'); 
                showPerfectClear();
                Particles.spawnMany(gridRect.left + gridRect.width / 2, gridRect.top + gridRect.height / 2, 'c-gold', 100);
            } else if (linesCleared >= 2) { 
                screenShake(10);
                haptic('medium');
            } else {
                screenShake(5);
                haptic('light');
            }
            
            const indicesToClear = new Set();
            rowsToClear.forEach(r => { for (let c = 0; c < CONFIG.GRID_SIZE; c++) indicesToClear.add(r * CONFIG.GRID_SIZE + c); });
            colsToClear.forEach(c => { for (let r = 0; r < CONFIG.GRID_SIZE; r++) indicesToClear.add(r * CONFIG.GRID_SIZE + c); });
            
            indicesToClear.forEach(idx => { 
                const cellColor = STATE.grid[idx] || 'c-1';
                const cell = DOM.grid.children[idx];
                
                if (cell) {
                    const rect = cell.getBoundingClientRect();
                    Particles.spawn(rect.left + rect.width / 2, rect.top + rect.height / 2, cellColor, 'explosion');
                    if (linesCleared >= 2) {
                        Particles.spawn(rect.left + rect.width / 2, rect.top + rect.height / 2, cellColor, 'explosion');
                    }
                }
                
                STATE.grid[idx] = null;
                
                if (cell) { 
                    cell.classList.add('anim-clear'); 
                }
            });
            
            updateDailyChallenge('score', STATE.score);
            updateDailyChallenge('combo', STATE.combo);
            
            setTimeout(() => updateGridVisuals(), 300);
        } else { 
            STATE.combo = 0; 
            STATE.streakCount = 0;
            STATE.lastMoveCleared = false;
            hideCombo(); 
        }
    }
    
    function updateScore(val) { STATE.score = val; if (DOM.score) DOM.score.innerText = STATE.score.toLocaleString('pt-BR'); }
    function showCombo(x) { if (!DOM.combo) return; DOM.combo.innerText = `COMBO x${x} 🔥`; DOM.combo.classList.remove('hidden'); DOM.combo.style.animation = 'none'; DOM.combo.offsetHeight; DOM.combo.style.animation = 'popIn 0.3s'; }
    function hideCombo() { if (DOM.combo) DOM.combo.classList.add('hidden'); }

    // ============================================
    // GAME OVER
    // ============================================
    function checkGameOver() { if (STATE.gameMode === GAME_MODES.ZEN) return; const remainingPieces = STATE.pieces.filter(p => p !== null); if (remainingPieces.length === 0) return; let canMove = false; for (const piece of remainingPieces) { for (let r = 0; r < CONFIG.GRID_SIZE; r++) { for (let c = 0; c < CONFIG.GRID_SIZE; c++) { if (canPlace(piece.shape, r, c)) { canMove = true; break; } } if (canMove) break; } if (canMove) break; } if (!canMove) setTimeout(() => loseLife(), 500); }
    function triggerGameOver() {
        stopTimer();
        if (STATE.furyModeTimer) { clearTimeout(STATE.furyModeTimer); STATE.furyModeTimer = null; }
        if (STATE.bulletTimeTimer) { clearTimeout(STATE.bulletTimeTimer); STATE.bulletTimeTimer = null; }
        document.body.style.filter = '';
        document.body.classList.remove('fury-mode');
        
        if (DOM.finalScore) DOM.finalScore.innerText = STATE.score.toLocaleString('pt-BR');
        if (DOM.statsCombo) DOM.statsCombo.innerText = STATE.maxCombo;
        if (DOM.statsLines) DOM.statsLines.innerText = STATE.linesCleared;
        const modeNames = { [GAME_MODES.CLASSIC]: 'Clássico', [GAME_MODES.ZEN]: 'Zen', [GAME_MODES.TIME_ATTACK]: 'Time Attack', [GAME_MODES.SURVIVAL]: 'Survival', [GAME_MODES.INFERNO]: 'Inferno' };
        if (DOM.statsMode) DOM.statsMode.innerText = modeNames[STATE.gameMode];
        if (DOM.gameOverScreen) DOM.gameOverScreen.classList.remove('hidden');
        AudioSys.play('gameover'); haptic('error');
        saveScoreToDB(STATE.playerName, STATE.score); saveStats();
        addXP(CONFIG.XP_VALUES.game);
        checkBadges({ score: STATE.score, combo: STATE.maxCombo, maxLines: 4, streaks: STATE.streakCount, furyActivations: STATE.furyMode ? 1 : 0 });
        console.log('💀 Game Over - Score:', STATE.score, 'Mode:', STATE.gameMode);
    }

    // ============================================
    // SHARE
    // ============================================
    function shareScore() { AudioSys.play('button'); haptic('light'); const modeNames = { [GAME_MODES.CLASSIC]: 'Clássico', [GAME_MODES.ZEN]: 'Zen', [GAME_MODES.TIME_ATTACK]: 'Time Attack', [GAME_MODES.SURVIVAL]: 'Survival', [GAME_MODES.INFERNO]: 'Inferno' }; const text = `Fiz ${STATE.score.toLocaleString('pt-BR')} pontos no JJ BLAST (${modeNames[STATE.gameMode]})! Consegue me superar? 😈🔥`; if (navigator.share) { navigator.share({ title: 'JJ BLAST', text, url: window.location.href }).catch(() => {}); } else { navigator.clipboard.writeText(text); alert('Score copiado! 📋'); } }

    // ============================================
    // TIMER
    // ============================================
    function updateTimerDisplay() {
        if (DOM.timerDisplay) {
            DOM.timerDisplay.innerText = `⏱️ ${STATE.timeRemaining}s`;
            if (STATE.timeRemaining <= 10) {
                DOM.timerDisplay.style.color = 'var(--neon-red)';
                DOM.timerDisplay.style.animation = 'pulse 0.5s infinite';
            } else {
                DOM.timerDisplay.style.color = 'var(--neon-yellow)';
                DOM.timerDisplay.style.animation = 'none';
            }
        }
    }
    function startTimer() {
        if (STATE.gameMode !== GAME_MODES.TIME_ATTACK && STATE.gameMode !== GAME_MODES.INFERNO) return;
        STATE.timeRemaining = STATE.gameMode === GAME_MODES.INFERNO ? 90 : 60;
        updateTimerDisplay();
        DOM.timerDisplay?.classList.remove('hidden');
        STATE.timerInterval = setInterval(() => {
            STATE.timeRemaining--;
            updateTimerDisplay();
            if (STATE.timeRemaining <= 10) { AudioSys.play('timer_warning'); haptic('timer'); }
            if (STATE.timeRemaining <= 0) { clearInterval(STATE.timerInterval); triggerGameOver(); }
        }, 1000);
    }
    function stopTimer() {
        if (STATE.timerInterval) { clearInterval(STATE.timerInterval); STATE.timerInterval = null; }
        DOM.timerDisplay?.classList.add('hidden');
    }

    // ============================================
    // START
    // ============================================
    document.addEventListener('DOMContentLoaded', () => { console.log('📄 DOM Ready'); init(); });
    if (document.readyState === 'complete' || document.readyState === 'interactive') { setTimeout(init, 10); }
}
