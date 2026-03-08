/**
 * MapViewer — reusable interactive map slideshow component.
 *
 * Usage:
 *   const viewer = new MapViewer({
 *     containerSelector: '#map-viewer',
 *     maps: [
 *       { src: 'assets/maps/journey-1/map.jpg', caption: '从安提阿出发' },
 *       { src: 'assets/maps/journey-1/map_clean.png', caption: '到达塞浦路斯' },
 *     ]
 *   });
 *
 * To add more maps, simply add entries to the `maps` array.
 * Each entry needs at minimum a `src` path. `caption` is optional.
 */

class MapViewer {
  /**
   * @param {Object}   options
   * @param {string}   options.containerSelector - CSS selector for the viewer wrapper
   * @param {Array}    options.maps - Array of { src: string, caption?: string }
   */
  constructor({ containerSelector, maps }) {
    this.maps = maps;
    this.currentIndex = 0;

    // Cache DOM elements
    this.container = document.querySelector(containerSelector);
    this.imgEl = this.container.querySelector('.map-display img');
    this.stepEl = this.container.querySelector('.step-indicator');
    this.progressEl = this.container.querySelector('.progress-bar');
    this.captionEl = this.container.querySelector('.map-caption');
    this.btnPrev = this.container.querySelector('.btn-prev');
    this.btnNext = this.container.querySelector('.btn-next');

    // Bind events
    this.btnPrev.addEventListener('click', () => this.prev());
    this.btnNext.addEventListener('click', () => this.next());

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') this.prev();
      if (e.key === 'ArrowRight') this.next();
    });

    // Initial render
    this.render();
  }

  /** Navigate to the previous map */
  prev() {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.animateTransition();
    }
  }

  /** Navigate to the next map */
  next() {
    if (this.currentIndex < this.maps.length - 1) {
      this.currentIndex++;
      this.animateTransition();
    }
  }

  /** Fade-out then update, then fade-in */
  animateTransition() {
    this.imgEl.classList.add('fade-out');
    setTimeout(() => {
      this.render();
      this.imgEl.classList.remove('fade-out');
    }, 300);
  }

  /** Render current state to DOM */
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
}
