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
const reverse_mappings = {};
input.replaceAll('\r', '').split('\n').forEach((line) => {
  const [l, r] = line.split(': ');
  const rs = r.split(' ');
  mappings[l] = rs;
  rs.forEach((c) => {
    if (!reverse_mappings[c]) reverse_mappings[c] = [];
    reverse_mappings[c].push(l);
  });
}, {});

const counts = { out: 1 };
const q = [...reverse_mappings['out']];
while(q.length) {
  const c = q.shift();
  if (!mappings[c].every((c) => {
    return counts.hasOwnProperty(c);
  })) {
    q.push(c);
    continue;
  }
  counts[c] = mappings[c].reduce((sum, c) => {
    return sum + counts[c];
  }, 0);
  if (c === 'you') break;
  if (reverse_mappings[c]) {
    reverse_mappings[c].forEach((c) => {
      if (!counts.hasOwnProperty(c) && q.indexOf(c) < 0) q.push(c);
    });
  }
}

console.log({ count: counts['you'] });

console.log(JSON.stringify(summary(start)));