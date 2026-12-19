// Conveyor system bridge: delegates reversal to the active level's world ConveyorBelts
(function () {
  window.conveyorSystem = {
    get belts() {
      const g = window.__aeolianGame;
      return g && g.level ? g.level.conveyors : [];
    },
    reverseAll() {
      const g = window.__aeolianGame;
      if (g && g.level && typeof g.level.reverseConveyors === 'function') {
        g.level.reverseConveyors();
      }
    },
    reverse(i) {
      const list = this.belts;
      if (list[i] && list[i].reversible) list[i].direction *= -1;
    }
  };
})();
