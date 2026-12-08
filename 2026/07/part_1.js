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

const map = input.replaceAll('\r', '').split('\n').reduce((map, line) => {
  const a = line.split(' ');
  map[a[0]] = { a, x: null, y: null };
  return map;
}, {});

// console.log({ map });

function solve(c) {
  // console.log('solve', c);
  const item = map[c];
  if (item.x === null || item.y === null) {
    if (item.a[2] === 'at') {
      const [x2, y2] = item.a[3].split(',').map(n => parseInt(n));
      item.x = x2;
      item.y = y2;
    } else if (item.a[2] === 'between') {
      const [x1, y1] = solve(item.a[3]);
      const [x2, y2] = solve(item.a[5]);
      item.x = (x1 + x2) / 2;
      item.y = (y1 + y2) / 2;
    } else if (item.a[3] === 'from') {
      const [dx, dy] = item.a[2].split(',').map(n => parseInt(n));
      const [x1, y1] = solve(item.a[4]);
      item.x = x1 + dx;
      item.y = y1 + dy;
    }
  }
  return [item.x, item.y];
}
const [x, y] = solve('SHOVEL');
console.log({ x, y });

console.log(JSON.stringify(summary(start)));