// Expand a keyed Living Timeline sample within one plate or cam winding.
export function stream(seed) {
  let a = seed | 1
  return function () {
    a ^= a << 13
    a ^= a >>> 17
    a ^= a << 5
    return (a >>> 0) / 4294967296
  }
}
