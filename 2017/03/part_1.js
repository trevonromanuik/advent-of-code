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

input.replaceAll('\r', '').split('\n').forEach((line) => {
  const n = parseInt(line);
  if (n === 1) return 0;
  let r = Math.ceil(Math.sqrt(n));
  if (r % 2 === 0) r++;
  const br = Math.pow(r, 2);
  const bl = br - r + 1;
  const tl = bl - r + 1;
  const tr = tl - r + 1;
  const br2 = tr - r + 1;
  console.log({ n, r, br, bl, tl, tr });
  const corners = [br, bl, tl, tr, br2];
  for (let i = 1; i < corners.length; i++) {
    if (n <= corners[i - 1] && n >= corners[i]) {
      console.log(r - 1 - Math.min(corners[i - 1] - n, n - corners[i]));
    }
  }
});

console.log(JSON.stringify(summary(start)));