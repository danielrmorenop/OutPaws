import SkeletonOrderConfirmedHeader from "@modules/skeletons/components/skeleton-order-confirmed-header"
import SkeletonOrderInformation from "@modules/skeletons/components/skeleton-order-information"
import SkeletonOrderItems from "@modules/skeletons/components/skeleton-order-items"

/* P7 Step 8 — this file owns the order-completed loading height, so its
   100vh joins the Step 8 dvh sweep like the template's. The flash background
   was the starter gray; the page it precedes is dossier paper with a card,
   so the skeleton matches that (the inner blocks keep the starter colors —
   the skeleton sub-components belong to no file in this set). */
const SkeletonOrderConfirmed = () => {
  return (
    <div className="bg-dossier-paper py-6 min-h-[calc(100dvh-64px)] animate-pulse">
      <div className="content-container flex justify-center">
        <div className="max-w-4xl h-full bg-dossier-card small:bg-white w-full p-10">
          <SkeletonOrderConfirmedHeader />

          <SkeletonOrderItems />

          <SkeletonOrderInformation />
        </div>
      </div>
    </div>
  )
}

export default SkeletonOrderConfirmed