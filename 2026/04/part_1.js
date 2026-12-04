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

const COLORS = 'roygbv'.split('');
const sum = input.replaceAll('\r', '').split('\n').reduce((sum, line, index) => {
  const q = [''];
  while (q.length) {
    const p = q.shift();
    for (let i = 0; i < COLORS.length; i++) {
      const p2 = p + COLORS[i];
      let j;
      for (j = 0; j < line.length; j++) {
        if (line[j] === '?') continue;
        if (line[j] !== p2[j % p2.length]) break;
      }
      if (j === line.length) {
        console.log({ line, p2, index });
        return sum + p2.length;
      }
      if (j >= p2.length) {
        q.push(p2);
      }
    }
  }
}, 0);

console.log({ sum });

console.log(JSON.stringify(summary(start)));