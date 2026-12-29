const yaw = 1.0823,
  c = Math.cos(yaw),
  s = Math.sin(yaw);
export const FRAME = { x: 1571.5, z: 1957.6, yaw };
export const toWorld = (x, z) => [FRAME.x + x * c - z * s, FRAME.z + x * s + z * c];
export const toOwn = (x, z) => {
  const a = x - FRAME.x,
    b = z - FRAME.z;
  return [a * c + b * s, b * c - a * s];
};
export const turned = angle => angle + yaw;
export const revolve = { x: 17.6, z: 27.4, r: 1.45 };
/** The glass of the front towards the city: its outline [x, y] in the frame of the house, how far before the wall it stands, and the box round it. */
export const WINDOW = {
  ring: [
    [15.0375, 0.05],
    [19.85, 0.05],
    [19.85, 2.4],
    [23.5375, 2.4],
    [23.5375, 13.75],
    [15.0375, 13.75],
  ],
  out: 0.3,
  span: [15.0375, 0.05, 23.5375, 13.75],
};
const bells = ['remotely', 'alinia-ai', 'enginy', 'delfos-energy', 'cooltra'];
export const houseCompany = id => bells.includes(id);

export function atEntrance(p) {
  const [x, z] = toOwn(p.x, p.z);
  return Math.abs(x - revolve.x) < 1.7 && z >= revolve.z - 0.3 && z < revolve.z + 3.8;
}

/** A fixed place on the street panel, independent of the order in which the map loads companies. */
export function houseBell(company) {
  const i = bells.indexOf(company.id);
  if (i < 0) return null;
  const slot = 20.05 + i * 1.27;
  const [wx, wz] = toWorld(slot, 27.64),
    [x, z] = toWorld(slot + 0.62, 29.1);
  return { id: company.id, name: company.name, c: company, x, z, wx, wz, nx: -s, nz: c, yaw, side: 1, sure: true, house: true };
}
