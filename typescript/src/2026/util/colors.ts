export const colors = ['r','o','y','g','b','v'] as const;

export type Color = typeof colors[number];

export function isColor(input: unknown): input is Color {
    return typeof input ==='string'
        && colors.includes(input as Color);
}
