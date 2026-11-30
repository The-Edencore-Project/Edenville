const canvas = document.getElementById('edenville');
const ctx = canvas.getContext('2d');

// --- RESPONSIVE RESOLUTION ---
function resizeCanvas() {
    const container = document.getElementById('game-container');
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
}
window.addEventListener('resize', resizeCanvas);

// --- PALETTE (Poster 5 North Star) ---
const COLORS = {
    skyTop: '#1e1128',       
    skyMid: '#6b2d5c',       
    skyHorizon: '#e86a33',   
    sun: '#ffd166',          
    hillsBack: '#140a1e',    
    buildingDark: '#1a0f24', 
    windowGlow: '#ffb347',   
    lamppostDark: '#110a14', 
    lampGlow: '#ffd166',     
    ground: '#2a1b2e',       
    track: '#3d2540'         
};

// --- GAME STATE ---
let time = 0; // For subtle animations
let stars = [];
let windows = [];

// Initialize stars and stable windows
function initWorld() {
    stars = [];
    for (let i = 0; i < 40; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height * 0.4,
            size: Math.random() * 1.5,
            phase: Math.random() * Math.PI * 2
        });
    }

    windows = [];
    // Generate stable windows for left buildings
    for (let y = canvas.height * 0.38; y < canvas.height * 0.65; y += 35) {
        for (let x = 20; x < canvas.width * 0.25; x += 30) {
            if (Math.random() > 0.4) windows.push({x, y, w: 12, h: 16});
        }
    }
    // Generate stable windows for right buildings
    for (let y = canvas.height * 0.42; y < canvas.height * 0.65; y += 35) {
        for (let x = canvas.width * 0.75; x < canvas.width - 20; x += 30) {
            if (Math.random() > 0.4) windows.push({x, y, w: 12, h: 16});
        }
    }
}
resizeCanvas();
initWorld();
window.addEventListener('resize', () => { resizeCanvas(); initWorld(); });

// --- DRAWING FUNCTIONS ---

function drawSky(t) {
    // 1. Sky Gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.6);
    skyGrad.addColorStop(0, COLORS.skyTop);
    skyGrad.addColorStop(0.5, COLORS.skyMid);
    skyGrad.addColorStop(1, COLORS.skyHorizon);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.6);

    // 2. Twinkling Stars (Top half only)
    stars.forEach(star => {
        const twinkle = Math.sin(t * 0.002 + star.phase) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.6})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
    });

    // 3. The Glowing Sun
    const sunX = canvas.width / 2;
    const sunY = canvas.height * 0.45;
    const pulse = Math.sin(t * 0.001) * 10; // Gentle breathing effect
    
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, canvas.width * 0.45 + pulse);
    sunGlow.addColorStop(0, 'rgba(255, 209, 102, 0.9)');
    sunGlow.addColorStop(0.3, 'rgba(232, 106, 51, 0.4)');
    sunGlow.addColorStop(1, 'rgba(232, 106, 51, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.6);

    ctx.beginPath();
    ctx.arc(sunX, sunY, canvas.width * 0.09, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.sun;
    ctx.fill();
}

function drawHills() {
    ctx.fillStyle = COLORS.hillsBack;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height * 0.55);
    ctx.bezierCurveTo(
        canvas.width * 0.3, canvas.height * 0.50, 
        canvas.width * 0.7, canvas.height * 0.58, 
        canvas.width, canvas.height * 0.54
    );
    ctx.lineTo(canvas.width, canvas.height * 0.65);
    ctx.lineTo(0, canvas.height * 0.65);
    ctx.fill();
}

function drawBuildings(t) {
    // Left Buildings
    ctx.fillStyle = COLORS.buildingDark;
    ctx.fillRect(0, canvas.height * 0.35, canvas.width * 0.25, canvas.height * 0.30);
    ctx.fillRect(canvas.width * 0.15, canvas.height * 0.45, canvas.width * 0.20, canvas.height * 0.20);

    // Right Buildings
    ctx.fillRect(canvas.width * 0.70, canvas.height * 0.40, canvas.width * 0.30, canvas.height * 0.25);

    // Draw Stable Windows
    windows.forEach(w => {
        // Subtle window flicker
        const flicker = Math.sin(t * 0.005 + w.x) * 0.1 + 0.9;
        
        ctx.fillStyle = `rgba(255, 179, 71, ${flicker})`;
        ctx.fillRect(w.x, w.y, w.w, w.h);
        
        // Window Glow
        ctx.shadowColor = COLORS.windowGlow;
        ctx.shadowBlur = 15;
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.shadowBlur = 0;
    });
}

function drawGround() {
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, canvas.height * 0.65, canvas.width, canvas.height * 0.35);

    const horizonY = canvas.height * 0.65;
    const centerX = canvas.width / 2;
    
    // Train Rails
    ctx.strokeStyle = COLORS.track;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(centerX - 15, horizonY);
    ctx.lineTo(centerX - 120, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(centerX + 15, horizonY);
    ctx.lineTo(centerX + 120, canvas.height);
    ctx.stroke();

    // Train Sleepers (Perspective)
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#1a0f1e';
    for (let i = 0; i < 15; i++) {
        const t = i / 15;
        const y = horizonY + (canvas.height - horizonY) * t;
        const width = 15 + (t * 180);
        ctx.beginPath();
        ctx.moveTo(centerX - width/2, y);
        ctx.lineTo(centerX + width/2, y);
        ctx.stroke();
    }
}

function drawLamppost(x, yBase, scale, t) {
    const height = 150 * scale;
    const yTop = yBase - height;

    // Post
    ctx.strokeStyle = COLORS.lamppostDark;
    ctx.lineWidth = 5 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, yBase);
    ctx.lineTo(x, yTop);
    ctx.stroke();

    // Lamp Head
    ctx.fillStyle = COLORS.lamppostDark;
    ctx.beginPath();
    ctx.moveTo(x - 12 * scale, yTop);
    ctx.lineTo(x + 12 * scale, yTop);
    ctx.lineTo(x + 8 * scale, yTop - 15 * scale);
    ctx.lineTo(x - 8 * scale, yTop - 15 * scale);
    ctx.fill();

    // Glowing Bulb (with gentle pulse)
    const pulse = Math.sin(t * 0.003 + x) * 2;
    ctx.beginPath();
    ctx.arc(x, yTop - 5 * scale, 6 * scale, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.lampGlow;
    ctx.shadowColor = COLORS.lampGlow;
    ctx.shadowBlur = 25 * scale + pulse;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Light Cone
    const groundY = yBase + 10;
    const coneGrad = ctx.createLinearGradient(x, yTop, x, groundY);
    coneGrad.addColorStop(0, 'rgba(255, 209, 102, 0.35)');
    coneGrad.addColorStop(1, 'rgba(255, 209, 102, 0)');
    
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(x - 8 * scale, yTop);
    ctx.lineTo(x + 8 * scale, yTop);
    ctx.lineTo(x + 50 * scale, groundY);
    ctx.lineTo(x - 50 * scale, groundY);
    ctx.fill();
}

// --- ANIMATION LOOP ---
function animate(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawSky(t);
    drawHills();
    drawBuildings(t);
    drawGround();
    
    // Draw Lampposts in foreground
    drawLamppost(canvas.width * 0.1, canvas.height * 0.72, 1.1, t);
    drawLamppost(canvas.width * 0.85, canvas.height * 0.70, 0.9, t);

    requestAnimationFrame(animate);
}

// Start the loop
requestAnimationFrame(animate);