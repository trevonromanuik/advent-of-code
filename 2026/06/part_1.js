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

const edges = input.replaceAll('\r', '').split('\n').reduce((edges, line) => {
  const [l, r] = line.split('-');
  const ln = parseInt(l);
  if (!edges[ln]) edges[ln] = new Set();
  r.split(',').forEach((n) => {
    n = parseInt(n);
    edges[ln].add(n);
    if (!edges[n]) edges[n] = new Set();
    edges[n].add(ln);
  });
  return edges;
}, {});

// console.log({ edges });

const size = Math.sqrt(Object.keys(edges).length) - 1;

// console.log({ size });

const corners = Object.keys(edges).filter((n) => {
  return edges[n].size === 2;
});

// console.log({ corners });

function walk(init) {
  const q = [init];
  const seen = { [init]: 0 };
  const candidates = new Set();
  while (q.length) {
    const n = q.shift();
    const steps = seen[n];
    if (steps === size) {
      candidates.add(n);
      continue;
    }
    edges[n].forEach((n2) => {
      if (seen.hasOwnProperty(n2)) return;
      seen[n2] = steps + 1;
      q.push(n2);
    });
  }
  return candidates;
}

const c1 = walk(parseInt(corners[0]));
const c2 = walk(parseInt(corners[1]));

Array.from(c1).forEach((n) => {
  if (c2.has(n) && edges[n].size === 4) {
    console.log({ n });
  }
});

console.log(JSON.stringify(summary(start)));