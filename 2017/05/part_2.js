const fs = require('fs');
const path = require('path');

const test = false;
const debug = false;
const input_file = test ? './test_input.txt' : './input.txt';
const input = fs.readFileSync(path.resolve(__dirname, input_file), 'utf-8');

function summary(start) {
  const time = `${hrTime() - start}µs`;
  const usage = memoryUsage();
  usage['time'] = time;
  return usage;
}

function memoryUsage() {
  const usage = process.memoryUsage();
  Object.keys(usage).forEach((key) => {
    usage[key] = `${Math.round(usage[key] / 1024 / 1024 * 100) / 100} MB`
  });
  return usage;
}

function hrTime() {
  const t = process.hrtime();
  return Math.floor(t[0] * 1000000 + t[1] / 1000);
}

const start = hrTime();

const jumps = input.replaceAll('\r', '').split('\n').map(n => parseInt(n));
let pos = 0;
let steps = 0;
while (pos >= 0 && pos < jumps.length) {
  const n = jumps[pos];
  if (n >= 3) jumps[pos]--;
  else jumps[pos]++;
  pos += n;
  steps++;
}

console.log({ steps });

console.log(JSON.stringify(summary(start)));