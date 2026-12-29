import { Spring } from '../drive/spring.js';

const soft = (v, most) => most * Math.tanh(v / most), harder = (spring, speed) => { if (Math.abs(speed) > Math.abs(spring.speed)) spring.speed = speed; };

/** What a blow does to the rider's head: it is thrown, swings a little past its place and is steady again within half a second. Nothing in it is random, so the same blow looks the same each time. No three.js, no page. */
export class Blow {
  constructor() { this.down = new Spring(); this.ahead = new Spring(); this.tip = new Spring(); }
  /**
   * landing: how fast she comes down on the road, below nought if the road throws her up; stop: how much speed is lost against something ahead; both in metres a second. side: which way the head tips, from -1 (left) to 1.
   * Of two blows at the same time only the harder one is felt.
   */
  take(landing, stop = 0, side = 0) { harder(this.down, landing * .39); harder(this.ahead, stop * .18); harder(this.tip, stop * side * .054); }
  step(dt) { this.down.to(0, 15, dt, .5); this.ahead.to(0, 17, dt, .45); this.tip.to(0, 14, dt, .45); }
  /** Moves a camera whose rotation order is YXZ. yaw: the way the bike points, a compass bearing. */
  lay(camera, yaw) {
    const down = soft(this.down.at, .1), ahead = soft(this.ahead.at, .09), { position: p, rotation: r } = camera;
    p.y -= down; p.x += Math.sin(yaw) * ahead; p.z -= Math.cos(yaw) * ahead; r.x -= down * .3 + ahead * .45; r.z -= soft(this.tip.at, .035);
  }
}
