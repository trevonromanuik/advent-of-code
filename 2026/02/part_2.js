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

const indexes = 'roygbv'.split('').reduce((indexes, c, i) => {
  indexes[c] = i;
  return indexes;
}, {});

let counts = input.split('').reduce((counts, c) => {
  counts[c] = (counts[c] ?? 0) + 1;
  return counts;
}, {});

let i = 0;
let d = 0;
let p = '';
while (Object.keys(counts).length > 0) {
  const distances = Object.keys(counts).reduce((distances, c) => {
    if (indexes[c] === i) {
      distances[c] = 6;
    } else if (indexes[c] > i) {
      distances[c] = indexes[c] - i;
    } else {
      distances[c] = 6 - i + indexes[c];
    }
    return distances;
  }, {});
  const next_c = Object.keys(distances).sort((a, b) => {
    return distances[a] > distances[b] ? -1 : 1;
  })[0];
  i = indexes[next_c];
  d += distances[next_c];
  p += next_c;
  counts[next_c] -= 1;
  if (counts[next_c] === 0) delete counts[next_c];
}

console.log({ d, p });

console.log(JSON.stringify(summary(start)));