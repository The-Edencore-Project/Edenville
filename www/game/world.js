const World = {
    canvas: null,
    ctx: null,
    locations: {
        bakery: { x: 0, y: 0 },
        home: { x: 0, y: 0 },
        station: { x: 0, y: 0 }
    },
    firefly: { x: 0, y: 0, phase: 0 },
    windows: [],
    stars: [],
    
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
        this.locations.station = { x: this.canvas.width * 0.50, y: this.canvas.height * 0.64 };
        
        this.firefly = { 
            x: this.locations.bakery.x + 12, 
            y: this.locations.bakery.y - 20, 
            phase: Math.random() * Math.PI * 2 
        };

        this.initWorld();
    },

    initWorld() {
        this.stars = [];
        for (let i = 0; i < 50; i++) {
            this.stars.push({ 
                x: Math.random() * this.canvas.width, 
                y: Math.random() * this.canvas.height * 0.45, 
                size: Math.random() * 1.5, 
                phase: Math.random() * Math.PI * 2 
            });
        }

        this.windows = [];
        // Left building windows
        for (let y = this.canvas.height * 0.35; y < this.canvas.height * 0.65; y += 30) {
            for (let x = 20; x < this.canvas.width * 0.3; x += 25) {
                if (Math.random() > 0.45) this.windows.push({x, y, w: 8, h: 12});
            }
        }
        // Right building windows
        for (let y = this.canvas.height * 0.40; y < this.canvas.height * 0.65; y += 30) {
            for (let x = this.canvas.width * 0.7; x < this.canvas.width - 20; x += 25) {
                if (Math.random() > 0.45) this.windows.push({x, y, w: 8, h: 12});
            }
        }
    },

    drawSky(t) {
        const ctx = this.ctx;
        const skyGrad = ctx.createLinearGradient(0, 0, 0, this.canvas.height * 0.65);
        skyGrad.addColorStop(0, COLORS.skyTop);
        skyGrad.addColorStop(0.5, COLORS.skyMid);
        skyGrad.addColorStop(1, COLORS.skyHorizon);
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height * 0.65);

        this.stars.forEach(star => {
            const twinkle = Math.sin(t * 0.002 + star.phase) * 0.5 + 0.5;
            ctx.fillStyle = `rgba(255, 255, 255, ${twinkle * 0.5})`;
            ctx.beginPath(); ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2); ctx.fill();
        });

        const sunX = this.canvas.width / 2;
        const sunY = this.canvas.height * 0.48;
        const pulse = Math.sin(t * 0.001) * 15;
        
        const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, this.canvas.width * 0.5 + pulse);
        sunGlow.addColorStop(0, 'rgba(255, 209, 102, 0.9)');
        sunGlow.addColorStop(0.4, 'rgba(232, 106, 51, 0.3)');
        sunGlow.addColorStop(1, 'rgba(232, 106, 51, 0)');
        ctx.fillStyle = sunGlow;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height * 0.65);

        ctx.beginPath(); 
        ctx.arc(sunX, sunY, this.canvas.width * 0.08, 0, Math.PI * 2); 
        ctx.fillStyle = COLORS.sun; 
        ctx.fill();
    },

    drawBridge() {
        const ctx = this.ctx;
        ctx.strokeStyle = COLORS.hillsBack;
        ctx.lineWidth = 4;
        const bx = this.canvas.width * 0.2;
        const bw = this.canvas.width * 0.6;
        const by = this.canvas.height * 0.58;
        
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(this.canvas.width / 2, by - 40, bx + bw, by); ctx.stroke();
        ctx.lineWidth = 2;
        for (let i = 0; i <= 10; i++) {
            const x = bx + (bw * (i / 10));
            const yOffset = Math.sin((i / 10) * Math.PI) * 40;
            ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x, by - yOffset); ctx.stroke();
        }
    },

    drawBuildings(arthurState) {
        const ctx = this.ctx;
        ctx.fillStyle = COLORS.buildingDark;
        
        // Left Buildings (Bakery)
        ctx.fillRect(0, this.canvas.height * 0.30, this.canvas.width * 0.20, this.canvas.height * 0.40);
        ctx.fillRect(this.canvas.width * 0.15, this.canvas.height * 0.42, this.canvas.width * 0.15, this.canvas.height * 0.28);
        
        // Right Buildings (Home)
        ctx.fillRect(this.canvas.width * 0.75, this.canvas.height * 0.38, this.canvas.width * 0.25, this.canvas.height * 0.32);
        ctx.fillRect(this.canvas.width * 0.85, this.canvas.height * 0.32, this.canvas.width * 0.15, this.canvas.height * 0.38);

        // Windows
        this.windows.forEach(w => {
            const flicker = Math.sin(performance.now() * 0.003 + w.x) * 0.1 + 0.9;
            ctx.fillStyle = `rgba(255, 179, 71, ${flicker})`;
            ctx.fillRect(w.x, w.y, w.w, w.h);
            ctx.shadowColor = COLORS.windowGlow; 
            ctx.shadowBlur = 12;
            ctx.fillRect(w.x, w.y, w.w, w.h); 
            ctx.shadowBlur = 0;
        });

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

    drawStation() {
        const ctx = this.ctx;
        // Train Platform in the background
        ctx.fillStyle = '#1a0f1e';
        ctx.fillRect(this.canvas.width * 0.40, this.canvas.height * 0.63, this.canvas.width * 0.20, 5);
        // Small lamp on the platform
        ctx.fillStyle = COLORS.lampGlow;
        ctx.beginPath();
        ctx.arc(this.canvas.width * 0.50, this.canvas.height * 0.60, 4, 0, Math.PI * 2);
        ctx.shadowColor = COLORS.lampGlow; ctx.shadowBlur = 15; ctx.fill(); ctx.shadowBlur = 0;
    },

    drawPolesAndWires() {
        const ctx = this.ctx;
        ctx.strokeStyle = COLORS.pole; ctx.lineWidth = 3;
        
        const p1x = this.canvas.width * 0.1, p1y = this.canvas.height * 0.65;
        ctx.beginPath(); ctx.moveTo(p1x, p1y); ctx.lineTo(p1x, p1y - 120); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p1x - 15, p1y - 110); ctx.lineTo(p1x + 15, p1y - 110); ctx.stroke();
        
        const p2x = this.canvas.width * 0.9, p2y = this.canvas.height * 0.65;
        ctx.beginPath(); ctx.moveTo(p2x, p2y); ctx.lineTo(p2x, p2y - 100); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p2x - 15, p2y - 90); ctx.lineTo(p2x + 15, p2y - 90); ctx.stroke();
        
        ctx.strokeStyle = 'rgba(17, 10, 20, 0.8)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(p1x, p1y - 110); ctx.quadraticCurveTo(this.canvas.width / 2, p1y - 80, p2x, p2y - 90); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p1x, p1y - 100); ctx.quadraticCurveTo(this.canvas.width / 2, p1y - 70, p2x, p2y - 80); ctx.stroke();
    },

    drawGround() {
        const ctx = this.ctx;
        ctx.fillStyle = COLORS.ground;
        ctx.fillRect(0, this.canvas.height * 0.65, this.canvas.width, this.canvas.height * 0.35);
        
        const horizonY = this.canvas.height * 0.65;
        const centerX = this.canvas.width / 2;
        
        // Train Tracks
        ctx.strokeStyle = COLORS.track; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(centerX - 10, horizonY); ctx.lineTo(centerX - 80, this.canvas.height); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(centerX + 10, horizonY); ctx.lineTo(centerX + 80, this.canvas.height); ctx.stroke();
        
        // Sleepers
        ctx.lineWidth = 4; ctx.strokeStyle = '#1a0f1e';
        for (let i = 0; i < 20; i++) {
            const t = i / 20;
            const y = horizonY + (this.canvas.height - horizonY) * t;
            const width = 8 + (t * 120);
            ctx.beginPath(); ctx.moveTo(centerX - width/2, y); ctx.lineTo(centerX + width/2, y); ctx.stroke();
        }
    },

    drawLamppost(x, yBase, scale, t) {
        const ctx = this.ctx;
        const height = 140 * scale; const yTop = yBase - height;
        
        ctx.strokeStyle = COLORS.lamppostDark; ctx.lineWidth = 4 * scale; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, yBase); ctx.lineTo(x, yTop); ctx.stroke();
        
        ctx.fillStyle = COLORS.lamppostDark;
        ctx.beginPath(); ctx.moveTo(x - 10 * scale, yTop); ctx.lineTo(x + 10 * scale, yTop); ctx.lineTo(x + 6 * scale, yTop - 12 * scale); ctx.lineTo(x - 6 * scale, yTop - 12 * scale); ctx.fill();
        
        const pulse = Math.sin(t * 0.003 + x) * 2;
        ctx.beginPath(); ctx.arc(x, yTop - 4 * scale, 5 * scale, 0, Math.PI * 2); 
        ctx.fillStyle = COLORS.lampGlow;
        ctx.shadowColor = COLORS.lampGlow; ctx.shadowBlur = 20 * scale + pulse; ctx.fill(); ctx.shadowBlur = 0;
        
        const groundY = yBase + 10;
        const coneGrad = ctx.createLinearGradient(x, yTop, x, groundY);
        coneGrad.addColorStop(0, 'rgba(255, 209, 102, 0.25)'); coneGrad.addColorStop(1, 'rgba(255, 209, 102, 0)');
        ctx.fillStyle = coneGrad;
        ctx.beginPath(); ctx.moveTo(x - 6 * scale, yTop); ctx.lineTo(x + 6 * scale, yTop); ctx.lineTo(x + 40 * scale, groundY); ctx.lineTo(x - 40 * scale, groundY); ctx.fill();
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