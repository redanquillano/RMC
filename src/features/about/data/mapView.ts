/**
 * Shared flat-map view math.
 *
 * Kept separate from `worldMapData.ts` so the interactive client island can
 * calculate zoom frames without bundling the Natural Earth and U.S. Census
 * source geometry or the projection library.
 */

export const MAP_VIEWBOX = { x: 0, y: 0, width: 1000, height: 620 } as const
export const MAP_ASPECT_RATIO = MAP_VIEWBOX.width / MAP_VIEWBOX.height

export type MapViewBox = {
  x: number
  y: number
  width: number
  height: number
}

export type MapBounds = {
  x0: number
  y0: number
  x1: number
  y1: number
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

/** Fit a projected geographic bounds to the map's fixed aspect ratio. */
export function getMapViewForBounds(bounds: MapBounds, padding = 18): MapViewBox {
  const contentWidth = Math.max(bounds.x1 - bounds.x0, 1) + padding * 2
  const contentHeight = Math.max(bounds.y1 - bounds.y0, 1) + padding * 2
  const viewWidth = Math.min(
    Math.max(contentWidth, contentHeight * MAP_ASPECT_RATIO),
    MAP_VIEWBOX.width
  )
  const viewHeight = viewWidth / MAP_ASPECT_RATIO
  const centerX = (bounds.x0 + bounds.x1) / 2
  const centerY = (bounds.y0 + bounds.y1) / 2

  return {
    x: clamp(centerX - viewWidth / 2, MAP_VIEWBOX.x, MAP_VIEWBOX.x + MAP_VIEWBOX.width - viewWidth),
    y: clamp(
      centerY - viewHeight / 2,
      MAP_VIEWBOX.y,
      MAP_VIEWBOX.y + MAP_VIEWBOX.height - viewHeight
    ),
    width: viewWidth,
    height: viewHeight,
  }
}
