/**
 * P7 Step 5 — the dossier radio dot (the checkout artboard's ink ring + navy
 * fill), and a small accessibility/interaction correction.
 *
 * The starter drew it with Medusa's `shadow-borders-*` tokens — part of why the
 * live checkout page looked like a different shop from the rest of the site —
 * AND it rendered the dot as `<button role="radio">` inside a control that is
 * already a radio: Headless UI's `Radio`/`Listbox.Option` is the real control, so
 * every freight and payment option row carried a duplicate radio role and a
 * nested interactive element. The audit measured that inner button as a 20×20 tap
 * target, under the 44px floor, on the payment step.
 *
 * So the dot is now what it always was visually: decoration inside the control.
 * It is `aria-hidden`, it is not focusable, and the state hook (`data-state`) is
 * kept because the fill styling keys off it. The `data-testid` prop is kept
 * (default `radio-button`) so anything that queries it still finds the dot — but
 * the thing a thumb or a screen reader actually activates is the option row
 * itself (`delivery-option-radio`), which is a 44px `.ds-opt`.
 */
const Radio = ({
  checked,
  "data-testid": dataTestId,
}: {
  checked: boolean
  "data-testid"?: string
}) => {
  return (
    <span
      aria-hidden="true"
      data-state={checked ? "checked" : "unchecked"}
      className="group pointer-events-none flex h-5 w-5 flex-none items-center justify-center"
      data-testid={dataTestId || "radio-button"}
    >
      <span className="flex h-[1.125rem] w-[1.125rem] items-center justify-center rounded-full border-[1.5px] border-dossier-ink bg-dossier-paper transition-colors group-data-[state=checked]:border-dossier-navy group-data-[state=checked]:bg-dossier-navy">
        {checked && (
          <span className="h-[0.4375rem] w-[0.4375rem] rounded-full bg-dossier-paper" />
        )}
      </span>
    </span>
  )
}

export default Radio
