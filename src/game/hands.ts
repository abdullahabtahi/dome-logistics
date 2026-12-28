/** Clicking a thing that has a choice to make moves it to the next option. */
export const nextOf = <T,>(options: readonly T[], now: T | undefined | null): T => options[(options.findIndex((one) => one === now) + 1) % options.length]!
/** Adds something to a selection, or takes it out again. */
export const toggle = <T,>(all: readonly T[], one: T): readonly T[] => (all.includes(one) ? all.filter((other) => other !== one) : [...all, one])
