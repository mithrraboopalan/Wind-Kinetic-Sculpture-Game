window.Aeolian = window.Aeolian || {};

Aeolian.Input = class InputManager {
  constructor(target = window, canvas = null) {
    this.down = new Set();
    this.justPressed = new Set();
    this.justReleased = new Set();
    this.tapTriggered = false;

    const preventKeys = new Set([
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "Space"
    ]);

    this._onKeyDown = (e) => {
      if (preventKeys.has(e.code) && window.gameState === "playing") {
        e.preventDefault();
      }
      if (!e.repeat && !this.down.has(e.code)) {
        this.justPressed.add(e.code);
      }
      this.down.add(e.code);
    };

    this._onKeyUp = (e) => {
      this.down.delete(e.code);
      this.justReleased.add(e.code);
    };

    this._onBlur = () => {
      this.down.clear();
      this.justPressed.clear();
      this.justReleased.clear();
      this.tapTriggered = false;
    };

    this._onPointerDown = (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      this.tapTriggered = true;
    };

    target.addEventListener("keydown", this._onKeyDown);
    target.addEventListener("keyup", this._onKeyUp);
    window.addEventListener("blur", this._onBlur);
    if (canvas) {
      canvas.addEventListener("pointerdown", this._onPointerDown);
    }
  }

  isDown(...codes) {
    return codes.some((c) => this.down.has(c));
  }

  wasPressed(...codes) {
    return codes.some((c) => this.justPressed.has(c));
  }

  get moveX() {
    const left = this.isDown("KeyA", "ArrowLeft") ? 1 : 0;
    const right = this.isDown("KeyD", "ArrowRight") ? 1 : 0;
    return right - left;
  }

  get jumpHeld() {
    return this.isDown("Space", "KeyW", "ArrowUp");
  }

  get jumpPressed() {
    return this.wasPressed("Space", "KeyW", "ArrowUp");
  }

  get flashPressed() {
    return this.wasPressed("Space") || this.tapTriggered;
  }

  get pulsePressed() {
    return this.wasPressed("KeyE", "ShiftLeft", "ShiftRight");
  }

  endFrame() {
    this.justPressed.clear();
    this.justReleased.clear();
    this.tapTriggered = false;
  }
};
