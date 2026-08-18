import { Component } from './component.js';

/**
 * Body = Rigidbody + BoxCollider в одному (економія байтів).
 * kind: 'dyn'   — рухається зі швидкістю vx/vy і впирається у 'solid'
 *       'solid' — нерухома перепона
 */
export class Body extends Component {
  constructor(w, h, o = {}) {
    super();
    this.w = w; this.h = h;
    this.ox = o.ox || 0; this.oy = o.oy || 0;
    this.vx = 0; this.vy = 0;
    this.kind = o.kind || 'dyn';
  }
  get l() { return this.go.x + this.ox; }
  get t() { return this.go.y + this.oy; }
  overlaps(b) {
    return this.l < b.l + b.w && b.l < this.l + this.w &&
           this.t < b.t + b.h && b.t < this.t + this.h;
  }
}

/** Physics — рух по осях окремо (спершу X, потім Y) і виштовхування з перепон */
export class Physics {
  step(dt, objects) {
    const dyn = [], solid = [];
    for (const go of objects)
      for (const c of go.comps)
        if (c instanceof Body) (c.kind === 'dyn' ? dyn : solid).push(c);

    for (const b of dyn) {
      const dx = b.vx * dt;
      if (dx) { b.go.x += dx; this._solve(b, dx, 0, solid); }
      const dy = b.vy * dt;
      if (dy) { b.go.y += dy; this._solve(b, 0, dy, solid); }
    }
  }

  _solve(b, dx, dy, solids) {
    for (const o of solids) {
      if (!b.overlaps(o)) continue;
      if (dx > 0) b.go.x = o.l - b.w - b.ox;
      else if (dx < 0) b.go.x = o.l + o.w - b.ox;
      else if (dy > 0) b.go.y = o.t - b.h - b.oy;
      else b.go.y = o.t + o.h - b.oy;
    }
  }
}
