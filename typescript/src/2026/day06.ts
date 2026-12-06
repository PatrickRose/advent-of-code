import getInput from "./util/getInput";
import {
    addPoint,
    applyDirectionToPoint,
    Direction,
    DIRECTIONS,
    DIRECTIONS_REVERSE,
    getAdjacentPoints,
    getPoint,
    Point,
    PointMap,
    pointStringToPoint,
    pointToPointString,
    setPoint,
    subtractPoint
} from "../util/points";

const testInputs = {
    example: `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`
}

const input = getInput(testInputs, 6);

const wireConnections = new Map<string, string[]>;

function addConnection(from: string, to: string) {
    const links = wireConnections.getOrInsert(from, []);
    links.push(to);
}

input.split('\n').forEach(row => {
    const [from, to] = row.split('-', 2);
    to.split(',').forEach(to => {
        addConnection(from, to);
        addConnection(to, from);
    });
});

// Validate that the connections work as we expect
const squareSideLength = Math.sqrt(wireConnections.size);

function buildMap(
    starter: string,
    next: string,
    order: [Direction, Direction]
): [Map<string, Point>, PointMap<string>] {
    const placed: Map<string, Point> = new Map;
    const pointMap: PointMap<string> = new Map;

    function placeInMap(point: Point, wire: string) {
        placed.set(wire, {...point});
        setPoint(point, wire, pointMap);
    }

    placeInMap({x: 0, y: 0}, starter);

    function buildEdge(startWire: string, initialPoint: Point, nextPointFunction: (prev: Readonly<Point>) => Point, initialCorner: string): [string, Point] {
        let point = initialPoint;
        let next = startWire;

        while (true) {
            point = nextPointFunction(point);

            placeInMap(point, next);

            const options = wireConnections.getOrInsert(next, []);
            // Now find the next

            for (const option of options) {
                const connCountForNext = wireConnections.getOrInsert(option, []).length;

                if (connCountForNext == 4) {
                    // Definitely not this one
                    continue;
                }

                if (connCountForNext == 3) {
                    if (placed.has(option)) {
                        // already placed
                        continue;
                    }

                    // It's a 3 that hasn't been placed, so we must continue
                    next = option;
                    break;
                }

                if (connCountForNext == 2) {
                    // Make sure it's not the start corner
                    if (option == initialCorner) {
                        continue;
                    }

                    // Then we've found the corner
                    point = nextPointFunction(point);
                    placeInMap(point, option);
                    return [option, point];
                }

            }
        }
    }

    const [corner1, corner1Pos] = buildEdge(next, {
        x: 0,
        y: 0
    }, (point) => applyDirectionToPoint(point, order[0]), starter);

    // Now, one of corner1 options will not be placed - so we can run `buildEdge` for the other one
    const nextEdge1 = wireConnections.getOrInsert(corner1, []).filter(val => !placed.has(val));
    const [corner2, corner2Pos] = buildEdge(nextEdge1[0], corner1Pos, (point) => applyDirectionToPoint(point, order[1]), corner1);

    // Same for corner 2
    const nextEdge2 = wireConnections.getOrInsert(corner2, []).filter(val => !placed.has(val));
    const [corner3, corner3Pos] = buildEdge(nextEdge2[0], corner2Pos, (point) => applyDirectionToPoint(point, DIRECTIONS_REVERSE[order[0]]), corner2);

    // Finally, corner 3
    const nextEdge3 = wireConnections.getOrInsert(corner3, []).filter(val => !placed.has(val));
    buildEdge(nextEdge3[0], corner3Pos, (point) => applyDirectionToPoint(point, DIRECTIONS_REVERSE[order[1]]), corner3);

    // Now, keep iterating through the wires until everything is places
    while ([...wireConnections.keys()].some(key => !placed.has(key))) {
        for (const key of [...wireConnections.keys()].filter(key => !placed.has(key))) {
            const placedNeighbours = wireConnections.getOrInsert(key, []).filter(key => placed.has(key));

            if (placedNeighbours.length < 2) {
                // We can't place it
                continue;
            }

            const positions: Point[] = placedNeighbours.map((val): Point[] => {
                const position = placed.get(val);

                if (position === undefined) {
                    throw new Error('Cannot happen');
                }

                return getAdjacentPoints(position.x, position.y, false);
            }).reduce((prev, curr) => {
                return [...new Set(prev.map(pointToPointString))
                    .intersection(new Set(curr.map(pointToPointString)))].map(pointStringToPoint)
                    .filter((point) => getPoint(point, pointMap) === undefined)
            });

            if (positions.length == 1) {
                placeInMap(positions[0], key)
            } else {
                console.log({
                    positions,
                    placedNeighbours,
                    neighbourPos: placedNeighbours.map((i) => {
                        const point = placed.get(i);

                        if (point === undefined) {
                            throw new Error(`Should not happen, ${i} must be placed but isn't`);
                        }

                        return [i, pointToPointString(point)]
                    })
                })
                throw new Error('Have more than one option?');
            }
        }
    }

    return [placed, pointMap]
}

function part1(): string {
    const starter = [...wireConnections.entries()]
        .filter(([_, val]) => val.length == 2)
        .map(([key]) => key)[0];

    // Build the edges, just go in one direction
    const next = wireConnections.getOrInsert(starter, [])[0];

    const [_, pointMap] = buildMap(starter, next, ['south', 'east']);

    const point = getPoint({x: (squareSideLength - 1) / 2, y: (squareSideLength - 1) / 2}, pointMap);

    if (point === undefined) {
        throw new Error('Should not happen, the midpoint should be set');
    }

    return point;
}

console.log(`Part 1: ${part1()}`);

type Placement = [string, Point];

const positionDiffs: [Placement, Placement, Placement] = input == testInputs.example
    ? [
        ['1', {x: 11, y: 20}],
        ['2', {x: 10, y: 22}],
        ['3', {x: 12, y: 20}],
    ]
    : [
        ['1', {x: 47, y: 30}],
        ['2', {x: 29, y: 59}],
        ['3', {x: 56, y: 35}],
    ];

const target = input == testInputs.example ? '7' : '2026';

const ALL_ORDERS: [Direction, Direction][] = [];

DIRECTIONS.forEach(first => {
    DIRECTIONS
        .filter((second) => first != second && DIRECTIONS_REVERSE[first] != second)
        .forEach((second) => {
        ALL_ORDERS.push([first, second])
    })
})

function part2(): string {
    for (const starter of [...wireConnections.entries()]
        .filter(([_, val]) => val.length == 2)
        .map(([key]) => key)) {
        for (const next of wireConnections.getOrInsert(starter, [])) {
            for (const orders of ALL_ORDERS) {
                const [placed, _] = buildMap(starter, next, orders);

                // If this was the right orientation, then each of the positionDiffs will have the same "drift"
                const drift = positionDiffs.map(([wire, position]) => {
                    const wirePos = placed.get(wire);

                    if (wirePos === undefined) {
                        throw new Error(`${wire} should have been placed`);
                    }

                    return subtractPoint(position, wirePos)
                });

                const asStr = drift.map(pointToPointString);

                if (asStr[0] == asStr[1] && asStr[1] == asStr[2]) {
                    const targetPos = placed.get(target);

                    if (targetPos === undefined) {
                        throw new Error(`${target} should have been placed`);
                    }

                    return pointToPointString(addPoint(drift[0], targetPos));
                }
            }
        }
    }

    throw new Error('Did not find solution');
}

console.log(`Part 2: ${part2()}`);
