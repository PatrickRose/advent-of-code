import getInput from "./util/getInput";
import {accumulator, mappedAccumulator} from "../util/accumulator";
import {run} from "node:test";

const testInputs = {
    16: "obbvb",
    11: "roygbv",
    30: "vbgyor",
    35: "vvvvvv",
    32: "rybryb",
    33: "vrvbvg",
}

const input = getInput(testInputs, 2);

const colors = ['r','o','y','g','b','v'] as const;

type Color = typeof colors[number];

function isColor(input: unknown): input is Color {
    return typeof input ==='string'
        && colors.includes(input as Color);
}

const program = input.split('').filter(isColor);

function moveToColor(a: Color, b: Color): number {
    const aPos = colors.indexOf(a);
    const bPos = colors.indexOf(b);

    if (aPos < bPos) {
        return bPos - aPos;
    }

    return bPos + (colors.length - aPos);
}

function runProgram(program: Color[]): number {
    return mappedAccumulator(program, (val, index) => {
        const prev: Color = index == 0 ? 'r' : program[index - 1];

        return moveToColor(prev, val);
    })
}

const part1 = runProgram(program);

console.log(`Part 1: ${part1}`);

function makeLongestProgram(input: Color[]): Color[] {
    const toReturn: Color[] = [];

    const counts: Record<Color, number> = {
        b: 0, g: 0, o: 0, r: 0, v: 0, y: 0
    }

    input.forEach(val => counts[val]++);

    let position: Color = 'r';

    while(accumulator(Object.values(counts)) > 0) {
        // The longest distance will always be to use the same position
        const nextPosition = colors.reduce((prev, curr) => {
            if (counts[prev] == 0) {
                return curr;
            }

            if (counts[curr] == 0) {
                return prev;
            }

            return moveToColor(position, prev) > moveToColor(position, curr) ? prev : curr
        });

        toReturn.push(nextPosition);
        position = nextPosition;
        counts[nextPosition]--;
    }

    return toReturn;
}

const part2 = runProgram(makeLongestProgram(program));

console.log(`Part 2: ${part2}`);
