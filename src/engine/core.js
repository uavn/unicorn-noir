import { Input } from './input.js';
import { Component } from './component.js';
import { Camera } from './camera.js';
import { Physics } from './physics.js';

export { Component };

/** GameObject — позиція + список компонентів */
export class GameObject {
  constructor(x = 0, y = 0) {
    this.x = x; this.y = y;
    this.layer = 0;                // порядок малювання
    this.comps = [];
    this.scene = null;
  }

  /** add(new Body(...)) -> повертає сам компонент */
  add(c) {
    c.go = this;
    this.comps.push(c);
    if (this.scene) c.start();
    return c;
  }

  /** get(Body) — знайти компонент за класом */
  get(Type) { return this.comps.find((c) => c instanceof Type); }
}

/** Scene — контейнер об'єктів + камера + фізика */
export class Scene {
  constructor() {
    this.objects = [];
    this.camera = new Camera();
    this.physics = new Physics();
    this.bg = '#0b0d16';
  }

  add(go) {
    go.scene = this;
    this.objects.push(go);
    for (const c of go.comps) c.start();
    return go;
  }

  update(dt) {
    for (const go of this.objects) for (const c of go.comps) c.update(dt);
    this.physics.step(dt, this.objects);
    this.camera.update(dt);
  }

  draw(ctx, w, h) {
    ctx.fillStyle = this.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    this.camera.apply(ctx, w, h);
    for (const go of [...this.objects].sort((a, b) => a.layer - b.layer)) {
      ctx.save();
      ctx.translate(go.x, go.y);
      for (const c of go.comps) c.draw(ctx);
      ctx.restore();
    }
    ctx.restore();
  }
}

/** Engine — канвас, цикл з фіксованим кроком, ресайз */
export class Engine {
  constructor(scene, canvasId = 'c') {
    this.cv = document.getElementById(canvasId);
    this.ctx = this.cv.getContext('2d');
    this.scene = scene;
    this.step = 1 / 60;
    this.acc = 0;
    Input.init();
    onresize = () => this.resize();
    this.resize();
  }

  resize() {
    this.w = this.cv.width = innerWidth;
    this.h = this.cv.height = innerHeight;
    this.ctx.imageSmoothingEnabled = false;
  }

  run() {
    let prev = 0;
    const frame = (t) => {
      requestAnimationFrame(frame);
      const dt = Math.min(0.25, (t - prev) / 1000 || 0);
      prev = t;
      this.acc += dt;
      let guard = 5;
      while (this.acc >= this.step && guard--) {
        this.scene.update(this.step);
        Input.flush();
        this.acc -= this.step;
      }
      this.scene.draw(this.ctx, this.w, this.h);
    };
    requestAnimationFrame(frame);
  }
}
