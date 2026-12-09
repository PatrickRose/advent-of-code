import getInput from "./util/getInput";
import {
    applyDirectionToPoint,
    Direction,
    DIRECTIONS,
    DIRECTIONS_REVERSE,
    forEachPoint,
    forEachPointInStr,
    getPoint,
    Point,
    PointMap,
    setPoint
} from "../util/points";

const testInputs = {
    calculationExample: `...#..
......
F...F.
L..7..
......
...#..`,
    smallExample: `F-7
|#|
L-J`,
    largeExample: `F7F-.....7
|||F..|L..
..||FJL-..
...LJF-..J
L..7#L..-7
F..JF-.F7|
|F7#L..|||
|||F...JLJ
||||..---7
LJLJL----J`,
    sample: `....
.F7.
....`
}

const input = getInput(testInputs, 9);

const TRACES = ['#', '.', '|', '-', 'F', '7', 'L', 'J'] as const;

type Trace = typeof TRACES[number];

const mainboard: PointMap<Trace> = new Map;

forEachPointInStr(input, (point, char) => {
    if (TRACES.includes(char as Trace)) {
        setPoint(point, char, mainboard)
    }
});

let addedTrace: boolean;

const ALLOWED_IN_DIRECTION: Record<Direction, Trace[]> = {
    east: ['-', '7', 'J'],
    north: ['|', 'F', '7'],
    west: ['-', 'L', 'F'],
    south: ['|', 'L', 'J'],
} as const;

do {
    addedTrace = false;

    forEachPoint(mainboard, (point, char) => {
        if (char != '.') {
            return;
        }

        const sureThings: Direction[] = [];
        const unknowns: Direction[] = [];

        for (const direction of DIRECTIONS) {
            const trace = getPoint(applyDirectionToPoint(point, direction), mainboard);
            if (!trace) {
                continue;
            }

            if (ALLOWED_IN_DIRECTION[direction].includes(trace)) {
                sureThings.push(direction)
            } else if (trace == '.') {
                unknowns.push(direction)
            }
        }

        const possiblePaths = sureThings.length == 2
            ? sureThings
            : [...sureThings, ...unknowns];

        // In which case, we can take the intersection of the ALLOWED_IN_DIRECTION and remove `.`
        const traces = possiblePaths.reduce(
            (prev, curr): Set<Trace> => prev.intersection(new Set(ALLOWED_IN_DIRECTION[DIRECTIONS_REVERSE[curr]])),
            new Set(TRACES)
        )

        if (possiblePaths.length == 2 && traces.size == 1) {
            const trace = Array.from(traces)[0];
            setPoint(point, trace, mainboard);
            addedTrace = true;
        }
    })
} while (addedTrace)

const COST_TO_PRINT: Record<Trace, number> = {
    "#": 0,
    ".": 0,
    "|": 2,
    "-": 3,
    F: 5,
    "7": 7,
    L: 11,
    J: 13,
}

let costToPrint = 0;

function calculatePrintCost({x, y}: Point, char: Trace): number {
    const traceCost = COST_TO_PRINT[char];

    const positionFactor = 1 + (x * 1000) + (y);

    return traceCost * positionFactor;
}

forEachPoint(mainboard, (point, char) => costToPrint += calculatePrintCost(point, char));

console.log(`Part 1: ${costToPrint}`);

