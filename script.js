const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');

// 1. Asset Loading
const basketImg = new Image();
basketImg.src = 'basket1.png'; // Make sure this file exists!
const starImg = new Image();
starImg.src = 'star.png';

// 2. Game State & Constants
const CANVAS_WIDTH = 1000;
const CANVAS_HEIGHT = 600;
let score = 0;
let basketColorGlow = '#0ff';

// 3. Background Setup (Stars & Grid)
const stars = [];
const numStars = 100;
const gridSpacing = 50;
let gridOffset = 0;

for (let i = 0; i < numStars; i++) {
    stars.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        size: Math.random() * 2,
        speed: Math.random() * 0.8 + 0.2,
        opacity: Math.random(),
        fadeSpeed: Math.random() * 0.02 + 0.005
    });
}

// 4. Game Objects
const basket = {
    x: CANVAS_WIDTH / 2 - 60,
    y: CANVAS_HEIGHT - 90,
    width: 120,
    height: 70,
    speed: 18,
    dx: 0
};

const star = {
    x: Math.random() * (CANVAS_WIDTH - 45),
    y: -50,
    width: 45,
    height: 45,
    speed: 4
};

// 5. Sound Function
const playCatchSound = () => {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
        console.log("Audio play blocked by browser. Interact with the page first.");
    }
};

// 6. Controls
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') basket.dx = -basket.speed;
    if (e.key === 'ArrowRight') basket.dx = basket.speed;
});
document.addEventListener('keyup', (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') basket.dx = 0;
});

// 7. Background Drawing Function
function drawAnimatedBackground() {
    // Deep Space Base
    ctx.fillStyle = '#050510'; 
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Cyber-Grid
    ctx.strokeStyle = 'rgba(0, 255, 255, 0.1)';
    ctx.lineWidth = 1;
    
    for (let x = 0; x <= CANVAS_WIDTH; x += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_HEIGHT);
        ctx.stroke();
    }
    
    gridOffset = (gridOffset + 0.5) % gridSpacing; 
    for (let y = gridOffset; y <= CANVAS_HEIGHT; y += gridSpacing) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
        ctx.stroke();
    }

    // Twinkling Stars
    stars.forEach(s => {
        s.y += s.speed;
        if (s.y > CANVAS_HEIGHT) s.y = 0;

        s.opacity += s.fadeSpeed;
        if (s.opacity > 1 || s.opacity < 0.2) s.fadeSpeed *= -1;

        ctx.fillStyle = `rgba(255, 255, 255, ${Math.abs(s.opacity)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
    });
}

// 8. Game Logic Update
function update() {
    basket.x += basket.dx;
    if (basket.x < 0) basket.x = 0;
    if (basket.x + basket.width > CANVAS_WIDTH) basket.x = CANVAS_WIDTH - basket.width;

    star.y += star.speed;

    // Collision Check
    if (
        star.y + star.height > basket.y &&
        star.x + star.width > basket.x &&
        star.x < basket.x + basket.width
    ) {
        score++;
        scoreElement.innerText = score;
        playCatchSound();
        
        // Flash Effect
        basketColorGlow = '#f0f'; 
        setTimeout(() => basketColorGlow = '#0ff', 200);
        
        resetStar();
    }

    if (star.y > CANVAS_HEIGHT) resetStar();
}

function resetStar() {
    star.y = -50;
    star.x = Math.random() * (CANVAS_WIDTH - star.width);
    star.speed = 4 + (score * 0.2); // Speed increases as you play
}

// 9. Main Animation Loop
function draw() {
    drawAnimatedBackground();

    // Draw Falling Star
    ctx.save();
    ctx.shadowBlur = 15;
    ctx.shadowColor = 'yellow';
    ctx.drawImage(starImg, star.x, star.y, star.width, star.height);
    ctx.restore();

    // Draw Basket
    ctx.save();
    ctx.shadowBlur = 20;
    ctx.shadowColor = basketColorGlow;
    ctx.drawImage(basketImg, basket.x, basket.y, basket.width, basket.height);
    ctx.restore();

    update();
    requestAnimationFrame(draw);
}

// 10. Start Game
let imagesLoaded = 0;
const onImageLoad = () => {
    imagesLoaded++;
    if (imagesLoaded === 2) draw();
};
basketImg.onload = onImageLoad;
starImg.onload = onImageLoad;