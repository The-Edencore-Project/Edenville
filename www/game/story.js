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

export function parseMarkdown(md) {
    const parts = md.split('---');
    const metaLines = parts[1].trim().split('\n');
    const rawContent = parts[2].trim();
    const meta = {};
    metaLines.forEach(line => {
        const [key, value] = line.split(':').map(s => s.trim());
        meta[key] = value;
    });
    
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

export const StoryEngine = {
    data: parseMarkdown(RAW_MARKDOWN),
    isOpen: false,
    currentParagraphIndex: 0,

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
    },

    close() {
        document.getElementById('story-overlay').classList.remove('active');
        setTimeout(() => { this.isOpen = false; }, 500);
    },

    revealNext() {
        const paragraphs = document.querySelectorAll('.story-paragraph');
        if (this.currentParagraphIndex < paragraphs.length) {
            paragraphs[this.currentParagraphIndex].classList.add('visible');
            this.currentParagraphIndex++;
            document.getElementById('tap-hint').textContent = this.currentParagraphIndex >= paragraphs.length ? "You have reached the end." : "Tap to continue reading";
        }
    }
};

// UI Event Listeners
document.getElementById('story-panel').addEventListener('click', (e) => {
    if (e.target.id === 'story-content-container' && e.target.classList.contains('scroll-mode')) return; 
    StoryEngine.revealNext();
});

document.getElementById('close-story').addEventListener('click', () => {
    StoryEngine.close();
});