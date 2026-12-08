import getInput from "./util/getInput";
import {addPoint, Point, pointToPointString} from "../util/points";
import {init} from "z3-solver";

const testInputs = {
    example: `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`
}

const input = getInput(testInputs, 7);

const positions: Map<string, Placement> = new Map;

type PointPlacement = {
    type: "Point",
    value: Readonly<Point>
};
type RelatedPlacement = {
    type: 'Drift',
    from: string,
    drift: Readonly<Point>,
} | {
    type: 'Between',
    a: string,
    b: string
};
type Placement = RelatedPlacement | PointPlacement;

input.split('\n').map(row => {
    const place = row.match(/^(.+) is at (\d+),(\d+)$/);
    if (place) {
        positions.set(
            place[1],
            {
                type: 'Point',
                value: {
                    x: Number.parseInt(place[2], 10),
                    y: Number.parseInt(place[3], 10)
                }
            }
        );

        return;
    }

    const drift = row.match(/^(.+) is ([-+]?\d+),([-+]?\d+) from (.+)$/);

    if (drift) {
        positions.set(
            drift[1],
            {
                type: 'Drift',
                from: drift[4],
                drift: {
                    x: Number.parseInt(drift[2], 10),
                    y: Number.parseInt(drift[3], 10)
                }
            }
        );

        return;
    }

    const between = row.match(/^(.+) is between (.+) and (.+)$/);

    if (between) {
        positions.set(
            between[1],
            {
                type: 'Between',
                a: between[2],
                b: between[3],
            }
        );

        return;
    }

    throw new Error(`${row} did not match anything`);
});

function resolvePosition(toResolve: string): Point {
    const value = positions.get(toResolve);

    if (value == undefined) {
        throw new Error(`Unknown location ${toResolve}`);
    }

    switch (value.type) {
        case "Point":
            return value.value;

        case "Drift":
            const {drift, from} = value;

            const newDriftValue = addPoint(resolvePosition(from), drift);

            positions.set(toResolve, {type: 'Point', value: newDriftValue})

            return newDriftValue;

        case "Between":
            const {a, b} = value;

            const {x, y} = addPoint(resolvePosition(a), resolvePosition(b));

            const newBetweenValue = {x: x / 2, y: y / 2}

            positions.set(toResolve, {type: 'Point', value: newBetweenValue})

            return newBetweenValue;
        default:
            throw new Error(`Unknown type from ${toResolve}: ${JSON.stringify(value)}`);
    }
}

const shovelPosition = resolvePosition('SHOVEL');

console.log(`Part 1: ${pointToPointString(shovelPosition)}`);


const multiPlacement: Map<string, (RelatedPlacement | PointPlacement)[]> = new Map;

function addRule(position: string, placement: RelatedPlacement | PointPlacement) {
    const existing = multiPlacement.getOrInsert(position, []);

    existing.push(placement);
}

input.split('\n').map(row => {
    const place = row.match(/^(.+) is at (\d+),(\d+)$/);
    if (place) {
        addRule(
            place[1],
            {
                type: 'Point',
                value: {
                    x: Number.parseInt(place[2], 10),
                    y: Number.parseInt(place[3], 10)
                }
            }
        );

        return;
    }

    const drift = row.match(/^(.+) is ([-+]?\d+),([-+]?\d+) from (.+)$/);

    if (drift) {
        addRule(
            drift[1],
            {
                type: 'Drift',
                from: drift[4],
                drift: {
                    x: Number.parseInt(drift[2], 10),
                    y: Number.parseInt(drift[3], 10)
                }
            }
        );

        return;
    }

    const between = row.match(/^(.+) is between (.+) and (.+)$/);

    if (between) {
        addRule(
            between[1],
            {
                type: 'Between',
                a: between[2],
                b: between[3],
            }
        );

        return;
    }
});

// Make z3 solve the full rules
async function part2(): Promise<Point> {
    const {Context} = await init();
    type IntType = ReturnType<typeof Real["const"]>

    const {Solver, isRealVal, Real} = new Context('Main');
    const solver = new Solver();

    const keyMaps: Map<string, [IntType, IntType]> = new Map;

    function getConstants(key: string) {
        return keyMaps
            .getOrInsertComputed(
                key,
                (key) => [
                    Real.const(`${key}x`),
                    Real.const(`${key}y`)
                ]
            );
    }

    for (const [key, rules] of multiPlacement) {
        const [x, y] = getConstants(key);

        for (const rule of rules) {
            switch (rule.type) {
                case "Point":
                    solver.add(x.eq(rule.value.x));
                    solver.add(y.eq(rule.value.y));
                    break;
                case "Drift":
                    const [driftX, driftY] = getConstants(rule.from);

                    solver.add(x.eq(driftX.add(rule.drift.x)));
                    solver.add(y.eq(driftY.add(rule.drift.y)));
                    break;
                case "Between":
                    const [aX, aY] = getConstants(rule.a);
                    const [bX, bY] = getConstants(rule.b);

                    solver.add(x.eq(aX.add(bX).div(2)));
                    solver.add(y.eq(aY.add(bY).div(2)));
                    break;
            }
        }
    }

    const xy = getConstants('X');

    const result = await solver.check();
    if (result != 'sat') {
        throw new Error(`Unsolveable ${result}`);
    }

    const model = solver.model();

    const data = xy.map(val => {
        const result = model.eval(val);
        if (!isRealVal(result)) {
            throw new Error(`Not an int numeral: ${result.sexpr()}`);
        }

        return result.asNumber();
    });

    return {x: data[0], y: data[1]}
}

part2().then(
    (val) => console.log(`Part 2: ${pointToPointString(val)}`)
)
