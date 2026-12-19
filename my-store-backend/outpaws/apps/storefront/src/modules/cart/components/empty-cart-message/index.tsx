import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * P7 Step 5 — the empty bag, in the dossier skin. The starter printed "Cart" as
 * a 24px heading with 48 of top and bottom padding inside an invisible white box;
 * the artboard's empty state is a filed-card that says what the page is for and
 * points at the archive. Type is on the P7 ramp (H1 40px on phone, 16px prose).
 */
const EmptyCartMessage = () => {
  return (
    <div
      className="ds-card flex flex-col items-start gap-4 small:p-7"
      data-testid="empty-cart-message"
    >
      <span className="ds-label !mb-0">Evidence bag / 0 items in custody</span>
      <h1 className="font-stencil text-[2.5rem] leading-[1.05] tracking-[0.01em] sm:text-[3.5rem] small:text-[6rem]">
        EMPTY LOCKER
      </h1>
      <p className="max-w-[34rem] font-plex text-base leading-[1.7] text-dossier-ink">
        Nothing is being held. Case files are filed in the archive; add one and it
        shows up here, under its case number, until the custody transfer is
        executed.
      </p>
      <LocalizedClientLink
        href="/store"
        className="kw kw--form mt-1 max-w-[22rem]"
        data-testid="empty-cart-link"
      >
        <span className="kc">
          <span className="kt">OPEN THE ARCHIVE</span>
          <span className="ks whitespace-nowrap">ALL CASE FILES</span>
        </span>
      </LocalizedClientLink>
    </div>
  )
}

export default EmptyCartMessage
