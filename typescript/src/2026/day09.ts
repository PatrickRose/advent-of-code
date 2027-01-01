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
    pointMatches,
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

function findOtherEnd(board: PointMap<Trace>, point: Point, dir: Direction): Point {
    let position = applyDirectionToPoint(point, dir);
    let trace: Trace | undefined;

    while ((trace = getPoint(position, board)) && trace != '.') {
        const cameFrom = DIRECTIONS_REVERSE[dir];
        dir = DIRECTIONS.find(d => d != cameFrom
            && ALLOWED_IN_DIRECTION[DIRECTIONS_REVERSE[d]].includes(trace!))!;
        position = applyDirectionToPoint(position, dir);
    }

    return position;
}


function calculatePossiblePaths(mainboard: PointMap<Trace>, point: Point, preventLoops: boolean) {
    const sureThings: Direction[] = [];
    let unknowns: Direction[] = [];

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

    if (preventLoops && sureThings.length == 1) {
        const otherEnd = findOtherEnd(mainboard, point, sureThings[0]);
        unknowns = unknowns.filter(
            dir => !pointMatches(applyDirectionToPoint(point, dir), otherEnd)
        );
    }

    const possiblePaths = sureThings.length == 2
        ? sureThings
        : [...sureThings, ...unknowns];

    // In which case, we can take the intersection of the ALLOWED_IN_DIRECTION and remove `.`
    const traces = possiblePaths.reduce(
        (prev, curr): Set<Trace> => prev.intersection(new Set(ALLOWED_IN_DIRECTION[DIRECTIONS_REVERSE[curr]])),
        new Set(TRACES)
    )
    return {possiblePaths, traces};
}

do {
    addedTrace = false;

    forEachPoint(mainboard, (point, char) => {
        if (char != '.') {
            return;
        }

        const {possiblePaths, traces} = calculatePossiblePaths(mainboard, point, false);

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

function calculatePrintCost({x, y}: Point, char: Trace): number {
    const traceCost = COST_TO_PRINT[char];

    const positionFactor = 1 + (x * 1000) + (y);

    return traceCost * positionFactor;
}

function calculateTotalPrintCost(mainboard: PointMap<Trace>) {
    let costToPrint = 0;
    forEachPoint(mainboard, (point, char) => costToPrint += calculatePrintCost(point, char));

    return costToPrint;
}

console.log(`Part 1: ${calculateTotalPrintCost(mainboard)}`);

do {
    addedTrace = false;

    forEachPoint(mainboard, (point, char) => {
        if (char != '.') {
            return;
        }

        const {possiblePaths, traces} = calculatePossiblePaths(mainboard, point, true);

        if (possiblePaths.length == 2 && traces.size == 1) {
            const trace = Array.from(traces)[0];
            setPoint(point, trace, mainboard);
            addedTrace = true;
        }
    })
} while (addedTrace)

console.log(`Part 2: ${calculateTotalPrintCost(mainboard)}`);
