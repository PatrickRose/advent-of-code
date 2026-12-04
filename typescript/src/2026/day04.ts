import getInput from "./util/getInput";
import {isColor} from "./util/colors";
import {mappedAccumulator} from "../util/accumulator";

const testInputs = {
    example: `rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???`,
    partTwo: `rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r`
}

const input = getInput(testInputs, 4);

const barcodes = input.split('\n');

function findShortestInstruction(barcode: string): number {
    if (barcode.split('').filter(isColor).length < 2) {
        return 1;
    }

    let length = 0;

    while (true) {
        length++;
        const buckets: Set<string>[] = [];
        while (buckets.length < length) {
            buckets.push(new Set);
        }

        barcode.split('').forEach((val, index) => {
            if (val == '?') {
                return;
            }

            const bucketNo = index % length;

            buckets[bucketNo].add(val);
        });

        if (buckets.every(val => val.size <= 1)) {
            return length;
        }
    }
}

const part1 = mappedAccumulator(barcodes, (val) => findShortestInstruction(val));

console.log(`Part 1: ${part1}`)

const part2 = findShortestInstruction(barcodes.join(''));

console.log(`Part 2: ${part2}`);
