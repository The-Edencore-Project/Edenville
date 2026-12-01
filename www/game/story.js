// ... (keep RAW_MARKDOWN and parseMarkdown the same)

const StoryEngine = {
    // ... (keep data, isOpen, currentParagraphIndex the same)

    open() {
        this.isOpen = true;
        this.currentParagraphIndex = 0;
        
        document.getElementById('story-title').textContent = this.data.speaker ? `${this.data.speaker} says...` : this.data.meta.title;
        
        const container = document.getElementById('story-content-container');
        container.innerHTML = '';
        container.classList.remove('scroll-mode');
        
        this.data.paragraphs.forEach((text) => {
            const p = document.createElement('p');
            p.className = 'story-paragraph';
            p.textContent = text;
            container.appendChild(p);
        });

        this.revealNext();
        document.getElementById('story-overlay').classList.add('active');
        // Add a class to the overlay to make it sit at the bottom
        document.getElementById('story-overlay').classList.add('bottom-panel');
    },

    close() {
        document.getElementById('story-overlay').classList.remove('active');
        document.getElementById('story-overlay').classList.remove('bottom-panel');
        setTimeout(() => { this.isOpen = false; }, 500);
    },

    // ... (keep revealNext the same)
};

// ... (keep event listeners the same)