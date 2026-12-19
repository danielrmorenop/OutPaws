import { Checkbox, Label } from "@modules/common/components/ui"
import React, { useId } from "react"

type CheckboxProps = {
  checked?: boolean
  onChange?: () => void
  label: string
  name?: string
  "data-testid"?: string
}

/**
 * P7 Step 5 — the checkbox row, themed and lifted to the interaction floor.
 *
 * The audit measured the "Billing address same as shipping address" row on
 * `/us/checkout` at 16px tall: the label sat next to a 16px box with no padding,
 * so the whole row was one small target. `.ds-check` (globals.css) makes the row
 * itself 44px and the box 18px, and the id is now `useId()` — the starter
 * hardcoded `id="checkbox"`, so any page with two of these (the address step has
 * the checkbox plus the saved-address select) had a duplicate-id label pointing
 * at the first one.
 */
const CheckboxWithLabel: React.FC<CheckboxProps> = ({
  checked = true,
  onChange,
  label,
  name,
  "data-testid": dataTestId,
}) => {
  const id = useId()

  return (
    <div className="ds-check">
      <Checkbox
        id={id}
        role="checkbox"
        checked={checked}
        readOnly
        aria-checked={checked}
        onClick={onChange}
        name={name}
        data-testid={dataTestId}
      />
      <Label
        htmlFor={id}
        className="!font-plex !text-[0.9375rem] !font-medium !normal-case !tracking-normal text-dossier-ink"
      >
        {label}
      </Label>
    </div>
  )
}

export default CheckboxWithLabel
