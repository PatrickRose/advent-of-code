import getInput from "./util/getInput";
import {accumulator} from "../util/accumulator";

const testInputs = {
    example: `[9] [*9] [/2] [1->9] [oct] [bksp]`
}

const input = getInput(testInputs, 5);

type Button = {
    type: 'Append',
    value: number
} | {
    type: 'Multiply',
    value: number
} | {
    type: 'Divide',
    value: number
} | {
    type: 'Replace',
    from: string,
    to: string
} | {
    type: 'Octal',
} | {
    type: 'Backspace'
}

const buttons: Button[] = input.split(' ').map((val): Button => {
    if (val == '[bksp]') {
        return {
            type: 'Backspace'
        }
    }

    if (val == '[oct]') {
        return {
            type: 'Octal'
        }
    }

    const digitMatch = val.match(/^\[(\d+)]$/);

    if (digitMatch) {
        return {
            type: 'Append',
            value: Number.parseInt(digitMatch[1], 10)
        }
    }

    const divideMatch = val.match(/^\[([*/])(\d+)]$/);

    if (divideMatch) {
        return {
            type: divideMatch[1] == '/' ? 'Divide' : 'Multiply',
            value: Number.parseInt(divideMatch[2], 10)
        }
    }

    const replaceMatch = val.match(/^\[(\d)->(\d)]$/);

    if (replaceMatch) {
        return {
            type: "Replace",
            from: replaceMatch[1],
            to: replaceMatch[2],
        }
    }

    throw new Error(`Unknown button ${val}`);
});

function applyButton(button: Button, input: number): number {
    switch (button.type) {
        case "Octal":
            let power = 0;
            while (8 ** power < input) {
                power++;
            }

            let result = 0;
            let work = input;

            while (power >= 0) {
                const powerVal = 8 ** power;
                const quotient = Math.floor(work / powerVal);
                work = work % powerVal;
                result = (result * 10) + quotient;
                power--;
            }

            return result;
        case "Append":
            if (input == 0) {
                return button.value
            }

            return input * 10 + button.value;
        case "Multiply":
            return input * button.value;
        case "Divide":
            return Math.floor(input / button.value);
        case "Replace":
            return Number.parseInt(`${input}`.replaceAll(button.from, button.to), 10)
        case "Backspace":
            return Math.floor(input / 10);
    }
}

function tryButtons(currVal: number = 0, numbersPressed: Button[] = []): Set<number> {
    const toReturn: Set<number> = new Set;

    toReturn.add(currVal);

    if (numbersPressed.length == 3) {
        return toReturn;
    }

    return buttons.reduce((prev, button) => {
        return prev.union(tryButtons(applyButton(button, currVal), [...numbersPressed, button]))
    }, toReturn);
}

const values = tryButtons();

console.log(`Part 1: ${accumulator(Array.from(values))}`);

const numbersToCheck: number[] = [0];
const reachedNumbers: Set<number> = new Set;

while (numbersToCheck.length > 0) {
    const number = numbersToCheck.pop();

    if (number === undefined) {
        break;
    }

    buttons.forEach(button => {
        const newNumber = applyButton(button, number);

        if (newNumber > 9999) {
            // The button, she does nothing
            return;
        }

        if (!reachedNumbers.has(newNumber)) {
            reachedNumbers.add(newNumber);
            numbersToCheck.push(newNumber);
        }
    })
}

console.log(`Part 2: ${accumulator(Array.from(reachedNumbers))}`);
