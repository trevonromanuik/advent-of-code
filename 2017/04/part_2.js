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

const count = input.replaceAll('\r', '').split('\n').reduce((count, line) => {
  const seen = new Set();
  const words = line.split(' ');
  let valid = true;
  for (let i = 0; i < words.length; i++) {
    const word = words[i].split('').sort().join('');
    if (seen.has(word)) {
      valid = false;
      break;
    }
    seen.add(word);
  }
  if (debug) console.log({ line, valid });
  if (valid) count++;
  return count;
}, 0);

console.log({ count });

console.log(JSON.stringify(summary(start)));