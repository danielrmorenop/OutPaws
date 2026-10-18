import Footer from "@modules/layout/components/footer"

/**
 * OutPaws footer entry point — replaced the starter "Medusa Store" footer (P3.2).
 *
 * Server component (no data to fetch — the footer is static chrome), mirroring
 * `templates/nav/index.tsx`. It renders the client `Footer` wrapper, which picks
 * the zine (homepage) or dossier variant via a path check — the SAME
 * variant-selection approach as the header. See @modules/layout/components/footer.
 */
export default function FooterTemplate() {
  return <Footer />
}
