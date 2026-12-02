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

const mappings = {};
input.replaceAll('\r', '').split('\n').forEach((line) => {
  const [l, r] = line.split(': ');
  mappings[l] = r.split(' ');
}, {});

function countPaths(start, end) {
  const memo = {};
  function dfs(n) {
    if (n === end) return 1;
    if (n in memo) return memo[n];
    return memo[n] = (mappings[n] ?? []).reduce((s, c) => s + dfs(c), 0);
  }
  return dfs(start);
}

// console.log('svr -> fft', countPaths('svr', 'fft'));
// console.log('fft -> dac', countPaths('fft', 'dac'));
// console.log('dac -> out', countPaths('dac', 'out'));
// console.log('svr -> dac', countPaths('svr', 'dac'));
// console.log('dac -> fft', countPaths('dac', 'fft'));
// console.log('fft -> out', countPaths('fft', 'out'));

const count = (
  countPaths('svr', 'fft') * countPaths('fft', 'dac') * countPaths('dac', 'out') +
  countPaths('svr', 'dac') * countPaths('dac', 'fft') * countPaths('fft', 'out')
);

console.log({ count });

console.log(JSON.stringify(summary(start)));