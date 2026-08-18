/**
 * Component — аналог MonoBehaviour.
 * Життєвий цикл: start() -> update(dt) щокадру -> draw(ctx)
 * Всередині доступні: this.go (GameObject), this.go.scene, this.go.scene.camera
 */
export class Component {
  constructor() { this.go = null; }
  start() {}
  update(dt) {}
  draw(ctx) {}
}
