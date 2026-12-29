import { compile, hash } from '../../kit.js';
import { cellOf } from '../../pack.js';
import { Still } from '../../still.js';
import { pack } from '../../world.js';
import { GUESTS, PARTS } from './parts.js';
import { setOut } from './layout.js';

/** How far a lamp under a parasol reaches, in metres, and how bright it is beside a street lamp of 4 to 5. */
const LAMP = { reach: 6.5, power: 3.2 },
  SEAT = 0.47,
  FULL = 0.5;

/**
 * The restaurant terraces between the house fronts of Barceloneta and the marina. A part of the moving window (docs/WINDOW.md).
 * Where each one stands is in public/data/port/terraces.json, written by tools/port/terraces.mjs. Without the file there are none.
 */
export class Terraces {
  constructor({ scene, streets, world, props }) {
    Object.assign(this, { scene, streets, world, props });
    this.crowds = new Map();
    this.cells = new Map();
  }
  async load(address = './data/port/terraces.json') {
    const answer = await fetch(address).catch(() => null);
    if (!answer?.ok) {
      console.warn(`terraces: ${address} did not load, so the restaurants have no tables outside; run node tools/port/terraces.mjs`);
      return this;
    }
    const { terraces } = await answer.json();
    for (const terrace of terraces)
      for (const item of setOut(terrace)) {
        const key = `${cellOf(item.x)}_${cellOf(item.z)}`;
        if (!this.cells.has(key)) this.cells.set(key, []);
        this.cells.get(key).push(item);
      }
    return this;
  }
  /** Chairs of a cell where somebody may sit: x, z, yaw and how likely it is taken. */
  seats(key) {
    return (this.cells.get(key) ?? [])
      .filter(item => item.kind.startsWith('taula'))
      .flatMap(item => {
        const c = Math.cos(item.yaw),
          s = Math.sin(item.yaw),
          busy = hash(Math.round(item.x * 7), Math.round(item.z * 7)) < 0.72 ? FULL : 0.06;
        return GUESTS.map(([x, z, turn]) => ({ x: item.x + x * c - z * s, z: item.z + x * s + z * c, yaw: item.yaw + turn, seat: SEAT, p: busy }));
      });
  }
  /** One crowd for each piece of furniture, made when the first cell needs it. */
  async crowd(kind) {
    const { crowd, build } = PARTS[kind],
      make = async far => pack(await compile({ meta: { id: 'terrace_' + kind }, build }, far)),
      fleet = await new Still(this.scene, 'terrace_' + kind, [], { ...crowd, make }).load();
    this.world.fleets.push(fleet);
    (this.props.stills ??= []).push(fleet);
    return fleet;
  }
  *add(cell) {
    const items = this.cells.get(cell.key);
    if (!items) return;
    const lists = new Map();
    for (const item of items) {
      if (!lists.has(item.kind)) lists.set(item.kind, []);
      lists.get(item.kind).push(item);
      const { solid } = PARTS[item.kind];
      if (solid) this.streets.post(item.x, item.z, solid);
      if (item.kind === 'mampara') this.streets.wall(item.x - Math.cos(item.yaw) * 0.6, item.z - Math.sin(item.yaw) * 0.6, item.x + Math.cos(item.yaw) * 0.6, item.z + Math.sin(item.yaw) * 0.6);
    }
    cell.terraces = lists;
    cell.terraceLamps = items.filter(item => item.lit).map(({ x, z }) => ({ x, z, lamp: LAMP }));
    for (const o of cell.terraceLamps) this.props.lampGrid.add(o, o.x, o.z, o.x, o.z);
    for (const [kind, list] of lists) {
      yield;
      if (!this.crowds.has(kind)) this.crowds.set(kind, this.crowd(kind));
      this.crowds.get(kind).then(fleet => cell.terraces === lists && fleet.join(list));
    }
  }
  *remove(cell) {
    const lists = cell.terraces;
    if (!lists) return;
    cell.terraces = null;
    for (const o of cell.terraceLamps) this.props.lampGrid.take(o, o.x, o.z, o.x, o.z);
    cell.terraceLamps = null;
    for (const [kind, list] of lists) {
      yield;
      this.crowds.get(kind).then(fleet => fleet.leave(list));
    }
  }
}
