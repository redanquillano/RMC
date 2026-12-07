/**
 * Roku Management Consulting physical office.
 *
 * Coordinates were verified with the U.S. Census Bureau Geocoder
 * (Public_AR_Current benchmark) for the full street address. No coordinates are
 * estimated or invented. Google Maps is opened only through the explicit links
 * below; this file intentionally contains no embed URL or API key.
 */
export const OFFICE_LOCATION = {
  name: 'Roku Management Consulting, LLC',
  address: {
    street: '6309 Varina Station Dr',
    city: 'Henrico',
    state: 'VA',
    postalCode: '23231',
    country: 'USA',
  },
  formattedAddress: '6309 Varina Station Dr, Henrico, VA 23231, USA',
  coordinates: {
    latitude: 37.491524,
    longitude: -77.380204,
  },
  coordinateSource:
    'U.S. Census Bureau Geocoder, Public_AR_Current benchmark; matched 6309 VARINA STATION DR, HENRICO, VA, 23231.',
  locationUrl:
    'https://www.google.com/maps/search/?api=1&query=Roku+Management+Consulting%2C+LLC%2C+6309+Varina+Station+Dr%2C+Henrico%2C+VA+23231%2C+USA',
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=Roku+Management+Consulting%2C+LLC%2C+6309+Varina+Station+Dr%2C+Henrico%2C+VA+23231%2C+USA',
} as const

export const GOOGLE_MAPS_LOCATION_URL = OFFICE_LOCATION.locationUrl
export const GOOGLE_MAPS_DIRECTIONS_URL = OFFICE_LOCATION.directionsUrl
