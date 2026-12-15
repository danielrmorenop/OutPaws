/**
 * The states OutPaws ships to, as lower-case code plus display name.
 *
 * Keep this list in sync with the backend shipping zones
 * (apps/backend/src/scripts/apply-outpaws-shipping.ts). Two facts tie them
 * together:
 *
 * - Medusa matches the cart's `shipping_address.province` string directly
 *   against `geo_zone.province_code`, which holds the lower-case ISO 3166-2
 *   code. A customer who types "Ohio" matches nothing and sees no shipping
 *   options, so this field is a dropdown submitting codes, not a text box.
 * - Only the 48 contiguous states plus DC are served. Alaska, Hawaii, PR and
 *   the territories are deliberately absent: for those addresses the store
 *   offers no shipping method, and this list is what tells the customer why.
 */
export const US_SHIPPING_STATES: { code: string; name: string }[] = [
  { code: "al", name: "Alabama" },
  { code: "az", name: "Arizona" },
  { code: "ar", name: "Arkansas" },
  { code: "ca", name: "California" },
  { code: "co", name: "Colorado" },
  { code: "ct", name: "Connecticut" },
  { code: "de", name: "Delaware" },
  { code: "dc", name: "District of Columbia" },
  { code: "fl", name: "Florida" },
  { code: "ga", name: "Georgia" },
  { code: "id", name: "Idaho" },
  { code: "il", name: "Illinois" },
  { code: "in", name: "Indiana" },
  { code: "ia", name: "Iowa" },
  { code: "ks", name: "Kansas" },
  { code: "ky", name: "Kentucky" },
  { code: "la", name: "Louisiana" },
  { code: "me", name: "Maine" },
  { code: "md", name: "Maryland" },
  { code: "ma", name: "Massachusetts" },
  { code: "mi", name: "Michigan" },
  { code: "mn", name: "Minnesota" },
  { code: "ms", name: "Mississippi" },
  { code: "mo", name: "Missouri" },
  { code: "mt", name: "Montana" },
  { code: "ne", name: "Nebraska" },
  { code: "nv", name: "Nevada" },
  { code: "nh", name: "New Hampshire" },
  { code: "nj", name: "New Jersey" },
  { code: "nm", name: "New Mexico" },
  { code: "ny", name: "New York" },
  { code: "nc", name: "North Carolina" },
  { code: "nd", name: "North Dakota" },
  { code: "oh", name: "Ohio" },
  { code: "ok", name: "Oklahoma" },
  { code: "or", name: "Oregon" },
  { code: "pa", name: "Pennsylvania" },
  { code: "ri", name: "Rhode Island" },
  { code: "sc", name: "South Carolina" },
  { code: "sd", name: "South Dakota" },
  { code: "tn", name: "Tennessee" },
  { code: "tx", name: "Texas" },
  { code: "ut", name: "Utah" },
  { code: "vt", name: "Vermont" },
  { code: "va", name: "Virginia" },
  { code: "wa", name: "Washington" },
  { code: "wv", name: "West Virginia" },
  { code: "wi", name: "Wisconsin" },
  { code: "wy", name: "Wyoming" },
]

/** Turn a stored province code back into a name for display ("oh" -> "Ohio"). */
export const stateLabel = (province?: string | null) => {
  if (!province) {
    return ""
  }

  return US_SHIPPING_STATES.find((state) => state.code === province.toLowerCase())?.name || province
}
