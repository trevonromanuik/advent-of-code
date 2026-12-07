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

const ops = input.split(' ').map((line) => {
  let r;
  if (r = line.match(/\[(\d)]/)) {
    return [line, (n) => {
      return parseInt(n.toString() + parseInt(r[1]));
    }];
  } else if (r = line.match(/\[\*(\d)]/)) {
    return [line, (n) => {
      return n * parseInt(r[1]);
    }];
  } else if (r = line.match(/\[\/(\d)]/)) {
    return [line, (n) => {
      return Math.floor(n / parseInt(r[1]))
    }];
  } else if (r = line.match(/\[(\d)->(\d)]/)) {
    return [line, (n) => {
      return parseInt(n.toString().replaceAll(r[1], r[2]));
    }];
  } else if (line === '[oct]') {
    return [line, (n) => {
      return parseInt(n.toString(8));
    }];
  } else if (line === '[bksp]') {
    return [line, (n) => {
      const s = n.toString();
      return parseInt(s.substring(0, s.length - 1) || '0');
    }];
  }
});

const seen = new Set();
function recurse(n, depth, path) {
  console.log(n, path.join('') || '(no buttons pushed)');
  seen.add(n);
  if (depth === 3) return;
  ops.forEach(([op, fn]) => {
    recurse(fn(n), depth + 1, [...path, op]);
  });
}
recurse(0, 0, []);

const sum = Array.from(seen).reduce((sum, n) => {
  return sum + n;
}, 0);

console.log({ sum });

console.log(JSON.stringify(summary(start)));