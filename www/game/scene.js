const SceneManager = {
    currentScene: 'street',
    transitionAlpha: 0,
    isTransitioning: false,

    enterBakery() {
        if (this.isTransitioning || this.currentScene === 'bakery') return;
        this.isTransitioning = true;
        this.transitionAlpha = 0;

        // Fade to black
        const fadeOut = setInterval(() => {
            this.transitionAlpha += 0.05;
            if (this.transitionAlpha >= 1) {
                clearInterval(fadeOut);
                this.currentScene = 'bakery';
                // Fade back in
                const fadeIn = setInterval(() => {
                    this.transitionAlpha -= 0.05;
                    if (this.transitionAlpha <= 0) {
                        clearInterval(fadeIn);
                        this.isTransitioning = false;
                        // Open the story
                        StoryEngine.open();
                    }
                }, 30);
            }
        }, 30);
    },

    exitBakery() {
        if (this.isTransitioning || this.currentScene === 'street') return;
        this.isTransitioning = true;
        this.transitionAlpha = 0;

        // Fade to black
        const fadeOut = setInterval(() => {
            this.transitionAlpha += 0.05;
            if (this.transitionAlpha >= 1) {
                clearInterval(fadeOut);
                this.currentScene = 'street';
                // Fade back in
                const fadeIn = setInterval(() => {
                    this.transitionAlpha -= 0.05;
                    if (this.transitionAlpha <= 0) {
                        clearInterval(fadeIn);
                        this.isTransitioning = false;
                    }
                }, 30);
            }
        }, 30);
    },

    drawTransition(ctx, canvas) {
        if (this.transitionAlpha > 0) {
            ctx.fillStyle = `rgba(0, 0, 0, ${this.transitionAlpha})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
    }
};