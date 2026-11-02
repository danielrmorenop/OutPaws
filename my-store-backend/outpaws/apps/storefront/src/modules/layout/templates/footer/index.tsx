import Footer from "@modules/layout/components/footer"

/**
 * OutPaws footer entry point — replaced the starter "Medusa Store" footer (P3.2).
 *
 * Server component (no data to fetch — the footer is static chrome), mirroring
 * `templates/nav/index.tsx`. It renders the client `Footer` wrapper, which is
 * now the single zine footer used on EVERY page (the dossier variant was
 * removed in the P3.2 follow-up). See @modules/layout/components/footer.
 */
export default function FooterTemplate() {
  return <Footer />
}
