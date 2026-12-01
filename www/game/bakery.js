const Bakery = {
    draw(ctx, canvas, arthurState, t) {
        // 1. Warm Background (Wall)
        const wallGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        wallGrad.addColorStop(0, '#2a1a10');
        wallGrad.addColorStop(1, '#4a3020');
        ctx.fillStyle = wallGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 2. The Oven (Background Right)
        const ovenX = canvas.width * 0.75;
        const ovenY = canvas.height * 0.4;
        ctx.fillStyle = '#1a0f08';
        ctx.fillRect(ovenX, ovenY, canvas.width * 0.25, canvas.height * 0.3);
        
        // Oven Glow
        const ovenGlow = ctx.createRadialGradient(ovenX + 30, ovenY + 40, 10, ovenX + 30, ovenY + 40, 100);
        ovenGlow.addColorStop(0, 'rgba(255, 150, 50, 0.8)');
        ovenGlow.addColorStop(1, 'rgba(255, 150, 50, 0)');
        ctx.fillStyle = ovenGlow;
        ctx.fillRect(ovenX - 50, ovenY - 50, 200, 200);

        // 3. Shelves with Bread (Background Left)
        ctx.fillStyle = '#3a2010';
        ctx.fillRect(canvas.width * 0.05, canvas.height * 0.3, canvas.width * 0.3, 10); // Shelf 1
        ctx.fillRect(canvas.width * 0.05, canvas.height * 0.45, canvas.width * 0.3, 10); // Shelf 2
        
        // Draw Loaves (Simple golden ellipses)
        ctx.fillStyle = '#d4a373';
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.ellipse(canvas.width * (0.1 + i * 0.08), canvas.height * 0.29, 20, 10, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.ellipse(canvas.width * (0.08 + i * 0.06), canvas.height * 0.44, 15, 8, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // 4. Arthur (Center Background)
        if (arthurState !== 'sleeping') {
            const ax = canvas.width * 0.5;
            const ay = canvas.height * 0.55;
            
            // Body silhouette
            ctx.fillStyle = '#0a0208';
            ctx.beginPath();
            ctx.ellipse(ax, ay, 60, 100, 0, 0, Math.PI * 2);
            ctx.fill();
            
            // Head
            ctx.beginPath();
            ctx.arc(ax, ay - 100, 40, 0, Math.PI * 2);
            ctx.fill();
            
            // Chef Hat
            ctx.fillStyle = '#e0d0e0';
            ctx.beginPath();
            ctx.ellipse(ax, ay - 135, 45, 20, 0, 0, Math.PI * 2);
            ctx.fill();
        }

        // 5. The Counter (Foreground)
        const counterGrad = ctx.createLinearGradient(0, canvas.height * 0.7, 0, canvas.height);
        counterGrad.addColorStop(0, '#5a3a25');
        counterGrad.addColorStop(1, '#2a1a10');
        ctx.fillStyle = counterGrad;
        ctx.fillRect(0, canvas.height * 0.7, canvas.width, canvas.height * 0.3);

        // Counter Edge (Highlight)
        ctx.fillStyle = '#8a5a35';
        ctx.fillRect(0, canvas.height * 0.7, canvas.width, 5);
    }
};