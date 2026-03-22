/**
 * MapViewer — reusable interactive map slideshow component with character icons.
 *
 * Usage:
 *   const viewer = new MapViewer({
 *     containerSelector: '#map-viewer',
 *     maps: [
 *       {
 *         src: 'assets/maps/journey-1/map.jpg',
 *         caption: '从安提阿出发',
 *         characters: [
 *           { id: 'paul', label: '保罗', description: '使徒保罗...', x: 45, y: 30 },
 *           { id: 'barnabas', label: '巴拿巴', description: '...', x: 50, y: 35 },
 *         ]
 *       },
 *     ]
 *   });
 *
 * Each map entry needs at minimum a `src` path.
 * `caption` and `characters` are optional.
 * Characters have: id (stable across steps), label (display text),
 * description (popover content), x/y (percentage position on map).
 */

class MapViewer {
  /**
   * @param {Object}   options
   * @param {string}   options.containerSelector - CSS selector for the viewer wrapper
   * @param {Array}    options.maps - Array of { src, caption?, characters? }
   */
  constructor({ containerSelector, maps }) {
    this.maps = maps;
    this.currentIndex = 0;
    this.isTransitioning = false;

    // Cache DOM elements
    this.container = document.querySelector(containerSelector);
    this.mapDisplay = this.container.querySelector('.map-display');
    this.imgEl = this.mapDisplay.querySelector('img');
    this.stepEl = this.container.querySelector('.step-indicator');
    this.progressEl = this.container.querySelector('.progress-bar');
    this.captionEl = this.container.querySelector('.map-caption');
    this.btnPrev = this.container.querySelector('.btn-prev');
    this.btnNext = this.container.querySelector('.btn-next');

    // Track active character icon elements by id
    this.characterEls = {};
    // Track currently open popover
    this.activePopover = null;

    // Bind events
    this.btnPrev.addEventListener('click', () => this.prev());
    this.btnNext.addEventListener('click', () => this.next());

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') this.prev();
      if (e.key === 'ArrowRight') this.next();
    });

    // Close popover when clicking outside
    document.addEventListener('click', (e) => {
      if (this.activePopover && !e.target.closest('.char-icon') && !e.target.closest('.char-popover')) {
        this.closePopover();
      }
    });

    // Initial render
    this.render();
    this.renderCharacters();
  }

  /** Navigate to the previous map */
  prev() {
    if (this.currentIndex > 0 && !this.isTransitioning) {
      this.currentIndex--;
      this.animateTransition();
    }
  }

  /** Navigate to the next map */
  next() {
    if (this.currentIndex < this.maps.length - 1 && !this.isTransitioning) {
      this.currentIndex++;
      this.animateTransition();
    }
  }

  /** Animate transition: move characters, then fade map, then update */
  animateTransition() {
    this.isTransitioning = true;
    this.closePopover();

    const nextMap = this.maps[this.currentIndex];
    const nextChars = nextMap.characters || [];

    // Build a lookup of next-step character positions
    const nextCharMap = {};
    nextChars.forEach(c => { nextCharMap[c.id] = c; });

    // Build a lookup of current character elements
    const currentIds = Object.keys(this.characterEls);

    // Phase 1: Animate existing characters to new positions / fade out departing ones
    currentIds.forEach(id => {
      const el = this.characterEls[id];
      if (nextCharMap[id]) {
        // Character exists in next step — animate position
        el.style.left = `${nextCharMap[id].x}%`;
        el.style.top = `${nextCharMap[id].y}%`;
      } else {
        // Character not in next step — fade out
        el.classList.add('char-fade-out');
      }
    });

    // Phase 2: After movement animation, swap the map image
    setTimeout(() => {
      this.imgEl.classList.add('fade-out');

      setTimeout(() => {
        this.render();
        this.renderCharacters();
        this.imgEl.classList.remove('fade-out');
        this.isTransitioning = false;
      }, 300);
    }, 400);
  }

  /** Render current map state to DOM (image, step indicator, progress, caption) */
  render() {
    const map = this.maps[this.currentIndex];
    const total = this.maps.length;

    // Update image
    this.imgEl.src = map.src;
    this.imgEl.alt = map.caption || `地图 ${this.currentIndex + 1}`;

    // Update step indicator
    this.stepEl.textContent = `${this.currentIndex + 1} / ${total}`;

    // Update progress bar
    const pct = total <= 1 ? 100 : (this.currentIndex / (total - 1)) * 100;
    this.progressEl.style.width = `${pct}%`;

    // Update caption
    this.captionEl.textContent = map.caption || '';

    // Update button states
    this.btnPrev.disabled = this.currentIndex === 0;
    this.btnNext.disabled = this.currentIndex === total - 1;
  }

  /** Render character icons for the current step */
  renderCharacters() {
    const map = this.maps[this.currentIndex];
    const characters = map.characters || [];

    // Remove old character elements
    Object.values(this.characterEls).forEach(el => el.remove());
    this.characterEls = {};

    // Close any open popover
    this.closePopover();

    // Create new character icons
    characters.forEach(char => {
      const icon = document.createElement('div');
      icon.className = 'char-icon';
      icon.textContent = char.label;
      icon.style.left = `${char.x}%`;
      icon.style.top = `${char.y}%`;
      icon.dataset.charId = char.id;

      // Fade in new characters
      icon.classList.add('char-fade-in');
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          icon.classList.remove('char-fade-in');
        });
      });

      // Click handler for popover
      icon.addEventListener('click', (e) => {
        e.stopPropagation();
        this.togglePopover(char, icon);
      });

      this.mapDisplay.appendChild(icon);
      this.characterEls[char.id] = icon;
    });
  }

  /** Toggle popover for a character icon */
  togglePopover(char, iconEl) {
    // If clicking the same icon that has an open popover, close it
    if (this.activePopover && this.activePopover.dataset.charId === char.id) {
      this.closePopover();
      return;
    }

    // Close any existing popover first
    this.closePopover();

    // Create popover element
    const popover = document.createElement('div');
    popover.className = 'char-popover';
    popover.dataset.charId = char.id;

    const title = document.createElement('div');
    title.className = 'char-popover-title';
    title.textContent = char.label;

    const body = document.createElement('div');
    body.className = 'char-popover-body';
    body.textContent = char.description || '';

    popover.appendChild(title);
    popover.appendChild(body);

    // Position popover relative to the icon
    const iconX = parseFloat(iconEl.style.left);
    const iconY = parseFloat(iconEl.style.top);

    // Place popover to the right of the icon by default,
    // or to the left if icon is near the right edge
    if (iconX > 70) {
      popover.style.right = `${100 - iconX + 3}%`;
      popover.classList.add('char-popover-left');
    } else {
      popover.style.left = `${iconX + 3}%`;
    }

    // Vertically align with the icon
    popover.style.top = `${iconY}%`;

    this.mapDisplay.appendChild(popover);
    this.activePopover = popover;

    // Trigger entrance animation
    requestAnimationFrame(() => {
      popover.classList.add('char-popover-visible');
    });
  }

  /** Close the currently open popover */
  closePopover() {
    if (this.activePopover) {
      this.activePopover.remove();
      this.activePopover = null;
    }
  }
}
