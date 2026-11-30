const canvas = document.getElementById('edenville');
const ctx = canvas.getContext('2d');

// --- THE STORY PARSER ---
const RAW_MARKDOWN = `---
id: rooftop-gardener
title: The Rooftop Gardener
location: bakery_roof
mood: melancholic
pace: slow
---

You don't need a big patch of earth to grow something beautiful. Just a few pots, some patience, and a place nobody else was using.

Old Mr. Fernandez grows wildflowers on the flat roof above the bakery. Nobody knows why until one rainy afternoon you climb up there and see — every plant marks someone in the town who's gone, or moved away, or fallen out of touch. 

The garden isn't about flowers. It's about remembering people gently.`;

function parseMarkdown(md) {
    const parts = md.split('---');
    const metaLines = parts[1].trim().split('\n');
    const content = parts[2].trim();
    const meta = {};
    metaLines.forEach(line => {
        const [key, value] = line.split(':').map(s => s.trim());
        meta[key] = value;
    });
    return { meta, content };
}
const storyData = parseMarkdown(RAW_MARKDOWN);

// --- RESPONSIVE RESOLUTION ---
function resizeCanvas() {
    const container = document.getElementById('game-container');
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- PALETTE ---
const COLORS = {
    skyTop: '#1e1128', skyMid: '#6b2d5c', skyHorizon: '#e86a33', 
    sun: '#ffd166', hillsBack: '#140a1e', buildingDark: '#1a0f24', 
    windowGlow: '#ffb347', lamppostDark: '#110a14', lampGlow: '#ffd166', 
    ground: '#2a1b2e', track: '#3d2540', pole: '#110a14'
};

let time = 0;
let stars = [];
let windows = [];

function initWorld() {
    stars = [];
    for (let i = 0; i < 50; i++) {
        stars.push({ 
            x: Math.random() * canvas.width, 
            y: Math.random() * canvas.height * 0.45, 
            size: Math.random() * 1.5, 
            phase: Math.random() * Math.PI * 2 
        });
    }
    
    windows = [];
    // Left buildings windows
    for (let y = canvas.height * 0.35; y < canvas.height * 0.65; y += 30) {
        for (let x = 20; x < canvas.width * 0.3; x += 25) {
            if (Math.random() > 0.45) windows.push({x, y, w: 8, h: 12});
        }
    }
    // Right buildings windows
    for (let y = canvas.height * 0.40; y < canvas.height * 0.65; y += 30) {
        for (let x = canvas.width * 0.7; x < canvas.width - 20; x += 25) {
            if (Math.random() > 0.45) windows.push({x, y, w: 8, h: 12});
        }
    }
}
initWorld();
window.addEventListener('resize', () => { resizeCanvas(); initWorld(); });

// --- DRAWING FUNCTIONS ---

function drawSky(t) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.65);
    skyGrad.addColorStop(0, COLORS.skyTop);
    skyGrad.addColorStop(0.5, COLORS.skyMid);
    skyGrad.addColorStop(1, COLORS.skyHorizon);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.65);

    stars.forEach(star => {
        const twinkle = Math.sin(t * 0.002 + star.phase) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.5})`;
        ctx.beginPath(); ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2); ctx.fill();
    });

    const sunX = canvas.width / 2;
    const sunY = canvas.height * 0.48;
    const pulse = Math.sin(t * 0.001) * 15;
    
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, canvas.width * 0.5 + pulse);
    sunGlow.addColorStop(0, 'rgba(255, 209, 102, 0.9)');
    sunGlow.addColorStop(0.4, 'rgba(232, 106, 51, 0.3)');
    sunGlow.addColorStop(1, 'rgba(232, 106, 51, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.65);

    ctx.beginPath(); 
    ctx.arc(sunX, sunY, canvas.width * 0.08, 0, Math.PI * 2); 
    ctx.fillStyle = COLORS.sun; 
    ctx.fill();
}

function drawBridge() {
    // Distant Bridge Silhouette
    ctx.strokeStyle = COLORS.hillsBack;
    ctx.lineWidth = 4;
    const bx = canvas.width * 0.2;
    const bw = canvas.width * 0.6;
    const by = canvas.height * 0.58;
    
    // Arch
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.quadraticCurveTo(canvas.width / 2, by - 40, bx + bw, by);
    ctx.stroke();
    
    // Vertical Trusses
    ctx.lineWidth = 2;
    for (let i = 0; i <= 10; i++) {
        const x = bx + (bw * (i / 10));
        const yOffset = Math.sin((i / 10) * Math.PI) * 40;
        ctx.beginPath();
        ctx.moveTo(x, by);
        ctx.lineTo(x, by - yOffset);
        ctx.stroke();
    }
}

function drawBuildings(t) {
    ctx.fillStyle = COLORS.buildingDark;
    
    // LEFT SIDE (Bakery & Shops)
    // Far left tall building
    ctx.fillRect(0, canvas.height * 0.30, canvas.width * 0.20, canvas.height * 0.40);
    // Rooftop detail
    ctx.fillRect(canvas.width * 0.05, canvas.height * 0.26, canvas.width * 0.03, canvas.height * 0.04); 
    // Mid left building
    ctx.fillRect(canvas.width * 0.15, canvas.height * 0.42, canvas.width * 0.15, canvas.height * 0.28);

    // RIGHT SIDE
    // Mid right building
    ctx.fillRect(canvas.width * 0.75, canvas.height * 0.38, canvas.width * 0.25, canvas.height * 0.32);
    // Far right tall building
    ctx.fillRect(canvas.width * 0.85, canvas.height * 0.32, canvas.width * 0.15, canvas.height * 0.38);
    // Chimney
    ctx.fillRect(canvas.width * 0.90, canvas.height * 0.28, canvas.width * 0.04, canvas.height * 0.04);

    // WINDOWS
    windows.forEach(w => {
        const flicker = Math.sin(t * 0.003 + w.x) * 0.1 + 0.9;
        ctx.fillStyle = `rgba(255, 179, 71, ${flicker})`;
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.shadowColor = COLORS.windowGlow; 
        ctx.shadowBlur = 12;
        ctx.fillRect(w.x, w.y, w.w, w.h); 
        ctx.shadowBlur = 0;
    });

    // INTERACTIVE DOOR (The Bakery - Left side)
    const doorGlow = Math.sin(t * 0.005) * 0.3 + 0.7;
    ctx.fillStyle = `rgba(255, 209, 102, ${doorGlow})`;
    ctx.fillRect(canvas.width * 0.18, canvas.height * 0.60, 24, 40);
    ctx.shadowColor = COLORS.windowGlow; 
    ctx.shadowBlur = 20;
    ctx.fillRect(canvas.width * 0.18, canvas.height * 0.60, 24, 40); 
    ctx.shadowBlur = 0;
}

function drawPolesAndWires() {
    // Draw Utility Poles and Sagging Wires
    ctx.strokeStyle = COLORS.pole;
    ctx.lineWidth = 3;
    
    // Left Pole
    const p1x = canvas.width * 0.1;
    const p1y = canvas.height * 0.65;
    ctx.beginPath(); ctx.moveTo(p1x, p1y); ctx.lineTo(p1x, p1y - 120); ctx.stroke();
    // Crossbar
    ctx.beginPath(); ctx.moveTo(p1x - 15, p1y - 110); ctx.lineTo(p1x + 15, p1y - 110); ctx.stroke();

    // Right Pole
    const p2x = canvas.width * 0.9;
    const p2y = canvas.height * 0.65;
    ctx.beginPath(); ctx.moveTo(p2x, p2y); ctx.lineTo(p2x, p2y - 100); ctx.stroke();
    // Crossbar
    ctx.beginPath(); ctx.moveTo(p2x - 15, p2y - 90); ctx.lineTo(p2x + 15, p2y - 90); ctx.stroke();

    // Sagging Wires (Catenary Curve approximation)
    ctx.strokeStyle = 'rgba(17, 10, 20, 0.8)';
    ctx.lineWidth = 1.5;
    
    // Wire 1 (Top)
    ctx.beginPath();
    ctx.moveTo(p1x, p1y - 110);
    ctx.quadraticCurveTo(canvas.width / 2, p1y - 80, p2x, p2y - 90);
    ctx.stroke();
    
    // Wire 2 (Bottom)
    ctx.beginPath();
    ctx.moveTo(p1x, p1y - 100);
    ctx.quadraticCurveTo(canvas.width / 2, p1y - 70, p2x, p2y - 80);
    ctx.stroke();
}

function drawGround() {
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, canvas.height * 0.65, canvas.width, canvas.height * 0.35);
    
    const horizonY = canvas.height * 0.65;
    const centerX = canvas.width / 2;
    
    // Delicate Tracks
    ctx.strokeStyle = COLORS.track; 
    ctx.lineWidth = 2;
    
    ctx.beginPath(); 
    ctx.moveTo(centerX - 10, horizonY); 
    ctx.lineTo(centerX - 80, canvas.height); 
    ctx.stroke();
    
    ctx.beginPath(); 
    ctx.moveTo(centerX + 10, horizonY); 
    ctx.lineTo(centerX + 80, canvas.height); 
    ctx.stroke();
    
    // Sleepers (Ties)
    ctx.lineWidth = 4; 
    ctx.strokeStyle = '#1a0f1e';
    for (let i = 0; i < 20; i++) {
        const t = i / 20;
        const y = horizonY + (canvas.height - horizonY) * t;
        const width = 8 + (t * 120);
        ctx.beginPath(); 
        ctx.moveTo(centerX - width/2, y); 
        ctx.lineTo(centerX + width/2, y); 
        ctx.stroke();
    }
    
    // Warm Ground Glow near tracks
    const roadGlow = ctx.createRadialGradient(centerX, canvas.height * 0.9, 50, centerX, canvas.height * 0.9, 300);
    roadGlow.addColorStop(0, 'rgba(255, 160, 80, 0.1)');
    roadGlow.addColorStop(1, 'rgba(255, 160, 80, 0)');
    ctx.fillStyle = roadGlow;
    ctx.fillRect(0, canvas.height * 0.65, canvas.width, canvas.height * 0.35);
}

function drawLamppost(x, yBase, scale, t) {
    const height = 140 * scale; 
    const yTop = yBase - height;
    
    ctx.strokeStyle = COLORS.lamppostDark; 
    ctx.lineWidth = 4 * scale; 
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, yBase); ctx.lineTo(x, yTop); ctx.stroke();
    
    ctx.fillStyle = COLORS.lamppostDark;
    ctx.beginPath(); 
    ctx.moveTo(x - 10 * scale, yTop); 
    ctx.lineTo(x + 10 * scale, yTop); 
    ctx.lineTo(x + 6 * scale, yTop - 12 * scale); 
    ctx.lineTo(x - 6 * scale, yTop - 12 * scale); 
    ctx.fill();
    
    const pulse = Math.sin(t * 0.003 + x) * 2;
    ctx.beginPath(); 
    ctx.arc(x, yTop - 4 * scale, 5 * scale, 0, Math.PI * 2); 
    ctx.fillStyle = COLORS.lampGlow;
    ctx.shadowColor = COLORS.lampGlow; 
    ctx.shadowBlur = 20 * scale + pulse; 
    ctx.fill(); 
    ctx.shadowBlur = 0;
    
    const groundY = yBase + 10;
    const coneGrad = ctx.createLinearGradient(x, yTop, x, groundY);
    coneGrad.addColorStop(0, 'rgba(255, 209, 102, 0.25)'); 
    coneGrad.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = coneGrad;
    ctx.beginPath(); 
    ctx.moveTo(x - 6 * scale, yTop); 
    ctx.lineTo(x + 6 * scale, yTop); 
    ctx.lineTo(x + 40 * scale, groundY); 
    ctx.lineTo(x - 40 * scale, groundY); 
    ctx.fill();
}

function animate(t) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    drawSky(t); 
    drawBridge();
    drawBuildings(t); 
    drawPolesAndWires();
    drawGround();
    
    drawLamppost(canvas.width * 0.08, canvas.height * 0.75, 1.1, t);
    drawLamppost(canvas.width * 0.92, canvas.height * 0.74, 0.9, t);

    requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

// --- INTERACTION LOGIC ---
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Check if they tapped the glowing bakery door
    const doorX = canvas.width * 0.18;
    const doorY = canvas.height * 0.60;
    
    if (x >= doorX && x <= doorX + 24 && y >= doorY && y <= doorY + 40) {
        openStory();
    }
});

function openStory() {
    document.getElementById('story-title').textContent = storyData.meta.title;
    document.getElementById('story-content').textContent = storyData.content;
    document.getElementById('story-overlay').classList.add('active');
}

document.getElementById('close-story').addEventListener('click', () => {
    document.getElementById('story-overlay').classList.remove('active');
});