const canvas = document.getElementById('garden-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
    const container = document.getElementById('game-container');
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// GAME STATE
let gameState = {
    day: 1,
    season: 0,
    timeOfDay: 0.25, // 0=midnight → 1=next midnight
    flowers: [],
    selectedTool: null,
    playerVisits: [],
    lastVisitMood: 'neutral'
};

// SAVE / LOAD
function saveGame() {
    localStorage.setItem('rooftopGarden', JSON.stringify(gameState));
}

function loadGame() {
    const saved = localStorage.getItem('rooftopGarden');
    if (saved) {
        const parsed = JSON.parse(saved);
        gameState = { ...gameState, ...parsed };
    }
    gameState.playerVisits.push({ day: gameState.day, hour: Math.floor(gameState.timeOfDay * 24) });
    seedFlowers();
}

// INITIAL FLOWERS
function seedFlowers() {
    if (gameState.flowers.length > 0) return;
    
    const types = Object.keys(FLOWER_STORIES);
    const positions = [
        { x: 120, y: 340, type: 'sunflower' },
        { x: 260, y: 360, type: 'lavender' },
        { x: 380, y: 350, type: 'poppy' },
        { x: 180, y: 400, type: 'daffodil' },
        { x: 320, y: 410, type: 'rose' }
    ];
    
    positions.forEach(p => {
        gameState.flowers.push({
            id: Date.now() + Math.random(),
            x: p.x,
            y: p.y,
            type: p.type,
            waterLevel: FLOWER_STORIES[p.type].waterNeed,
            daysPlanted: 0,
            discovered: false
        });
    });
}

// DRAWING
function drawSky() {
    const season = SEASONS[gameState.season];
    const colours = SEASON_COLOURS[season];
    const t = gameState.timeOfDay;
    
    let top = colours.skyTop;
    let bottom = colours.skyBottom;
    
    // Sunrise glow
    if (t > 0.2 && t < 0.35) {
        bottom = '#ffb380';
    }
    // Sunset glow
    if (t > 0.7 && t < 0.85) {
        top = '#6b4b7a';
        bottom = '#ff9a60';
    }
    // Night
    if (t < 0.2 || t > 0.9) {
        top = '#1a1a30';
        bottom = '#2b2b50';
    }
    
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawRoof() {
    // Roof surface
    ctx.fillStyle = '#5a4a3f';
    ctx.fillRect(0, canvas.height - 160, canvas.width, 160);
    
    // Edge
    ctx.fillStyle = '#7a6a5f';
    ctx.fillRect(0, canvas.height - 165, canvas.width, 8);
    
    // Distant town silhouette
    ctx.fillStyle = 'rgba(40, 35, 50, 0.3)';
    for (let i = 0; i < 10; i++) {
        const h = 60 + Math.sin(i * 1.7) * 40;
        const w = 40 + Math.random() * 20;
        ctx.fillRect(i * 55, canvas.height - 160 - h, w, h);
    }
}

function drawFlower(f) {
    const flowerData = FLOWER_STORIES[f.type];
    const isInSeason = flowerData.season === SEASONS[gameState.season];
    const opacity = isInSeason ? 1 : 0.4;
    const size = 36 + Math.sin(f.daysPlanted * 0.3) * 4;
    
    ctx.globalAlpha = opacity;
    ctx.font = `${size}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(flowerData.emoji, f.x, f.y);
    
    // Water indicator
    if (f.waterLevel <= 1) {
        ctx.font = '16px Arial';
        ctx.fillText('💧', f.x + 25, f.y - 15);
    }
    
    ctx.globalAlpha = 1;
}

function drawTimeIcon() {
    const t = gameState.timeOfDay;
    let icon = '🌅';
    if (t < 0.25) icon = '🌙';
    else if (t < 0.4) icon = '🌅';
    else if (t < 0.7) icon = '☀️';
    else if (t < 0.9) icon = '🌇';
    document.getElementById('time-icon').textContent = icon;
}

function updateUI() {
    const seasonName = SEASONS[gameState.season].charAt(0).toUpperCase() + SEASONS[gameState.season].slice(1);
    document.getElementById('day-season').textContent = `Day ${gameState.day} · ${seasonName}`;
    drawTimeIcon();
}

// FLOWER INTERACTION
function getFlowerAt(x, y) {
    return gameState.flowers.find(f => Math.hypot(f.x - x, f.y - y) < 35);
}

function showStory(flower) {
    const data = FLOWER_STORIES[flower.type];
    document.getElementById('flower-name').textContent = data.name;
    document.getElementById('flower-story').textContent = data.story;
    document.getElementById('story-modal').classList.remove('hidden');
    flower.discovered = true;
    saveGame();
}

function showMessage(text) {
    const msg = document.getElementById('message');
    msg.textContent = text;
    msg.classList.remove('hidden');
    setTimeout(() => msg.classList.add('hidden'), 2500);
}

// GAME LOOP
let lastTime = 0;
const DAY_DURATION = 60000; // 60s per full day for demo — make slower in release

function gameLoop(timestamp) {
    const dt = timestamp - lastTime;
    lastTime = timestamp;
    
    // Advance time
    gameState.timeOfDay += dt / DAY_DURATION;
    if (gameState.timeOfDay >= 1) {
        gameState.timeOfDay = 0;
        gameState.day++;
        newDay();
    }
    
    // DRAW
    drawSky();
    drawRoof();
    gameState.flowers.forEach(drawFlower);
    updateUI();
    
    requestAnimationFrame(gameLoop);
}

function newDay() {
    gameState.flowers.forEach(f => {
        f.daysPlanted++;
        f.waterLevel -= 0.3;
        if (f.waterLevel < 0) f.waterLevel = 0;
    });
    
    // Season change every 7 days
    if (gameState.day % 7 === 0) {
        gameState.season = (gameState.season + 1) % 4;
        const msg = gameState.season === 0 ? "🌸 Spring arrives..." :
                    gameState.season === 1 ? "☀️ Summer blooms..." :
                    gameState.season === 2 ? "🍂 Autumn settles..." :
                    "❄️ Winter quiets the garden...";
        showMessage(msg);
    }
    
    saveGame();
}

// INPUT
canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const flower = getFlowerAt(x, y);
    
    if (flower) {
        if (gameState.selectedTool === 'water') {
            flower.waterLevel = Math.min(5, flower.waterLevel + 2);
            showMessage("Watered! 💧");
            gameState.selectedTool = null;
        } else {
            showStory(flower);
        }
    }
});

document.getElementById('water-btn').addEventListener('click', () => {
    gameState.selectedTool = gameState.selectedTool === 'water' ? null : 'water';
    showMessage(gameState.selectedTool ? "Tap a flower to water it" : "");
});

document.getElementById('seed-btn').addEventListener('click', () => {
    showMessage("Coming soon — plant your own memory flower! 🌱");
});

document.getElementById('wait-btn').addEventListener('click', () => {
    gameState.timeOfDay = (gameState.timeOfDay + 0.15) % 1;
    showMessage("Time passes... ☁️");
});

document.getElementById('close-story').add
