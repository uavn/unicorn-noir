const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/** Камера: слідування за ціллю, зум, межі рівня */
export class Camera {
  constructor(zoom = 3) {
    this.x = 0; this.y = 0;
    this.zoom = zoom;
    this.target = null;
    this.speed = 8;
    this.limit = null;
    this.w = 0; this.h = 0;
  }

  follow(go, speed = 8) { this.target = go; this.speed = speed; return this; }

  update(dt) {
    const t = this.target;
    if (t) {
      const tx = t.x, ty = t.y;
      const r = Math.min(1, this.speed * dt);
      this.x += (tx - this.x) * r;
      this.y += (ty - this.y) * r;
    }
    if (this.limit && this.w) {
      const hw = this.w / 2 / this.zoom, hh = this.h / 2 / this.zoom;
      const L = this.limit;
      this.x = L.w > hw * 2 ? clamp(this.x, L.x + hw, L.x + L.w - hw) : L.x + L.w / 2;
      this.y = L.h > hh * 2 ? clamp(this.y, L.y + hh, L.y + L.h - hh) : L.y + L.h / 2;
    }
  }

  apply(ctx, w, h) {
    this.w = w; this.h = h;
    ctx.translate((w / 2) | 0, (h / 2) | 0);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-((this.x) | 0), -((this.y) | 0));
  }

}
