import synth from './worklet.js?worker&url';

const AHEAD = .09, REFILL = .035;

/** A stereo output and a port for wheel readings. On plain HTTP there is no AudioWorklet: call queue after the readings to keep the same synth ahead of the speakers. */
export async function speaker(c, character) {
  if (c.audioWorklet) {
    await c.audioWorklet.addModule(synth);
    const node = new AudioWorkletNode(c, 'volta-car', { numberOfInputs: 0, outputChannelCount: [2], processorOptions: { character } });
    return { node, port: node.port };
  }
  const node = c.createGain(), port = new Worker(synth, { type: 'module' }), rate = c.sampleRate;
  let end = 0, pending = false;
  port.postMessage({ rate, character });
  c.addEventListener('statechange', () => { if (c.state === 'closed') port.terminate(); });
  port.onmessage = ({ data: [left, right] }) => {
    pending = false; if (c.state !== 'running') return;
    const sound = c.createBuffer(2, left.length, rate), play = c.createBufferSource();
    sound.copyToChannel(left, 0); sound.copyToChannel(right, 1); play.buffer = sound; play.connect(node);
    end = Math.max(end, c.currentTime); play.start(end); end += sound.duration;
  };
  function queue() {
    if (pending || c.state !== 'running') return;
    const need = AHEAD - Math.max(0, end - c.currentTime); if (need < REFILL) return;
    pending = true; port.postMessage({ frames: 128 * Math.ceil(need * rate / 128) });
  }
  return { node, port, queue };
}
