const pupil = document.querySelector('.pupil');
const iris = document.querySelector('.eye-iris');
const eye = document.querySelector('.eye');
const audio = document.getElementById('ambient');
const screenFlash = document.querySelector('.screen-flash');
const finalMessage = document.getElementById('finalMessage');

/* Дополнительные слои поверх фона */
const scanlines = document.createElement('div');
scanlines.className = 'scanlines-layer';
document.body.appendChild(scanlines);

const rings = document.createElement('div');
rings.className = 'rings-layer';
document.body.appendChild(rings);

// Фразы для жутких вспышек (фоновые, не завязаны на глаз)
const phrases = [
    'I KNOW WHERE YOU ARE',
    'DON\'T MOVE',
    'I SEE YOU',
    'BEHIND YOU',
    'STOP LOOKING',
    'IT SEES EVERYTHING',
    'YOU ARE NOT ALONE',
    'IT\'S WATCHING',
    'CAN YOU FEEL IT?'
];

// Мягкая громкость
audio.volume = 0.3;

/* Запуск музыки строго по первому действию пользователя (клик/тап/клавиша), с 5 секунды. [web:129][web:133] */
let audioStarted = false;

function startAudioOnce() {
    if (audioStarted) return;
    audioStarted = true;
    audio.currentTime = 5;   // пропускаем вступление
    audio.play().catch(() => {});
}

['pointerdown', 'keydown'].forEach(evt => {
    document.addEventListener(evt, startAudioOnce, { once: true });
});

/* Вспышка текста (фоновые фразы) */
function spawnFlashText(x, y) {
    const el = document.createElement('div');
    el.className = 'flash-text';
    el.textContent = phrases[Math.floor(Math.random() * phrases.length)];

    const offsetX = (Math.random() - 0.5) * 220;
    const offsetY = (Math.random() - 0.5) * 140;

    el.style.left = `${x + offsetX}px`;
    el.style.top = `${y + offsetY}px`;

    document.body.appendChild(el);

    const duration = 2200 + Math.random() * 800;

    el.animate([
        { opacity: 0, transform: 'scale(0.8)', filter: 'blur(3px)' },
        { opacity: 1, transform: 'scale(1)',   filter: 'blur(0px)' },
        { opacity: 0, transform: 'scale(1.1)', filter: 'blur(2px)' }
    ], {
        duration,
        easing: 'ease-in-out'
    });

    setTimeout(() => el.remove(), duration + 200);
}

/* Короткий «моргание/фликер» экрана */
function flashScreen(intensity = 1) {
    screenFlash.style.transition = 'opacity 0.08s ease';
    screenFlash.style.opacity = 0.4 * intensity;

    setTimeout(() => {
        screenFlash.style.opacity = 0;
    }, 90);
}

/* Слежение за курсором — только transform */
document.addEventListener('mousemove', (e) => {
    const irisRect = iris.getBoundingClientRect();
    const irisCenterX = irisRect.left + irisRect.width / 2;
    const irisCenterY = irisRect.top + irisRect.height / 2;

    const dx = e.clientX - irisCenterX;
    const dy = e.clientY - irisCenterY;

    const angle = Math.atan2(dy, dx);

    let normX = dx / (window.innerWidth * 0.4);
    let normY = dy / (window.innerHeight * 0.4);

    normX = Math.max(-1, Math.min(1, normX));
    normY = Math.max(-1, Math.min(1, normY));

    const maxOffsetX = irisRect.width * 0.16;
    const maxOffsetY = irisRect.height * 0.22;

    const offsetX = normX * maxOffsetX;
    const offsetY = normY * maxOffsetY;

    pupil.style.transform =
        `translate(-50%, -50%) translate(${offsetX}px, ${offsetY}px) rotate(${angle}rad)`;

    const tiltScale = 1 + (Math.abs(normX) + Math.abs(normY)) * 0.03;
    const irisShiftX = offsetX * 0.22;
    const irisShiftY = offsetY * 0.22;

    iris.style.transform =
        `translate(-50%, -50%) translate(${irisShiftX}px, ${irisShiftY}px) scale(${tiltScale})`;
});

/* Счётчик кликов по глазу и финальный скример */
let eyeClickCount = 0;
const MAX_CLICKS = 20;

eye.addEventListener('click', () => {
    if (finalMessage.classList.contains('visible')) return;

    eyeClickCount += 1;

    // Клик-эффект
    eye.classList.add('clicked');
    document.body.classList.add('shake');
    flashScreen(0.7);

    setTimeout(() => {
        eye.classList.remove('clicked');
        document.body.classList.remove('shake');
    }, 260);

    if (eyeClickCount >= MAX_CLICKS) {
        triggerFinalMessage();
    }
});

/* Финальная сцена: глаз исчезает, текст на весь экран */
function triggerFinalMessage() {
    const eyeContainer = document.querySelector('.eye-container');
    if (eyeContainer) {
        eyeContainer.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
        eyeContainer.style.opacity = '0';
        eyeContainer.style.transform = 'translate(-50%, -50%) scale(0.7)';
        setTimeout(() => {
            eyeContainer.style.display = 'none';
        }, 800);
    }

    flashScreen(1);

    setTimeout(() => {
        finalMessage.classList.add('visible');
    }, 400);
}

/* Фоновые вспышки текста по всей странице */
setInterval(() => {
    if (finalMessage.classList.contains('visible')) return;

    const bursts = 1 + Math.floor(Math.random() * 2);

    for (let b = 0; b < bursts; b++) {
        const baseX = Math.random() * window.innerWidth;
        const baseY = Math.random() * window.innerHeight;
        const count = 2 + Math.floor(Math.random() * 3);

        for (let i = 0; i < count; i++) {
            const jitterX = (Math.random() - 0.5) * 200;
            const jitterY = (Math.random() - 0.5) * 100;
            spawnFlashText(baseX + jitterX, baseY + jitterY);
        }
    }
}, 1600);

/* Периодическое лёгкое моргание экрана */
setInterval(() => {
    if (finalMessage.classList.contains('visible')) return;
    if (Math.random() < 0.5) {
        flashScreen(0.5);
    }
}, 5000);
