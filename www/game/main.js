World.init('edenville');

const Arthur = new Citizen('Arthur', 'idle', World.locations.home);
Arthur.addRoutineStep(7 * 60, 'walk', 'bakery');
Arthur.addRoutineStep(8 * 60, 'work', 'bakery');
Arthur.addRoutineStep(17 * 60, 'walk', 'home');
Arthur.addRoutineStep(18 * 60, 'idle', 'home');
Arthur.addRoutineStep(22 * 60, 'sleep', 'home');

let gameTime = CONFIG.START_TIME;
let lastTimestamp = 0;

World.canvas.addEventListener('click', (e) => {
    if (StoryEngine.isOpen || SceneManager.isTransitioning) return;
    
    const rect = World.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (SceneManager.currentScene === 'street') {
        // Check if clicked near Arthur
        const distToArthur = Math.hypot(x - (Arthur.x + 12), y - (Arthur.y - 25));
        if (distToArthur < 40 && Arthur.state === 'working') {
            SceneManager.enterBakery();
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
    }
});

function animate(t) {
    const dt = (t - lastTimestamp) / 1000;
    lastTimestamp = t;
    
    if (!StoryEngine.isOpen) {
        gameTime += dt * 60 * CONFIG.TIME_SCALE; 
        if (gameTime >= 24 * 60) gameTime -= 24 * 60;
    }
    
    Arthur.update(gameTime, World.locations);
    
    const ctx = World.ctx;
    ctx.clearRect(0, 0, World.canvas.width, World.canvas.height);
    
    if (SceneManager.currentScene === 'street') {
        World.drawSky(t); 
        World.drawBridge();
        World.drawBuildings(Arthur.state); 
        World.drawStation();
        World.drawPolesAndWires();
        World.drawGround();
        Arthur.draw(ctx);
        World.drawFirefly(t, StoryEngine.isOpen, Arthur.state);
        World.drawLamppost(World.canvas.width * 0.08, World.canvas.height * 0.75, 1.1, t);
        World.drawLamppost(World.canvas.width * 0.92, World.canvas.height * 0.74, 0.9, t);
    } else if (SceneManager.currentScene === 'bakery') {
        Bakery.draw(ctx, World.canvas, Arthur.state, t);
    }
    
    SceneManager.drawTransition(ctx, World.canvas);
    
    requestAnimationFrame(animate);
}

requestAnimationFrame(animate);

// Update the close button to exit the scene
document.getElementById('close-story').addEventListener('click', () => {
    StoryEngine.close();
    if (SceneManager.currentScene === 'bakery') {
        SceneManager.exitBakery();
    }
});