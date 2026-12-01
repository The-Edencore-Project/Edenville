import { COLORS } from './config.js';

export const World = {
    canvas: null,
    ctx: null,
    locations: {
        bakery: { x: 0, y: 0 },
        home: { x: 0, y: 0 }
    },
    firefly: { x: 0, y: 0, phase: 0 },
    
    init(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        window.addEventListener('resize', () => this.resize());
        this.resize();
    },

    resize() {
        const container = document.getElementById('game-container');
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        
        this.locations.bakery = { x: this.canvas.width * 0.18, y: this.canvas.height * 0.65 };
        this.locations.home = { x: this.canvas.width * 0.85, y: this.canvas.height * 0.65 };
        
        this.firefly = { 
            x: this.locations.bakery.x + 12, 
            y: this.locations.bakery.y - 20, 
            phase: Math.random() * Math.PI * 2 
        };
    },

    drawSky(t) {
        const ctx = this.ctx;
        const skyGrad = ctx.createLinearGradient(0, 0, 0, this.canvas.height * 0.65);
        skyGrad.addColorStop(0, COLORS.skyTop);
        skyGrad.addColorStop(0.5, COLORS.skyMid);
        skyGrad.addColorStop(1, COLORS.skyHorizon);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height * 0.65);

        const sunX = this.canvas.width / 2;
        const sunY = this.canvas.height * 0.48;
        const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, this.canvas.width * 0.5);
        sunGlow.addColorStop(0, 'rgba(255, 209, 102, 0.9)');
        sunGlow.addColorStop(1, 'rgba(232, 106, 51, 0)');
        ctx.fillStyle = sunGlow;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height * 0.65);

        ctx.beginPath(); 
        ctx.arc(sunX, sunY, this.canvas.width * 0.08, 0, Math.PI * 2); 
        ctx.fillStyle = COLORS.sun; 
        ctx.fill();
    },

    drawBuildings(arthurState) {
        const ctx = this.ctx;
        ctx.fillStyle = COLORS.buildingDark;
        // Left Building (Bakery)
        ctx.fillRect(0, this.canvas.height * 0.30, this.canvas.width * 0.20, this.canvas.height * 0.40);
        ctx.fillRect(this.canvas.width * 0.15, this.canvas.height * 0.42, this.canvas.width * 0.15, this.canvas.height * 0.28);
        // Right Building (Home)
        ctx.fillRect(this.canvas.width * 0.75, this.canvas.height * 0.38, this.canvas.width * 0.25, this.canvas.height * 0.32);
        
        // BAKERY DOOR
        const doorGlow = arthurState === 'working' ? 0.9 : 0.3;
        ctx.fillStyle = `rgba(255, 209, 102, ${doorGlow})`;
        ctx.fillRect(this.locations.bakery.x, this.locations.bakery.y - 40, 24, 40);
        ctx.shadowColor = COLORS.windowGlow; 
        ctx.shadowBlur = arthurState === 'working' ? 25 : 10;
        ctx.fillRect(this.locations.bakery.x, this.locations.bakery.y - 40, 24, 40); 
        ctx.shadowBlur = 0;

        // HOME DOOR
        ctx.fillStyle = `rgba(255, 209, 102, 0.2)`;
        ctx.fillRect(this.locations.home.x, this.locations.home.y - 40, 24, 40);
    },

    drawGround() {
        const ctx = this.ctx;
        ctx.fillStyle = COLORS.ground;
        ctx.fillRect(0, this.canvas.height * 0.65, this.canvas.width, this.canvas.height * 0.35);
    },

    drawFirefly(t, isStoryOpen, arthurState) {
        if (isStoryOpen || arthurState !== 'working') return;
        const ctx = this.ctx;
        
        const driftX = Math.sin(t * 0.001 + this.firefly.phase) * 15;
        const driftY = Math.cos(t * 0.0015 + this.firefly.phase) * 10;
        const fx = this.firefly.x + driftX;
        const fy = this.firefly.y + driftY;
        
        const glow = ctx.createRadialGradient(fx, fy, 0, fx, fy, 12);
        glow.addColorStop(0, 'rgba(255, 250, 230, 0.8)');
        glow.addColorStop(1, 'rgba(255, 209, 102, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(fx, fy, 12, 0, Math.PI * 2); ctx.fill();
    }
};