import { CONFIG } from './config.js';

export class Citizen {
    constructor(name, startState, startLocation) {
        this.name = name;
        this.state = startState;
        this.x = startLocation.x;
        this.y = startLocation.y;
        this.targetX = startLocation.x;
        this.targetY = startLocation.y;
        this.speed = CONFIG.ARTHUR_SPEED;
        this.routine = [];
    }

    addRoutineStep(time, action, targetName) {
        this.routine.push({ time, action, targetName });
    }

    update(gameTime, locations) {
        // Determine state based on routine
        for (let i = this.routine.length - 1; i >= 0; i--) {
            const step = this.routine[i];
            if (gameTime >= step.time) {
                const target = locations[step.targetName] || { x: this.x, y: this.y };
                
                if (step.action === 'walk') {
                    this.state = 'walking';
                    this.targetX = target.x;
                    this.targetY = target.y;
                } else if (step.action === 'work') {
                    this.state = 'working';
                    this.x = target.x;
                    this.y = target.y;
                } else if (step.action === 'sleep') {
                    this.state = 'sleeping';
                    this.x = target.x;
                    this.y = target.y;
                } else if (step.action === 'wake') {
                    this.state = 'idle';
                }
                break;
            }
        }

        // Handle movement
        if (this.state === 'walking') {
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const distance = Math.hypot(dx, dy);
            
            // Since dt is in real seconds, and we use config speed, we need to normalize
            // But to keep it simple for now, we'll just move a tiny bit per frame
            if (distance > 1) {
                const move = Math.min(distance, this.speed * 0.016); // Approx 60fps
                this.x += (dx / distance) * move;
                this.y += (dy / distance) * move;
            } else {
                this.state = 'idle';
            }
        }
    }

    draw(ctx) {
        if (this.state === 'sleeping') return;
        
        ctx.fillStyle = '#0a0208'; // Very dark silhouette
        
        // Body
        ctx.beginPath();
        ctx.ellipse(this.x + 12, this.y - 25, 8, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Head
        ctx.beginPath();
        ctx.arc(this.x + 12, this.y - 45, 7, 0, Math.PI * 2);
        ctx.fill();
        
        // Chef hat if working
        if (this.state === 'working') {
            ctx.fillStyle = '#e0d0e0';
            ctx.beginPath();
            ctx.ellipse(this.x + 12, this.y - 52, 8, 5, 0, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}