import * as T from 'three';

// Both mirrors are on the same wall. Draw the room once through the rectangle
// that encloses them, with the eye just as far behind the glass as the player
// is in front of it. The near plane cuts away everything behind the wall.
export function mirrors(scene, finish) {
  const width = 6.82, height = 1.74, mid = 1.96, wall = -1.365;
  const w = finish.level ? 768 : 448;
  const target = finish.alike(w, Math.round(w * height / width), 0);
  const surface = new T.MeshBasicMaterial({ map:target.texture, color:0xd9e4e6 });
  const eye = new T.PerspectiveCamera();
  eye.rotation.y = Math.PI;
  const panels = new T.Group();
  scene.add(panels);
  for (const x of [-2.75,2.75]) {
    const geo = new T.PlaneGeometry(1.32,height);
    // Looking back towards the door, camera right is world left.
    const { uv, position } = geo.attributes;
    for (let i=0;i<uv.count;i++) uv.setX(i,.5-(x+position.getX(i))/width);
    const panel = new T.Mesh(geo,surface);
    panel.position.set(x,mid,wall);
    panels.add(panel);
  }
  let last = -Infinity, frames = 0;
  return {
    get frames() { return frames; },
    draw(r, lens, front, time, outside) {
      const {x,y,z} = lens.position, d = z-wall;
      if (d <= .02 || time-last < 1 / (finish.level ? 30 : 15)) return;
      const previous = r.getRenderTarget(), visible = front.visible, street = outside.visible;
      const auto = r.shadowMap.autoUpdate, needs = r.shadowMap.needsUpdate;
      try {
        panels.visible = false;
        front.visible = outside.visible = true;
        eye.position.set(x,y,wall-d);
        eye.near = d;
        eye.far = d+17;
        eye.projectionMatrix.makePerspective(x-width/2,x+width/2,
          mid+height/2-y,mid-height/2-y,eye.near,eye.far);
        eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
        eye.updateMatrixWorld();
        // Reuse shadows from the room and never sample the surface we write.
        if (frames) r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false;
        r.setRenderTarget(target);
        r.clear();
        r.render(scene,eye);
        frames++;
        last = time;
      } finally {
        r.setRenderTarget(previous);
        r.shadowMap.autoUpdate = auto;
        r.shadowMap.needsUpdate = needs;
        panels.visible = true;
        front.visible = visible;
        outside.visible = street;
      }
    },
    dispose() { target.dispose(); },
  };
}
