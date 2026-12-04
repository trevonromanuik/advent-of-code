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

const N = parseInt(input);
const GRID_SIZE = 99;

const grid = new Array(GRID_SIZE).fill(null).map(() => {
  return new Array(GRID_SIZE).fill(null);
});

const DIRS = [
  [-1, 0],
  [0, -1],
  [1, 0],
  [0, 1],
];

let y = Math.floor(GRID_SIZE / 2);
let x = Math.floor(GRID_SIZE / 2);
let dir_index = 0;
let side_len = 0;
let side_steps = 0;
for (let i = 1; i <= Math.pow(GRID_SIZE, 2); i++) {
  if (i === 1) {
    grid[y][x] = 1;
  } else {
    let sum = 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const n = grid[y + dy]?.[x + dx];
        if (n) sum += n;
      }
    }
    grid[y][x] = sum;
    if (sum > N) {
      console.log({ i, sum });
      break;
    }
  }
  const r = Math.sqrt(i);
  if (r % 2 === 1) {
    // end of the loop - move right
    x += 1;
    dir_index = 0;
    side_len = r + 1;
    side_steps = 1;
  } else {
    if (side_steps === side_len) {
      // end of a side - turn
      dir_index++;
      side_steps = 0;
    }
    const [dy, dx] = DIRS[dir_index];
    y += dy;
    x += dx;
    side_steps++;
  }
}

console.log(JSON.stringify(summary(start)));