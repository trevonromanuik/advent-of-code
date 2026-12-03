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

const map = input.replaceAll('\r', '').split('\n').map((line) => {
  return line.split('').map((c) => {
    return c === '#';
  });
});

const HEIGHT = map.length;
const WIDTH = map[0].length;

let count = 0;
for (let y = 0; y < HEIGHT; y++) {
  for (let x = 0; x < WIDTH; x++) {
    if (!map[y][x]) continue;
    // top left corner
    for (let ny = y; ny < HEIGHT; ny++) {
      for (let nx = x + 1; nx < WIDTH; nx++) {
        if (!map[ny][nx]) continue;
        // top right corner
        const dy = ny - y;
        const dx = nx - x;
        if (map[y + dx]?.[x - dy] && map[ny + dx]?.[nx - dy]) {
          count++;
        }
      }
    }
  }
}

console.log({ count });

console.log(JSON.stringify(summary(start)));