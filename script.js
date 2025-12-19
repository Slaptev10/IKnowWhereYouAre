const pupil = document.querySelector('.pupil');
const audio = document.getElementById('ambient');

// Запуск звука при клике (autoplay policy)
document.addEventListener('click', () => {
    audio.play().catch(() => {});
}, { once: true });

// Отслеживание курсора
document.addEventListener('mousemove', (e) => {
    const rect = document.body.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const mouseX = e.clientX;
    const mouseY = e.clientY;
    
    const angle = Math.atan2(mouseY - centerY, mouseX - centerX);
    const distance = Math.min(30, Math.hypot(mouseX - centerX, mouseY - centerY) / 20);
    
    pupil.style.transform = `translate(-50%, -50%) rotate(${angle}rad) translateX(${distance}px)`;
    
    if (distance > 25) {
        document.body.style.filter = 'hue-rotate(180deg) saturate(2)';
        setTimeout(() => document.body.style.filter = '', 200);
    }
});

// Рандомные моргания
setInterval(() => {
    pupil.style.animation = 'blink 0.1s';
    setTimeout(() => pupil.style.animation = '', 100);
}, Math.random() * 3000 + 2000);
