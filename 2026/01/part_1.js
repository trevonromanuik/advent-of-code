const fs = require('fs');
const path = require('path');

const test = false;
const debug = true;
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

const counts = input.replaceAll('\r', '').split('\n').reduce((counts, line) => {
  counts[line] = (counts[line] ?? 0) + 1;
  return counts;
}, {});

const p = Object.keys(counts).sort((a, b) => {
  return counts[a] > counts[b] ? -1 : 1;
}).slice(0, 3).map((n) => parseInt(n)).reduce((p, n) => {
  return n * p;
}, 1);

console.log({ p });

console.log(JSON.stringify(summary(start)));