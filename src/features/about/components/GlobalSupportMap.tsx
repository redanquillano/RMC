import { getWorldMapData } from '../data/worldMapData'
import { GlobalSupportMapClient } from './GlobalSupportMapClient'

/**
 * Server entry point for the combined coverage and headquarters map.
 *
 * Natural Earth country geometry and U.S. Census state geometry are projected
 * on the server. Only the interactive map island and its location directory are
 * hydrated in the browser.
 */
export function GlobalSupportMap() {
  const data = getWorldMapData()

  return <GlobalSupportMapClient data={data} />
}
