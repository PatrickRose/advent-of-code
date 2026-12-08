import getInput from "./util/getInput";

const testInputs = {
    example: `Seed: abcde
Password start: 60
Password length: 8`
}

const input = getInput(testInputs, 8);

const values = input.split('\n').map(val => val.split(': ', 2)[1]);

const seed = values[0];
const start = Number.parseInt(values[1]);
const length = Number.parseInt(values[2]);

function getCharacterAtPosition(seed: string, position: number): string {
    if (position >= seed.length) {
        const val = Math.floor((-1 + Math.sqrt(1 + (4*2*(position-seed.length))))/2);
        const check = seed.length + (val*(val+1)) / 2;
        const diff = position - check;
        const drift = (val + 1) - diff;
        const actualval = val + drift -1;
        // This says which "slice" we're in.

        return getCharacterAtPosition(seed, actualval)
    } else {
        return seed[position]
    }
}

function getPassword(seed: string, start: number, length: number): string {
    const password = [];
    let pos = start - 1;

    while(password.length < length) {
        password.push(getCharacterAtPosition(seed, pos));
        pos++
    }

    return password.join('');
}

console.log(`Part 1: ${getPassword(seed, start, length)}`)
console.log(`Part 2: ${getPassword(seed, start+100000000000000, length)}`)
