// Map the radius of the circle to its physical drops. The breaks begin halfway
// between adjacent drops. The first fault is the bank in the composition study.
export const tracks = [.483, .965]
const stations = [0, ...tracks]
export const drops = tracks.flatMap((_, span) => Array.from({length:13}, (_,j) =>
  stations[span] + .037 + (stations[span+1]-stations[span]-.074)*j/12
))
export const banks = [
  [.58, .762],
  [.682, .865],
  [.539, .686]
]
export const closed = (r, bank) => r >= bank[0] && r < bank[1]

