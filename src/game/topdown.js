import { Component, Body, Input } from '../engine/index.js';
import { beepHoof } from '../audio.js';

export class TopDownPlayer extends Component {
  constructor(speed = 55) {
    super();
    this.speed = speed;
    this.dx = 0; this.dy = 1;
    this._hoofTime = 0;
  }

  start() { this.body = this.go.get(Body); }

  update(dt) {
    const b = this.body;
    const ax = Input.axisX(), ay = Input.axisY();
    const diag = ax && ay ? 0.707 : 1;
    b.vx = ax * this.speed * diag;
    b.vy = ay * this.speed * diag;
    if (ax || ay) { 
      this.dx = ax; this.dy = ay; 
      this._hoofTime -= dt;
      if (this._hoofTime <= 0) { beepHoof(); this._hoofTime = 0.35; }
    } else {
      this._hoofTime = 0;
    }
    if (Input.press('KeyE') || Input.press('Space')) this.go.scene.interact(this.go);
  }
}
