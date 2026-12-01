const canvas = document.getElementById('edenville');
const ctx = canvas.getContext('2d');

// --- TIME SYSTEM ---
let gameTime = 8 * 60; // Starts at 08:00 AM in minutes
const TIME_SCALE = 1; // 1 real second = 1 game minute (for testing)
let lastTimestamp = 0;

// --- CITIZEN ARTHUR ---
const Arthur = {
    name: "Arthur",
    state: "walking", // walking, working, sleeping
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    speed: 20, // pixels per game minute
    isAtBakery: false,
    routine: [
        { time: 7 * 60, action: "wake", targetX: "bakery", targetY: "bakery" },
        { time: 7.5 * 60, action: "walk_to_bakery", targetX: "bakery", targetY: "bakery" },
        { time: 8 * 60, action: "work", targetX: "bakery", targetY: "bakery" },
        { time: 17 * 60, action: "walk_home", targetX: "home", targetY: "home" },
        { time: 22 * 60, action: "sleep", targetX: "home", targetY: "home" }
    ]
};

// --- WORLD STATE ---
let isStoryOpen = false;
let currentParagraphIndex = 0;
let firefly = { x: 0, y: 0, phase: 0 };

// Coordinates for key locations
const LOCATIONS = {
    bakery: { x: 0, y: 0 }, // Will be set on resize
    home: { x: 0, y: 0 }
};

// --- STORY PARSER ---
const RAW_MARKDOWN = `---
id: rooftop-gardener
title: The Rooftop Gardener
location: bakery_roof
mood: melancholic
pace: slow
---

[speaker: Arthur]
"You're up early. The bread won't be ready for another hour, but the roof is open if you want to watch the sunrise."

You don't need a big patch of earth to grow something beautiful. Just a few pots, some patience, and a place nobody else was using.

Old Mr. Fernandez grows wildflowers on the flat roof above the bakery. Nobody knows why until one rainy afternoon you climb up there and see — every plant marks someone in the town who's gone, or moved away, or fallen out of touch. 

The garden isn't about flowers. It's about remembering people gently.`;

function parseMarkdown(md) {
    const parts = md.split('---');
    const metaLines = parts[1].trim().split('\n');
    const rawContent = parts[2].trim();
    const meta = {};
    metaLines.forEach(line => {
        const [key, value] = line.split(':').map(s => s.trim());
        meta[key] = value;
    });
    // Check if there's a speaker tag
    let speaker = null;
    let content = rawContent;
    const speakerMatch = rawContent.match(/^\[speaker:\s*(.+?)\]\n([\s\S]*)/);
    if (speakerMatch) {
        speaker = speakerMatch[1];
        content = speakerMatch[2];
    }
    const paragraphs = content.split('\n\n').filter(p => p.trim() !== '');
    return { meta, paragraphs, speaker };
}
const storyData = parseMarkdown(RAW_MARKDOWN);

// --- RESOLUTION & INIT ---
function resizeCanvas() {
    const container = document.getElementById('game-container');
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
    
    // Set location coordinates based on screen size
    LOCATIONS.bakery = { x: canvas.width * 0.18, y: canvas.height * 0.65 };
    LOCATIONS.home = { x: canvas.width * 0.85, y: canvas.height * 0.65 };
    
    if (Arthur.x === 0) {
        // Initial placement: Arthur is at home if it's early
        Arthur.x = LOCATIONS.home.x;
        Arthur.y = LOCATIONS.home.y;
    }
    
    firefly = { x: LOCATIONS.bakery.x + 12, y: LOCATIONS.bakery.y - 20, phase: Math.random() * Math.PI * 2 };
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// --- PALETTE ---
const COLORS = {
    skyTop: '#1e1128', skyMid: '#6b2d5c', skyHorizon: '#e86a33', 
    sun: '#ffd166', hillsBack: '#140a1e', buildingDark: '#1a0f24', 
    windowGlow: '#ffb347', lamppostDark: '#110a14', lampGlow: '#ffd166', 
    ground: '#2a1b2e', track: '#3d2540', pole: '#110a14',
    firefly: '#fffae6', towerGlow: 'rgba(255, 209, 102, 0.2)'
};

// --- WORLD DRAWING ---

function drawSky(t) {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height * 0.65);
    skyGrad.addColorStop(0, COLORS.skyTop);
    skyGrad.addColorStop(0.5, COLORS.skyMid);
    skyGrad.addColorStop(1, COLORS.skyHorizon);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.65);

    const sunX = canvas.width / 2;
    const sunY = canvas.height * 0.48;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, canvas.width * 0.5);
    sunGlow.addColorStop(0, 'rgba(255, 209, 102, 0.9)');
    sunGlow.addColorStop(1, 'rgba(232, 106, 51, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, canvas.width, canvas.height * 0.65);

    ctx.beginPath(); ctx.arc(sunX, sunY, canvas.width * 0.08, 0, Math.PI * 2); ctx.fillStyle = COLORS.sun; ctx.fill();
}

function drawBuildings(t) {
    ctx.fillStyle = COLORS.buildingDark;
    // Left Building (Bakery)
    ctx.fillRect(0, canvas.height * 0.30, canvas.width * 0.20, canvas.height * 0.40);
    ctx.fillRect(canvas.width * 0.15, canvas.height * 0.42, canvas.width * 0.15, canvas.height * 0.28);
    // Right Building (Home)
    ctx.fillRect(canvas.width * 0.75, canvas.height * 0.38, canvas.width * 0.25, canvas.height * 0.32);
    
    // BAKERY DOOR (Interactive)
    const doorGlow = Arthur.state === 'working' ? 0.9 : 0.3;
    ctx.fillStyle = `rgba(255, 209, 102, ${doorGlow})`;
    ctx.fillRect(LOCATIONS.bakery.x, LOCATIONS.bakery.y - 40, 24, 40);
    ctx.shadowColor = COLORS.windowGlow; 
    ctx.shadowBlur = Arthur.state === 'working' ? 25 : 10;
    ctx.fillRect(LOCATIONS.bakery.x, LOCATIONS.bakery.y - 40, 24, 40); 
    ctx.shadowBlur = 0;

    // HOME DOOR
    ctx.fillStyle = `rgba(255, 209, 102, 0.2)`;
    ctx.fillRect(LOCATIONS.home.x, LOCATIONS.home.y - 40, 24, 40);
}

function drawArthur() {
    if (Arthur.state === 'sleeping') return; // He's inside
    
    // Draw a simple silhouette
    ctx.fillStyle = '#0a0208'; // Very dark
    
    // Body
    ctx.beginPath();
    ctx.ellipse(Arthur.x + 12, Arthur.y - 25, 8, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Head
    ctx.beginPath();
    ctx.arc(Arthur.x + 12, Arthur.y - 45, 7, 0, Math.PI * 2);
    ctx.fill();
    
    // If he is working, add a chef hat
    if (Arthur.state === 'working') {
        ctx.fillStyle = '#e0d0e0';
        ctx.beginPath();
        ctx.ellipse(Arthur.x + 12, Arthur.y - 52, 8, 5, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawGround() {
    ctx.fillStyle = COLORS.ground;
    ctx.fillRect(0, canvas.height * 0.65, canvas.width, canvas.height * 0.35);
}

function drawFirefly(t) {
    if (isStoryOpen || Arthur.state !== 'working') return;
    
    const driftX = Math.sin(t * 0.001 + firefly.phase) * 15;
    const driftY = Math.cos(t * 0.0015 + firefly.phase) * 10;
    const fx = firefly.x + driftX;
    const fy = firefly.y + driftY;
    
    const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, 12);
    glow.addColorStop(0, 'rgba(255, 250, 230, 0.8)');
    glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(fx, fy, 12, 0, Math.PI * 2); ctx.fill();
}

// --- MAIN LOOP & CITIZEN AI ---

function updateCitizen(dt) {
    // Check Arthur's routine based on gameTime
    for (let i = Arthur.routine.length - 1; i >= 0; i--) {
        const step = Arthur.routine[i];
        if (gameTime >= step.time) {
            if (step.action === 'walk_to_bakery' && Arthur.state !== 'working') {
                Arthur.state = 'walking';
                Arthur.targetX = LOCATIONS.bakery.x;
                Arthur.targetY = LOCATIONS.bakery.y;
            } else if (step.action === 'work' && gameTime >= 8 * 60) {
                Arthur.state = 'working';
                Arthur.x = LOCATIONS.bakery.x;
                Arthur.y = LOCATIONS.bakery.y;
            } else if (step.action === 'walk_home') {
                Arthur.state = 'walking';
                Arthur.targetX = LOCATIONS.home.x;
                Arthur.targetY = LOCATIONS.home.y;
            } else if (step.action === 'sleep') {
                Arthur.state = 'sleeping';
                Arthur.x = LOCATIONS.home.x;
                Arthur.y = LOCATIONS.home.y;
            }
            break;
        }
    }

    // Move Arthur if walking
    if (Arthur.state === 'walking') {
        const dx = Arthur.targetX - Arthur.x;
        const dy = Arthur.targetY - Arthur.y;
        const distance = Math.hypot(dx, dy);
        
        if (distance > 1) {
            const move = Math.min(distance, Arthur.speed * dt);
            Arthur.x += (dx / distance) * move;
            Arthur.y += (dy / distance) * move;
        }
    }
}

function animate(t) {
    const dt = (t - lastTimestamp) / 1000; // Real seconds
    lastTimestamp = t;
    
    // Advance game time
    if (!isStoryOpen) {
        gameTime += dt * 60 * TIME_SCALE; // 1 real sec = 1 game min
        if (gameTime >= 24 * 60) gameTime -= 24 * 60;
    }
    
    updateCitizen(dt);
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawSky(t); 
    drawBuildings(t); 
    drawGround();
    drawArthur();
    drawFirefly(t);
    
    requestAnimationFrame(animate);
}

// --- INTERACTION ---
canvas.addEventListener('click', (e) => {
    if (isStoryOpen) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Check if clicked near Arthur
    const distToArthur = Math.hypot(x - (Arthur.x + 12), y - (Arthur.y - 25));
    if (distToArthur < 40 && Arthur.state === 'working') {
        openStory();
    }
});

function openStory() {
    isStoryOpen = true;
    currentParagraphIndex = 0;
    document.getElementById('story-title').textContent = storyData.speaker ? `${storyData.speaker} says...` : storyData.meta.title;
    
    const container = document.getElementById('story-content-container');
    container.innerHTML = '';
    container.classList.remove('scroll-mode');
    
    storyData.paragraphs.forEach((text) => {
        const p = document.createElement('p');
        p.className = 'story-paragraph';
        p.textContent = text;
        container.appendChild(p);
    });

    revealNextParagraph();
    document.getElementById('story-overlay').classList.add('active');
}

function revealNextParagraph() {
    const paragraphs = document.querySelectorAll('.story-paragraph');
    if (currentParagraphIndex < paragraphs.length) {
        paragraphs[currentParagraphIndex].classList.add('visible');
        currentParagraphIndex++;
        document.getElementById('tap-hint').textContent = currentParagraphIndex >= paragraphs.length ? "You have reached the end." : "Tap to continue reading";
    }
}

document.getElementById('story-panel').addEventListener('click', (e) => {
    if (e.target.id === 'story-content-container' && e.target.classList.contains('scroll-mode')) return; 
    revealNextParagraph();
});

document.getElementById('close-story').addEventListener('click', () => {
    document.getElementById('story-overlay').classList.remove('active');
    setTimeout(() => { isStoryOpen = false; }, 500);
});

requestAnimationFrame(animate);