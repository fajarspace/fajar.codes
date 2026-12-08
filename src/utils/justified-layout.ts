export interface LayoutBox {
  left: number
  top: number
  width: number
  height: number
}

export interface JustifiedLayout {
  boxes: LayoutBox[]
  height: number
}

interface JustifiedLayoutOptions {
  /** Available width in whole pixels. */
  width: number
  /** Row height to aim for; actual rows land a little above or below it. */
  targetHeight: number
  /** Space between photos, in whole pixels. */
  gap: number
}

/** A last row that would have to grow beyond this × target stays left-aligned instead of being stretched. */
const MAX_LAST_ROW_STRETCH = 1.5
/** The same limit when the whole set fits in one row: there are no other rows to match, so filling the width wins. */
const MAX_ONLY_ROW_STRETCH = 2.25
/** What leaving the last row ragged costs, on the same scale as `rowCost`. */
const RAGGED_LAST_ROW_COST = 0.3
/** Rows shorter than this × target are never worth considering. */
const MIN_ROW_SHRINK = 0.25

/** Rows shorter than the target cost this much more than equally taller ones, so rows lean towards fewer, bigger photos. */
const SHORT_ROW_PENALTY = 2

/** 0 at the target height, growing with the ratio between the two. */
function rowCost(height: number, targetHeight: number): number {
  const deviation = Math.log(height / targetHeight)
  return deviation ** 2 * (deviation < 0 ? SHORT_ROW_PENALTY : 1)
}

/**
 * Google Photos style rows: photos keep their order and aspect ratio, every row spans the full width
 * and all photos in a row share one height. Row breaks are chosen for the whole set at once, so the
 * rows end up evenly tall instead of leaving whatever is left over to the last one.
 *
 * Every box sits on whole pixels: gaps are identical everywhere and the right edge is flush.
 */
export function justifiedLayout(ratios: number[], { width, targetHeight, gap }: JustifiedLayoutOptions): JustifiedLayout {
  const count = ratios.length
  if (count === 0 || width <= 0) return { boxes: [], height: 0 }

  const isRagged = (start: number, end: number, fullHeight: number) =>
    end === count && fullHeight > targetHeight * (start === 0 ? MAX_ONLY_ROW_STRETCH : MAX_LAST_ROW_STRETCH)

  // best[end] is the cheapest layout of the first `end` photos; rowStart[end] is where its last row begins.
  const best = new Array<number>(count + 1).fill(Infinity)
  const rowStart = new Array<number>(count + 1).fill(0)
  best[0] = 0

  for (let end = 1; end <= count; end++) {
    let ratioSum = 0
    for (let start = end - 1; start >= 0; start--) {
      ratioSum += ratios[start]!
      const height = (width - gap * (end - start - 1)) / ratioSum
      // Adding more photos only makes the row shorter.
      if (start < end - 1 && height < targetHeight * MIN_ROW_SHRINK) break
      const cost = best[start]! + (isRagged(start, end, height) ? RAGGED_LAST_ROW_COST : rowCost(height, targetHeight))
      if (cost < best[end]!) {
        best[end] = cost
        rowStart[end] = start
      }
    }
  }

  const rows: [start: number, end: number][] = []
  for (let end = count; end > 0; end = rowStart[end]!) rows.unshift([rowStart[end]!, end])

  const boxes: LayoutBox[] = []
  let top = 0
  for (const [start, end] of rows) {
    const row = ratios.slice(start, end)
    const fullHeight = (width - gap * (row.length - 1)) / row.reduce((sum, ratio) => sum + ratio, 0)
    const ragged = isRagged(start, end, fullHeight)
    const exactHeight = ragged ? targetHeight : fullHeight
    const height = Math.max(1, Math.round(exactHeight))

    // Round edges rather than widths, so rounding errors never add up across the row.
    let left = 0
    let exactRight = -gap
    row.forEach((ratio, i) => {
      exactRight += gap + ratio * exactHeight
      const right = !ragged && i === row.length - 1 ? width : Math.round(exactRight)
      boxes.push({ left, top, width: right - left, height })
      left = right + gap
    })
    top += height + gap
  }

  return { boxes, height: top - gap }
}
