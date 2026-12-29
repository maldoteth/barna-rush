import { CarSynth } from './synth.js';

export default typeof window !== 'undefined' && import.meta.url;

function receive(car, d) {
  if (d.length) car.tell(d); else if (d.blow) car.strike(...d.blow); else if (d.character) car.choose(d.character);
}

if (typeof registerProcessor === 'function') {
  registerProcessor('volta-car', class extends AudioWorkletProcessor {
    constructor({ processorOptions: o }) { super(); this.car = new CarSynth(sampleRate, o.character); this.port.onmessage = ({ data }) => receive(this.car, data); }
    process(_, [[left, right]]) { this.car.render(left, right); return true; }
  });
} else if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  let car;
  self.onmessage = ({ data }) => {
    if (data.rate) car = new CarSynth(data.rate, data.character);
    else if (data.frames) {
      const left = new Float32Array(data.frames), right = new Float32Array(data.frames);
      car.render(left, right); self.postMessage([left, right], [left.buffer, right.buffer]);
    } else receive(car, data);
  };
}
