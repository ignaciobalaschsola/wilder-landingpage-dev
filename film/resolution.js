/* Draw the visible sheet at the display's pixel density, including mobile pinch zoom.
   The area and longest-edge budgets cover UHD and keep each temporary layer bounded. */
window.WilderPaper = {
  density(width, height, magnification = 1) {
    const scale = (window.devicePixelRatio || 1) * (window.visualViewport?.scale || 1);
    return Math.min(scale * magnification, Math.sqrt(4096 * 2400 / Math.max(1, width * height)),
      8192 / Math.max(1, width, height));
  },
  watchDensity(redraw) {
    window.visualViewport?.addEventListener('resize', redraw);
    function watchDisplay() {
      const match = matchMedia('(resolution: ' + devicePixelRatio + 'dppx)');
      match.addEventListener('change', () => { watchDisplay(); redraw(); }, { once: true });
    }
    watchDisplay();
  }
};
