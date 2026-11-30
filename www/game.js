const canvas = document.getElementById('edenville');
const ctx = canvas.getContext('2d');

// Mobile-friendly resolution
function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    draw();
}
window.addEventListener('resize', resize);

// --- PALETTE (Derived from Poster 5) ---
const COLORS = {
    skyTop: '#2a1b38',       
    skyMid: '#6b2d5c',       
    skyHorizon: '#e86a33',   
    sun: '#ffd166',          
    hillsBack: '#1e1428',    
    buildingDark: '#24162e', 
    buildingLit: '#3d2540',  
    windowGlow: '#ffb347',   
    lamppostDark: '#1a1a24', 
    lampGlow: '#ffd166',     
    ground: '#3a2b3d',       
    track: '#4a3b4d'         
};

function drawSky() {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.6);
    skyGrad.addColorStop(0, COLORS.skyTop);
    skyGrad.addColorStop(0.5, COLORS.skyMid);
    skyGrad.addColorStop(1, COLORS.skyHorizon);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.6);

    const sunX = canvas.width / 2;
    const sunY = canvas.height * 0.45;
    
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, canvas.width * 0.4);
    sunGlow.addColorStop(0, 'rgba(255, 209, 102, 0.8)');
    sunGlow.addColorStop(0.4, 'rgba(232, 106, 51, 0.3)');
    sunGlow.addColorStop(1, 'rgba(232, 106, 51, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.6);

    ctx.beginPath();
    ctx.arc(sunX, sunY, canvas.width * 0.1, 0, Math.PI * 2);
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

function drawBuilding(x, y, w, h) {
    ctx.fillStyle = COLORS.buildingDark;
    ctx.fillRect(x, y, w, h);

    const windowRows = Math.floor(h / 40);
    const windowCols = Math.floor(w / 30);
    const windowW = 15;
    const windowH = 20;
    
    for (let r = 0; r < windowRows; r++) {
        for (let c = 0; c < windowCols; c++) {
            if (Math.random() > 0.3) {
                const wx = x + 10 + (c * 30);
                const wy = y + 15 + (r * 40);
                ctx.fillStyle = COLORS.buildingLit;
                ctx.fillRect(wx, wy, windowW, windowH);
                ctx.fillStyle = COLORS.windowGlow;
                ctx.fillRect(wx + 2, wy + 2, windowW - 4, windowH - 4);
                ctx.shadowColor = COLORS.windowGlow;
                ctx.shadowBlur = 10;
                ctx.fillRect(wx + 2, wy + 2, windowW - 4, windowH - 4);
                ctx.shadowBlur = 0;
            }
        }
    }
}

function drawLamppost(x, yBase, scale = 1) {
    const height = 150 * scale;
    const yTop = yBase - height;

    ctx.strokeStyle = COLORS.lamppostDark;
    ctx.lineWidth = 6 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, yBase);
    ctx.lineTo(x, yTop);
    ctx.stroke();

    ctx.fillStyle = COLORS.lamppostDark;
    ctx.beginPath();
    ctx.moveTo(x - 15 * scale, yTop);
    ctx.lineTo(x + 15 * scale, yTop);
    ctx.lineTo(x + 10 * scale, yTop - 20 * scale);
    ctx.lineTo(x - 10 * scale, yTop - 20 * scale);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, yTop - 5 * scale, 8 * scale, 0, Math.PI * 2);
    ctx.fillStyle = COLORS.lampGlow;
    ctx.shadowColor = COLORS.lampGlow;
    ctx.shadowBlur = 30 * scale;
    ctx.fill();
    ctx.shadowBlur = 0;

    const groundY = yBase + 10;
    const coneGrad = ctx.createLinearGradient(x, yTop, x, groundY);
    coneGrad.addColorStop(0, 'rgba(255, 209, 102, 0.4)');
    coneGrad.addColorStop(1, 'rgba(255, 209, 102, 0)');
    
    ctx.fillStyle = coneGrad;
    ctx.beginPath();
    ctx.moveTo(x - 10 * scale, yTop);
    ctx.lineTo(x + 10 * scale, yTop);
    ctx.lineTo(x + 60 * scale, groundY);
    ctx.lineTo(x - 60 * scale, groundY);
    ctx.fill();
}

function drawGround() {
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, canvas.height * 0.65, canvas.width, canvas.height * 0.35);

    const horizonY = canvas.height * 0.65;
    const centerX = canvas.width / 2;
    
    ctx.strokeStyle = COLORS.track;
    ctx.lineWidth = 4;
    
    ctx.beginPath();
    ctx.moveTo(centerX - 20, horizonY);
    ctx.lineTo(centerX - 150, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(centerX + 20, horizonY);
    ctx.lineTo(centerX + 150, canvas.height);
    ctx.stroke();

    ctx.lineWidth = 6;
    ctx.strokeStyle = '#2a1b1e';
    for (let i = 0; i < 15; i++) {
        const t = i / 15;
        const y = horizonY + (canvas.height - horizonY) * t;
        const width = 20 + (t * 200);
        ctx.beginPath();
        ctx.moveTo(centerX - width/2, y);
        ctx.lineTo(centerX + width/2, y);
        ctx.stroke();
    }
    
    const lightPool = ctx.createRadialGradient(centerX, canvas.height * 0.85, 50, centerX, canvas.height * 0.85, 300);
    lightPool.addColorStop(0, 'rgba(255, 160, 80, 0.15)');
    lightPool.addColorStop(1, 'rgba(255, 160, 80, 0)');
    ctx.fillStyle = lightPool;
    ctx.fillRect(0, canvas.height * 0.65, canvas.width, canvas.height * 0.35);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawSky();
    drawHills();
    
    // Scale building sizes based on screen width
    drawBuilding(0, canvas.height * 0.35, canvas.width * 0.25, canvas.height * 0.35);
    drawBuilding(canvas.width * 0.15, canvas.height * 0.45, canvas.width * 0.20, canvas.height * 0.25);
    drawBuilding(canvas.width - canvas.width * 0.30, canvas.height * 0.40, canvas.width * 0.30, canvas.height * 0.30);
    
    drawGround();
    
    drawLamppost(canvas.width * 0.1, canvas.height * 0.75, 1.2);
    drawLamppost(canvas.width * 0.85, canvas.height * 0.72, 1.0);
}

// Initial draw
resize();