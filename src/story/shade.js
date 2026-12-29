import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3 } from 'three';

// Ground the soles in the light city, even when the sun is behind a building.
export function footShade(play) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d'), fade = g.createRadialGradient(32,32,1,32,32,32);
  fade.addColorStop(0,'#100d17');
  fade.addColorStop(.48,'#100d178c');
  fade.addColorStop(1,'#100d1700');
  g.fillStyle = fade;
  g.fillRect(0,0,64,64);
  const map = new CanvasTexture(c), quad = new PlaneGeometry(1,1);
  const pair = ['footL','footR'].map(() => {
    const m = new Mesh(quad,new MeshBasicMaterial({ map, transparent:true, depthWrite:false }));
    m.rotation.order = 'YXZ';
    m.rotation.x = -Math.PI / 2;
    play.scene.add(m);
    return m;
  });
  const point = new Vector3();
  return {
    move() {
      const foot = play.walk.foot;
      for (let i=0;i<2;i++) {
        const m = pair[i], target = foot.drawn?.P[i ? 'footR' : 'footL'];
        m.visible = !!(target?.p && foot.on && !foot.away && !foot.air && !foot.act);
        if (!m.visible) continue;
        point.copy(target.p);
        point.z -= .058;
        point.applyMatrix4(foot.drawn.M);
        const y = play.streets.height(point.x,point.z);
        const lift = Math.max(0,point.y-y-.093);
        m.material.opacity = .59 * Math.exp(-lift*10);
        m.scale.set(.4+lift,.63+lift,1);
        m.rotation.y = -foot.yaw;
        m.position.set(point.x,y+.009,point.z);
      }
    },
    dispose() {
      for (const m of pair) { m.removeFromParent(); m.material.dispose(); }
      quad.dispose();
      map.dispose();
    },
  };
}
