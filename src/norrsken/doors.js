import * as THREE from 'three';
import { revolve } from './entrance.js';
import { box, dark, metal, nameplate, pane, wings } from './front.js';
import { gatesOf } from './gates.js';
import { LIFTS, level } from './plan.js';

export function movingDoors(house, floors) {
  const hall = house.levels.get(0).group;
  const rotor = wings(hall, revolve.x, revolve.z);
  const showGates = gatesOf(hall, floors.gates);
  const lifts = [];
  for (const [id, l] of house.levels) {
    if (level(id).hidden) continue;
    for (const lift of LIFTS)
      for (const side of [-1, 1]) {
        const door = box(l.group, metal, lift.x + side * 0.293, l.info.y + 1.1, lift.door - 0.065, 0.574, 2.2, 0.052);
        lifts.push({ id, lift, side, door });
      }
  }
  const access = nameplate('NFC   ›   Lifts   ·   Inner Flow', 3.35, 0.68);
  access.rotation.y = -Math.PI / 2;
  access.position.set(24.11, 2.88, 13.72);
  box(hall, dark, 24.16, 2.88, 13.72, 0.06, 0.62, 3.65);
  hall.add(access);
  return {
    rotor,
    update: showGates,
    open(id, selected, amount) {
      for (const { id: floor, lift, side, door } of lifts)
        if (id === floor && lift === selected) door.position.x = lift.x + side * (0.293 + 0.59 * amount);
    },
  };
}
