import * as T from 'three';
import { LibraryPerson } from '../people/library.js';
import { actor } from '../people/head/motion.js';

// The city and the counter share the same library of adult residents.
const team = {
  tall:'m09', fil:'f04', gema:'f08', soles:'m16', ring:'sf1', drap:'bm5',
  lens:'f15', ferro:'sm2', gel:'m01', club:'nuria', hotel:'bm3',
};

export async function welcome(shop) {
  const root = new T.Group(), id = team[shop.id], desk = shop.room.desk;
  const person = new LibraryPerson(id, root);
  try {
    await person.load();
    if (shop.closed) { person.dispose(); return; }
    root.rotation.y = Math.PI;
    root.position.set(desk-.21,0,-4.014);
    root.traverse(o => { if (o.isMesh) o.frustumCulled = false; });
    const { drive, h } = person;
    const seed = Object.keys(team).indexOf(shop.id) + 1;
    const customer = { at:drive.toOwn([shop.x,1.56,shop.z]), face:true };
    const host = actor({ ...drive.score, seed, places:{you:customer},
      mood:[[0,'listening'],[1.4,'smile'],[4.9,'listening']],
      do:[[0,'upright'],[1.36,'attentive'],[4,'upright']],
      look:[[0,'you'],[5,[.64,1.16,-.74]],[6.3,'you']],
    });
    let t = .25;
    const staff = {
      root, h,
      step(dt) {
        t += dt;
        customer.at = drive.toOwn([shop.x,shop.b.s.actor ? 1.53 : 1.62,Math.max(-2.44,shop.z)]);
        h.detail(shop.z > -1.6 ? 1 : 0);
        drive.show(host,t,{seed});
      },
      remove() { root.removeFromParent(); person.dispose(); },
    };
    person.paint(shop.r);
    staff.step(0);
    shop.scene.add(root);
    shop.staff = staff;
  } catch (e) {
    root.removeFromParent();
    if (person.h.parts) person.dispose();
    console.warn('Shopkeeper unavailable',e);
  }
}
