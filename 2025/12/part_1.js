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

const chunks = input.replaceAll('\r', '').split('\n\n');

const layouts = chunks.pop().split('\n').map((line) => {
  const [l, r] = line.split(': ');
  const [w, h] = l.split('x').map((n) => parseInt(n));
  const counts = r.split(' ').map((n) => parseInt(n));
  return { w, h, counts };
});

const shapes = chunks.map((chunk) => {
  const lines = chunk.split('\n');
  lines.shift();

  let cells = 0;
  let shape = lines.map((line) => {
    return line.split('').map((c) => {
      if (c === '#') cells++;
      return c === '#' ? '1' : '0';
    });
  });

  function vFlip(shape) {
    return [
      [shape[2][0], shape[2][1], shape[2][2]],
      [shape[1][0], shape[1][1], shape[1][2]],
      [shape[0][0], shape[0][1], shape[0][2]],
    ];
  }

  function hFlip(shape) {
    return [
      [shape[0][2], shape[0][1], shape[0][0]],
      [shape[1][2], shape[1][1], shape[1][0]],
      [shape[2][2], shape[2][1], shape[2][0]],
    ];
  }

  function r90(shape) {
    return [
      [shape[2][0], shape[1][0], shape[0][0]],
      [shape[2][1], shape[1][1], shape[0][1]],
      [shape[2][2], shape[1][2], shape[0][2]],
    ];
  }

  function toBigInt(shape) {
    return BigInt(`0b${shape.map((row) => {
      return row.join('');
    }).join('')}`);
  }

  const shapes = new Set();
  for (let i = 0; i < 4; i++) {
    shapes.add(toBigInt(shape));
    shapes.add(toBigInt(vFlip(shape)));
    shapes.add(toBigInt(hFlip(shape)));
    shape = r90(shape);
  }

  return {
    cells,
    orientations: Array.from(shapes).map((n) => {
      const s = n.toString(2).padStart(9, '0');
      return [
        BigInt(`0b${s.substring(0, 3)}`),
        BigInt(`0b${s.substring(3, 6)}`),
        BigInt(`0b${s.substring(6, 9)}`),
      ];
    }),
  };

});

const count = layouts.reduce((count, { w, h, counts }) => {

  function canFitShapes(board, counts) {
    const index = counts.findIndex((n) => n > 0);
    if (index < 0) return true;

    const shape = shapes[index];

    // find empty cells
    for (let y = 0; y < h - 2; y++) {
      const s = board[y].toString(2).padStart(w, '0');
      for (let x = 0; x < w - 2; x++) {
        if (s[x] === '0') {
          for (let i = 0; i < shape.orientations.length; i++) {

            const orientation = shape.orientations[i];
            if ((board[y + 0] & (orientation[0] << BigInt(w - 3 - x))) !== 0n) continue;
            if ((board[y + 1] & (orientation[1] << BigInt(w - 3 - x))) !== 0n) continue;
            if ((board[y + 2] & (orientation[2] << BigInt(w - 3 - x))) !== 0n) continue;

            const new_board = [...board];
            new_board[y + 0] |= orientation[0] << BigInt(w - 3 - x);
            new_board[y + 1] |= orientation[1] << BigInt(w - 3 - x);
            new_board[y + 2] |= orientation[2] << BigInt(w - 3 - x);

            const new_counts = [...counts];
            new_counts[index] -= 1;

            if (canFitShapes(new_board, new_counts)) return true;

          }
        }
      }
    }
  }

  const empty_cells = w * h;
  const shape_cells = counts.reduce((sum, count, i) => {
    return sum + (shapes[i].cells * count);
  }, 0);

  if (shape_cells > empty_cells) return count;

  const board = new Array(h).fill(null).map(() => BigInt('0b0'));
  if (canFitShapes(board, counts)) count++;
  return count;

}, 0);

console.log({ count });

console.log(JSON.stringify(summary(start)));