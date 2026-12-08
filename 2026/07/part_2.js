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

const TARGET = 'X';
const EPS = 1e-9;

const parents = {};
const offsets = {};

function insert(n) {
  if (!parents.hasOwnProperty(n)) {
    parents[n] = n;
    offsets[n] = [0, 0];
  }
}

function find(n) {
  insert(n);
  if (parents[n] === n) return [n, [0, 0]];
  const [root, offset] = find(parents[n]);
  parents[n] = root;
  offsets[n] = [offsets[n][0] + offset[0], offsets[n][1] + offset[1]];
  return [root, offsets[n]];
}

function union(a, b, d) {
  const [ra, oa] = find(a);
  const [rb, ob] = find(b);
  if (ra === rb) return false;
  parents[ra] = rb;
  offsets[ra] = [d[0] + ob[0] - oa[0], d[1] + ob[1] - oa[1]];
  return true;
}

function relative(a, b) {
  const [ra, oa] = find(a);
  const [rb, ob] = find(b);
  return ra === rb ? [oa[0] - ob[0], oa[1] - ob[1]] : null;
}

const betweens = [];
input.replaceAll('\r', '').split('\n').forEach((line) => {
  line = line.split(' ');
  if (line[2] === 'at') union(line[0], 'ORIGIN', line[3].split(',').map(n => parseInt(n)));
  if (line[3] === 'from') union(line[0], line[4], line[2].split(',').map(n => parseInt(n)));
  if (line[2] === 'between') betweens.push([line[0], line[3], line[5]]);
});
insert(TARGET);

let changed = true;
while (changed) {
  changed = false;
  betweens.forEach(([z, a, b]) => {
    let d;
    if ((d = relative(b, a)) !== null) {
      changed |= union(z, a, [d[0] / 2, d[1] / 2]);
    } else if ((d = relative(z, a)) !== null) {
      changed |= union(b, a, [2 * d[0], 2 * d[1]]);
    } else if ((d = relative(z, b)) !== null) {
      changed |= union(a, b, [2 * d[0], 2 * d[1]]);
    }
  });
}

const pending = betweens.filter((pts) => new Set(pts.map((p) => find(p)[0])).size > 1);
const roots = [...new Set(Object.keys(parents).map((n) => find(n)[0]))];
const col = Object.fromEntries(roots.map((r, i) => [r, i]));
const N = roots.length;

function solveFor(rows, target) {
  const pivotRow = {};
  let r = 0;
  for (let c = 0; c < N && r < rows.length; c++) {
    let p = -1;
    let best = EPS;
    for (let i = r; i < rows.length; i++) {
      if (Math.abs(rows[i][c]) > best) { best = Math.abs(rows[i][c]); p = i; }
    }
    if (p < 0) continue; // free variable

    [rows[r], rows[p]] = [rows[p], rows[r]];
    const pv = rows[r][c];
    for (let j = 0; j <= N; j++) rows[r][j] /= pv;

    for (let i = 0; i < rows.length; i++) {
      if (i === r) continue;
      const f = rows[i][c];
      if (Math.abs(f) > EPS) {
        for (let j = 0; j <= N; j++) rows[i][j] -= f * rows[r][j];
      }
    }
    pivotRow[c] = r;
    r++;
  }

  // inconsistency check: 0 = nonzero
  for (const row of rows) {
    if (row.slice(0, N).every((v) => Math.abs(v) < EPS) && Math.abs(row[N]) > 1e-6) {
      throw new Error('inconsistent equations');
    }
  }

  if (!pivotRow.hasOwnProperty(target)) return null;
  const row = rows[pivotRow[target]];
  for (let j = 0; j < N; j++) {
    if (j !== target && Math.abs(row[j]) > EPS) return null; // depends on a free var
  }
  return row[N];
}

const answer = [0, 1].map((k) => {
  const rows = [];

  // root(ORIGIN) + off(ORIGIN) = 0
  const [ro, oo] = find('ORIGIN');
  const r0 = new Array(N + 1).fill(0);
  r0[col[ro]] = 1;
  r0[N] = -oo[k];
  rows.push(r0);

  // 2·rZ - rA - rB = oA + oB - 2·oZ
  for (const [z, a, b] of pending) {
    const [rz, oz] = find(z);
    const [ra, oa] = find(a);
    const [rb, ob] = find(b);
    const row = new Array(N + 1).fill(0);
    row[col[rz]] += 2;
    row[col[ra]] -= 1;
    row[col[rb]] -= 1;
    row[N] = oa[k] + ob[k] - 2 * oz[k];
    rows.push(row);
  }

  const [rx, ox] = find(TARGET);
  const v = solveFor(rows, col[rx]);
  return v === null ? null : Math.round(v + ox[k]);
});

console.log({ answer });

console.log(JSON.stringify(summary(start)));