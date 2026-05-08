// Integrates the Lorenz system at audio rate. Outputs x, y and z as control voltages.
class Lorenz extends AudioWorkletProcessor {
  static parameterDescriptors = [
    { name: "speed", defaultValue: 1, minValue: 0.01, maxValue: 400, automationRate: "k-rate" },
    { name: "rho", defaultValue: 28, minValue: 1, maxValue: 60, automationRate: "k-rate" },
  ];

  x = 0.1;
  y = 0;
  z = 20;
  alive = true;

  constructor() {
    super();
    this.port.onmessage = () => (this.alive = false);
  }

  process(_, outputs, { speed, rho }) {
    const dt = Math.min(0.008, speed[0] / sampleRate);
    const frames = outputs[0][0].length;
    for (let i = 0; i < frames; i++) {
      const dx = 10 * (this.y - this.x);
      const dy = this.x * (rho[0] - this.z) - this.y;
      const dz = this.x * this.y - (8 / 3) * this.z;
      this.x += dx * dt;
      this.y += dy * dt;
      this.z += dz * dt;
      outputs[0][0][i] = this.x / 22;
      outputs[1][0][i] = this.y / 28;
      outputs[2][0][i] = this.z / 25 - 1;
    }
    if (currentFrame % 1024 < frames) this.port.postMessage([this.x, this.y, this.z]);
    return this.alive;
  }
}

registerProcessor("voltage-lorenz", Lorenz);
