/** The SI140A demonstration uses integer fen. Reserve one per person, then
 * draw up to twice the mean of the still available pool. The last draw is
 * the remainder, so a single demonstration always adds up to 60 yuan.
 */
export function splitGift(random: () => number = Math.random): number[] {
  const people = 15;
  let remaining = 6000 - people;
  return Array.from({length: people}, (_, i) => {
    const left = people - i;
    const ceiling = Math.floor(2 * remaining / left);
    const extra = left === 1 ? remaining : Math.floor(random() * (ceiling + 1));
    remaining -= extra;
    return 1 + extra;
  });
}
