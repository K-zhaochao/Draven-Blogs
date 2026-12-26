/** Normalize explicit negative positions before clipping. An omitted reverse stop
 * stays at -1, whereas an explicit -1 refers to the last item in the sequence. */
export function sliceIndexes(length: number, start: number | null, stop: number | null, step: number) {
  if (!step) throw new RangeError('步长不能为零')
  const min = step > 0 ? 0 : -1
  const max = min + length
  const bound = (value: number | null, fallback: number) => value === null
    ? fallback
    : Math.min(max, Math.max(min, value < 0 ? length + value : value))
  const from = bound(start, step > 0 ? min : max)
  const to = bound(stop, step > 0 ? max : min)
  const result: number[] = []
  for (let i = from; step > 0 ? i < to : i > to; i += step) result.push(i)
  return result
}
