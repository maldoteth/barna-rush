import { Group } from 'three';
import { hour } from '../transit/clock.js';
import { U } from '../data.js';
import { passage } from './passage.js';

const data = async file => {
  const response = await fetch(`./data/harbour/${file}.json`);
  if (!response.ok) throw Error(`harbour/${file}: HTTP ${response.status}`);
  return response.json();
};

export const harbourPlan = () => data('placements').then(plan => plan.placements);

export function harbour({ scene, streets, traffic, sound, life, bike }) {
  const marks = scene.userData.horizon.marks;
  const placements = scene.userData.berths;
  const voyage = passage(placements.find(q => q.berth === 'wtc-sud'));
  const distant = marks.spare['wtc-sud'];
  let pending, port;
  async function load() {
    const [{ createPort }, layout] = await Promise.all([import('./port.js'), data('layout')]);
    const root = new Group();
    root.name = 'Working harbour';
    const context = { scene: root, streets, traffic, sound, life, bike, layout, placements, voyage };
    const build = createPort(context);
    let start = performance.now();
    for (;;) {
      const step = build.next();
      if (step.done) {
        port = { ...step.value, root };
        scene.add(root);
        return;
      }
      if (performance.now() - start < 3) continue;
      await new Promise(requestAnimationFrame);
      start = performance.now();
    }
  }
  function update(camera, dt, audible) {
    const { x, z, y } = camera.position;
    const fairway = Math.hypot(x - Math.max(-2240, Math.min(850, 1570 - .41 * z)), Math.max(0, 1700 - z, z - 9200));
    const railYards = Math.hypot(x + 2220, Math.max(0, 4220 - z, z - 6300));
    const distance = Math.min(fairway, railYards);
    const reach = y > 200 && z > 1200 ? 3300 : 1650;
    if (!pending && distance < reach) pending = load().catch(e => console.error('Working harbour', e));
    const seconds = hour() * 3600;
    if (port && distance > reach + 200) {
      port.dispose();
      port.root.removeFromParent();
      port = pending = null;
      marks.leave('working-port', false);
    }
    if (!port) {
      const ship = voyage(seconds);
      distant.visible = !ship.away;
      if (distant.visible) {
        distant.position.set(ship.x, 0, ship.z);
        distant.rotation.y = (90 - ship.bearing) * Math.PI / 180;
        distant.updateMatrix();
      }
      return;
    }
    distant.visible = false;
    port.update({ x, z, camera, night: U.uNight.value, seconds, dt, speed: bike.v, audible });
    marks.leave('working-port');
  }
  return { update, get ready() { return pending; }, get live() { return port; } };
}
