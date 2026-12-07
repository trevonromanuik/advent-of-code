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

// const corners = Object.keys(edges).filter((n) => {
//   return edges[n].size === 2;
// }).map((n) => parseInt(n));

// console.log({ corners });

function walk(init, target) {
  const q = [init];
  const seen = { [init]: 0 };
  while (q.length) {
    const n = q.shift();
    const steps = seen[n];
    const e = Array.from(edges[n]);
    for (let i = 0; i < e.length; i++) {
      const n2 = e[i];
      if (n2 === target) return steps + 1;
      if (seen.hasOwnProperty(n2)) continue;
      seen[n2] = steps + 1;
      q.push(n2);
    }
  }
  return 0;
}

// const corner_candidates = corners.map((n, i) => {
//   const candidates = [];
//   const distances = [1, 2, 3].map((n2) => {
//     return walk(n, n2);
//   });
//   console.log({ distances });
//   let found = false;
//   for (let x = 0; x < size * 100; x++) {
//     if (found) break;
//     for (let y = 0; y < size * 100; y++) {
//       if (found) break;
//       if (coords.every(([x2, y2], i) => {
//         return Math.abs(x - x2) + Math.abs(y - y2) === distances[i];
//       })) {
//         candidates.push([x, y]);
//         console.log({ i, n, x, y });
//       }
//     }
//   }
//   return candidates;
// });

// console.log({ corner_candidates });
// const [x, y] = corner_candidates[0].find(([x, y]) => {
//   return corner_candidates[1].find(([x2, y2]) => {
//     return x2 === x && y2 === y + size;
//   }) && corner_candidates[2].find(([x2, y2]) => {
//     return x2 === x - size && y2 === y;
//   }) && corner_candidates[3].find(([x2, y2]) => {
//     return x2 === x - size && y2 === y + size;
//   })
// });
// console.log({ x, y });

const corners = [239, 662, 1197, 813];
const corner_coords = [
  [60, 26],
  [60, 66],
  [20, 66],
  [20, 26],
];

const target = 2026;
const distances = corners.map((c) => {
  return walk(c, target);
});
console.log({ distances });

let found = false;
for (let x = 0; x < size * 100; x++) {
  if (found) break;
  for (let y = 0; y < size * 100; y++) {
    if (found) break;
    if (corner_coords.every(([x2, y2], i) => {
      return Math.abs(x - x2) + Math.abs(y - y2) === distances[i];
    })) {
      console.log({ x, y });
    }
  }
}

console.log(JSON.stringify(summary(start)));