import { CONFIG } from './config.js';
import { World } from './world.js';
import { Citizen } from './citizen.js';
import { StoryEngine } from './story.js';

// Init World
World.init('edenville');

// Init Arthur
const Arthur = new Citizen('Arthur', 'idle', World.locations.home);
Arthur.addRoutineStep(7 * 60, 'walk', 'bakery');
Arthur.addRoutineStep(8 * 60, 'work', 'bakery');
Arthur.addRoutineStep(17 * 60, 'walk', 'home');
Arthur.addRoutineStep(18 * 60, 'idle', 'home');
Arthur.addRoutineStep(22 * 60, 'sleep', 'home');

// Game State
let gameTime = CONFIG.START_TIME;
let lastTimestamp = 0;

// Interaction Listeners
World.canvas.addEventListener('click', (e) => {
    if (StoryEngine.isOpen) return;
    
    const rect = World.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Check if clicked near Arthur
    const distToArthur = Math.hypot(x - (Arthur.x + 12), y - (Arthur.y - 25));
    if (distToArthur < 40 && Arthur.state === 'working') {
        StoryEngine.open();
        return;
    }
    
    // Debug: Tap the sun to fast forward time
    const sunX = World.canvas.width / 2;
    const sunY = World.canvas.height * 0.48;
    const distToSun = Math.hypot(x - sunX, y - sunY);
    if (distToSun < 60) {
        gameTime += CONFIG.DEBUG_TIME_SKIP;
        if (gameTime >= 24 * 60) gameTime -= 24 * 60;
        console.log(`Time skipped to ${Math.floor(gameTime / 60)}:${String(Math.floor(gameTime % 60)).padStart(2, '0')}`);
    }
});

// Main Loop
function animate(t) {
    const dt = (t - lastTimestamp) / 1000;
    lastTimestamp = t;
    
    if (!StoryEngine.isOpen) {
        gameTime += dt * 60 * CONFIG.TIME_SCALE; 
        if (gameTime >= 24 * 60) gameTime -= 24 * 60;
    }
    
    Arthur.update(gameTime, World.locations);
    
    World.ctx.clearRect(0, 0, World.canvas.width, World.canvas.height);
    World.drawSky(t); 
    World.drawBuildings(Arthur.state); 
    World.drawGround();
    Arthur.draw(World.ctx);
    World.drawFirefly(t, StoryEngine.isOpen, Arthur.state);
    
    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);