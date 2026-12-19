/**
 * P7 Step 5 — the dossier error line. The starter rendered form errors in
 * `text-rose-500 text-small-regular`; 13px is the floor, so this lands at 13px
 * mono in the design's stamp red, and it keeps the 1px-underline treatment the
 * artboard uses for a rejected field.
 */
const ErrorMessage = ({
  error,
  "data-testid": dataTestid,
}: {
  error?: string | null
  "data-testid"?: string
}) => {
  if (!error) {
    return null
  }

  return (
    <div
      className="pt-2 font-plex text-[0.8125rem] font-medium leading-[1.5] text-dossier-stamp"
      role="alert"
      data-testid={dataTestid}
    >
      <span>{error}</span>
    </div>
  )
}

export default ErrorMessage
