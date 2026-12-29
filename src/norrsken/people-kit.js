import { pictures } from '../hero/clothes.js';
import { fabric } from '../hero/skin.js';
import { personOf } from '../together/people.js';

const training = { top: 'training', bottom: 'shorts', shoes: 'trainers' };

function release(mesh) {
  mesh.removeFromParent();
  mesh.geometry.dispose();
  mesh.material.map.dispose();
  mesh.material.normalMap.dispose();
  mesh.material.dispose();
}

/** Prepare off camera. Keep the rider's colours and the original meshes for the trip home. */
export function sportswear(house) {
  const hero = house.foot.bike.hero;
  let kit, pending, ended = false;

  async function prepare() {
    const cut = personOf(hero.look.person).cut ? '-m' : '';
    const cloth = await pictures(training, cut, false);
    let mesh;
    try {
      if (ended) return;
      mesh = await hero.make('play', training, cut);
      mesh.material = fabric(hero.fabric.stir, hero.fabric.dye).body;
      Object.assign(mesh.material, cloth);
      await house.G.firsts.ready(mesh, house.scene);
      if (!ended) kit = mesh;
    } finally {
      if (!mesh) { cloth.map.dispose(); cloth.normalMap.dispose(); }
      else if (!kit) release(mesh);
    }
  }

  function update(active) {
    if (active && !pending) pending = prepare().catch(error => console.warn('Inner Flow sportswear', error));
    if (kit && (active || hero.kit === kit)) hero.activity(active ? kit : null);
  }
  function leave() {
    ended = true;
    if (!kit) return;
    if (hero.kit === kit) hero.activity(null);
    release(kit);
    kit = null;
  }
  return { update, leave };
}
