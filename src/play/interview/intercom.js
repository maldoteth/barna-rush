import { panel } from './bell-panel.js';

/** One bank of bells, ordered along the wall. The film and the street use the same brass and moving keys. */
export async function intercom(doors, streets) {
  const mid = doors[Math.floor(doors.length / 2)];
  const labels = await Promise.all(doors.map(async d => {
    const logo = new Image();
    if (d.c.logo) {
      logo.src = `./data/logos/${d.c.logo}`;
      await logo.decode().catch(() => {});
    }
    return { id: d.id, draw(g, w, h) {
      const cx = w / 2, cy = h / 2;
      g.textBaseline = 'middle';
      g.fillStyle = '#171d1d';
      if (logo.naturalWidth) {
        const k = .32 * h / Math.max(logo.width, logo.height);
        g.drawImage(logo, cx - .32 * h - logo.width * k / 2, .30 * h - logo.height * k / 2, logo.width * k, logo.height * k);
      }
      g.textAlign = 'center';
      g.font = `700 ${h * .24}px Cabin, sans-serif`;
      g.fillText(`P${d.level}`, cx + .12 * h, cy - .19 * h);
      g.font = `700 ${h * .35}px 'Archivo Narrow', sans-serif`;
      g.fillText(d.name, cx, cy + .19 * h, .79 * w);
    } };
  }));
  const bank = await panel(labels, mid.id, { columns: labels.length, words: 'NORRSKEN HOUSE' });
  const g = bank.group;
  g.scale.set(7.7, 6.55, 3);
  g.rotation.y = Math.atan2(mid.nx, mid.nz);
  g.position.set(mid.wx + mid.nz * .62, streets.height(mid.x, mid.z) + 1.22, mid.wz - mid.nx * .62);
  g.updateMatrixWorld(true);
  const timers = new Map();
  return {
    group: g,
    press(id) {
      clearTimeout(timers.get(id));
      bank.press(1, id);
      bank.light('ring', id);
      timers.set(id, setTimeout(() => { bank.press(0, id); bank.light('on', id); timers.delete(id); }, 800));
    },
    dispose() {
      for (const timer of timers.values()) clearTimeout(timer);
      bank.dispose();
    },
  };
}
