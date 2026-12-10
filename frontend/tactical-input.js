import { TOUCH } from 'three';

/* Keep camera gestures separate from overlay interaction, using public controls APIs. */
export class TacticalInput {
  constructor(
    canvas,
    controls,
    { popup, onTap, onHover, now = () => performance.now() },
  ) {
    this.canvas = canvas;
    this.controls = controls;
    this.popup = popup;
    this.onTap = onTap;
    this.onHover = onHover;
    this.now = now;
    this.document = canvas.ownerDocument;
    this.window = this.document.defaultView;
    this.active = false;
    this.blocked = false;
    this.pointers = new Set();
    this.overlayPointers = new Set();
    this.tap = null;
    this.ready = null;
    this.popupUntil = 0;
    this.listeners = [];
    controls.touches.ONE = TOUCH.PAN;
    controls.touches.TWO = TOUCH.DOLLY_PAN;
    this.listen(
      this.document,
      'pointerdown',
      (event) => this.down(event),
      true,
    );
    this.listen(
      this.document,
      'pointermove',
      (event) => this.move(event),
      true,
    );
    this.listen(this.document, 'pointerup', (event) => this.up(event), true);
    this.listen(this.document, 'pointercancel', (event) => this.cancel(event));
    this.listen(canvas, 'lostpointercapture', (event) => {
      if (this.pointers.has(event.pointerId)) {
        this.reset();
      }
    });
    this.listen(
      canvas,
      'contextmenu',
      (event) => {
        event.preventDefault();
        this.reset();
      },
      true,
    );
    this.listen(canvas, 'click', (event) => this.click(event));
    this.listen(
      popup,
      'scroll',
      () => {
        this.popupUntil = this.now() + 200;
      },
      true,
    );
    this.listen(this.window, 'blur', () => this.reset());
    this.listen(this.window, 'resize', () => this.reset());
    this.listen(this.document, 'visibilitychange', () => this.reset());
    this.listen(this.document, 'fullscreenchange', () => this.reset());
    this.reset();
  }
  listen(target, type, handler, options = false) {
    target.addEventListener(type, handler, options);
    this.listeners.push(() =>
      target.removeEventListener(type, handler, options),
    );
  }
  get enabled() {
    return this.active && !this.blocked && !this.document.hidden;
  }
  get popupHeld() {
    return this.overlayPointers.size > 0 || this.now() < this.popupUntil;
  }
  setActive(value) {
    this.active = value;
    this.reset();
  }
  setBlocked(value) {
    if (this.blocked !== value) {
      this.blocked = value;
      this.reset();
    }
  }
  reset() {
    const ids = [...this.pointers.keys()];
    this.pointers.clear();
    this.overlayPointers.clear();
    this.tap = this.ready = null;
    this.popupUntil = 0;
    this.controls.disconnect();
    for (const id of ids) {
      try {
        if (this.canvas.hasPointerCapture(id)) {
          this.canvas.releasePointerCapture(id);
        }
      } catch (_) {
        /* The browser may already have ended this pointer. */
      }
    }
    this.controls.enabled = this.enabled;
    if (this.enabled) {
      this.controls.connect(this.canvas);
      this.controls.listenToKeyEvents(this.canvas);
    }
  }
  down(event) {
    if (event.target !== this.canvas) {
      // A missed camera pointer-up must not leak document-level movement into UI.
      this.reset();
      if (this.popup.contains(event.target)) {
        this.overlayPointers.add(event.pointerId);
      }
      return;
    }
    // A new primary gesture also recovers when the browser omitted every end signal.
    if (
      this.pointers.size &&
      (event.isPrimary || this.pointers.has(event.pointerId))
    ) {
      this.reset();
    }
    this.ready = null;
    if (!this.enabled) {
      return;
    }
    this.pointers.add(event.pointerId);
    if (
      this.pointers.size === 1 &&
      event.isPrimary !== false &&
      event.button === 0
    ) {
      this.tap = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        slop: event.pointerType === 'touch' ? 10 : 5,
      };
    } else {
      this.tap = null; // Pinch/secondary-button gestures never select a unit.
    }
  }
  move(event) {
    if (
      this.tap?.id === event.pointerId &&
      Math.hypot(event.clientX - this.tap.x, event.clientY - this.tap.y) >
        this.tap.slop
    ) {
      this.tap = null;
    }
    if (
      this.enabled &&
      event.target === this.canvas &&
      event.pointerType !== 'touch'
    ) {
      this.onHover?.(event);
    }
  }
  up(event) {
    if (this.overlayPointers.delete(event.pointerId)) {
      this.popupUntil = this.now() + 200;
    }
    if (!this.pointers.has(event.pointerId)) {
      return;
    }
    if (
      this.enabled &&
      this.pointers.size === 1 &&
      this.tap?.id === event.pointerId &&
      Math.hypot(event.clientX - this.tap.x, event.clientY - this.tap.y) <=
        this.tap.slop
    ) {
      this.ready = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        time: this.now(),
      };
    }
    this.pointers.delete(event.pointerId);
    this.tap = null;
  }
  cancel(event) {
    if (this.overlayPointers.delete(event.pointerId)) {
      this.popupUntil = this.now() + 200;
    }
    if (this.pointers.has(event.pointerId)) {
      this.reset();
    }
  }
  click(event) {
    const ready = this.ready;
    this.ready = null;
    if (
      !this.enabled ||
      event.target !== this.canvas ||
      !ready ||
      event.button !== 0 ||
      this.now() - ready.time > 800
    ) {
      return;
    }
    if (event.pointerId !== undefined && event.pointerId !== ready.id) {
      return;
    }
    if (Math.hypot(event.clientX - ready.x, event.clientY - ready.y) > 5) {
      return;
    }
    this.onTap(event);
  }
  dispose() {
    this.active = false;
    this.reset();
    for (const remove of this.listeners) {
      remove();
    }
    this.listeners = [];
  }
}
