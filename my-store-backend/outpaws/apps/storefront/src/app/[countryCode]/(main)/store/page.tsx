import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getRegion } from "@lib/data/regions"
import StoreTemplate from "@modules/store/templates"

export const metadata: Metadata = {
  title: "The Archive | OutPaws",
  description:
    "Every file in the evidence locker — some still at large, some confiscated.",
}

export default async function StorePage(props: {
  params: Promise<{ countryCode: string }>
  // P7 Step 4 — `/us/store` is server-rendered (`ƒ` in the build output), so it
  // can read its own query string: `?folder=` / `?sort=` seed the archive
  // before the first paint instead of a beat after hydration.
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { countryCode } = await props.params
  const searchParams = await props.searchParams
  const region = await getRegion(countryCode)

  if (!region) {
    notFound()
  }

  return <StoreTemplate countryCode={countryCode} searchParams={searchParams} />
}
