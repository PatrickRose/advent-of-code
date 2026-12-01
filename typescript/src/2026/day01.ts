import getInput from "./util/getInput";

const testInputs = {
    example: `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`
}

const input = getInput(testInputs, 1);

const ids = input.split('\n').map(val => Number.parseInt(val, 10));

const counts: Record<number, number> = {};

ids.forEach(val => {
    counts[val] = (counts[val] ?? 0) + 1;
})

const keys = Object.keys(counts).map(val => Number.parseInt(val, 10));

keys.sort((a, b) => {
    const aVal = counts[a];
    const bVal = counts[b];

    return bVal - aVal;
});

const part1 = keys.slice(0, 3).reduce((prev, curr) => prev*curr, 1);
console.log(`Part 1: ${part1}`);

const part2 = keys.slice(-3).reduce((prev, curr) => prev*curr, 1);
console.log(`Part 1: ${part2}`);
