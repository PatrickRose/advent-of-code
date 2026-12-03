import getInput from "./util/getInput";
import {forEachPoint, forEachPointInStr, getPoint, Point, PointMap, setPoint} from "../util/points";
import {getMaxXAndYFromStr} from "../util/getMaxXAndYFromStr";

const testInputs = {
    bigExample: `#...#
.....
.....
.....
#...#`,
    messyExample: `#.###
.##.#
##.##
.#.#.
.##.#`,
    overlappingExample: `#...#..
.......
..#...#
.......
#...#..
.......
..#...#`,
    fiveSquare: `#.#.#
.....
#.#.#
.....
#.#.#`,
    thirtySquare: `#####
#####
#####
#####
#####`,
    oneRotated: `.#...
....#
.....
#....
...#.`,
    sixRotated: `..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`,
    fiveRotated: `#.###
.##.#
##.##
.#.#.
.##.#`,
    oneNineSixRotated: `#######
#######
#######
#######
#######
#######
#######`
}

const input = getInput(testInputs, 3);

const {maxX, maxY} = getMaxXAndYFromStr(input);

const pointMap: PointMap<boolean> = new Map;

forEachPointInStr(input, (point, char) => {
    if (char == '#') {
        setPoint(point, true, pointMap);
    }
});

function getSquareCorners(point: Point, distance: number): [Point, Point, Point, Point] {
    return [
        {...point},
        {x: point.x, y: point.y + distance},
        {x: point.x + distance, y: point.y},
        {x: point.x + distance, y: point.y + distance},
    ];
}

function getRotatedSquareCorners(point: Point, firstCorner: Point): [Point, Point, Point, Point] {
    const difference = {
        x: firstCorner.x - point.x,
        y: firstCorner.y - point.y,
    }

    const thirdCorner: Point = {
        x: firstCorner.x - difference.y,
        y: firstCorner.y + difference.x
    }

    const fourthCorner: Point = {
        x: thirdCorner.x - difference.x,
        y: thirdCorner.y - difference.y
    }

    return [
        {...point},
        {...firstCorner},
        thirdCorner,
        fourthCorner
    ]
}

let count = 0;
let rotatedCount = 0;

forEachPoint(pointMap, (point) => {
    let distance = 1;
    while (point.x + distance < maxX) {
        if (getSquareCorners(point, distance).every((point) => getPoint(point, pointMap))) {
            count++
        }
        distance++;
    }

    forEachPoint(pointMap, (secondPoint) => {
        if (secondPoint.x <= point.x) {
            return;
        }
        if (secondPoint.y < point.y) {
            return;
        }

        if (getRotatedSquareCorners(point, secondPoint).every((point) => getPoint(point, pointMap))) {
            rotatedCount++;
        }
    })
})

console.log(`Part 1: ${count}`);
console.log(`Part 2: ${rotatedCount}`);
