import { ChevronDown } from "@medusajs/icons"
import { clx } from "@modules/common/components/ui"
import {
  SelectHTMLAttributes,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react"

export type NativeSelectProps = {
  placeholder?: string
  label?: string
  errors?: Record<string, unknown>
  touched?: Record<string, unknown>
} & SelectHTMLAttributes<HTMLSelectElement>

/**
 * P7 Step 5 — the dossier select (`.ds-label` + `.fld` in globals.css).
 *
 * This file is the reason the checkout page scrolled sideways. The starter drew
 * the field as `flex` + a `flex-1` `<select>` with `appearance-none` but never
 * `min-width: 0`, so the longest `<option>` label ("United States of America",
 * or any of the 49 state names) set a min-content floor the flex child could not
 * shrink below. Measured on the live build: `/us/checkout` was **409px wide at a
 * 320px and at a 390px phone** — the only page on the site that overflowed, and
 * the money page. `select.fld` carries both halves of the fix.
 *
 * `label` is new and optional: the starter had no label on a select at all (the
 * placeholder did double duty), so the phone form had unlabeled dropdowns.
 */
const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(
  (
    {
      placeholder = "Select...",
      label,
      defaultValue,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const innerRef = useRef<HTMLSelectElement>(null)
    const [isPlaceholder, setIsPlaceholder] = useState(false)

    useImperativeHandle<HTMLSelectElement | null, HTMLSelectElement | null>(
      ref,
      () => innerRef.current
    )

    useEffect(() => {
      if (innerRef.current && innerRef.current.value === "") {
        setIsPlaceholder(true)
      } else {
        setIsPlaceholder(false)
      }
    }, [innerRef.current?.value])

    return (
      <div className="flex w-full min-w-0 flex-col">
        {label && (
          <label htmlFor={props.name} className="ds-label">
            {label}
            {props.required && (
              <span aria-hidden="true" className="text-dossier-stamp">
                {" "}
                *
              </span>
            )}
          </label>
        )}
        <div className="relative flex w-full min-w-0 items-center">
          <select
            id={props.name}
            ref={innerRef}
            defaultValue={defaultValue}
            {...props}
            className={clx("fld pr-9", isPlaceholder && "text-dossier-ink-soft", className)}
          >
            <option disabled value="">
              {placeholder}
            </option>
            {children}
          </select>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-dossier-ink-soft"
          >
            <ChevronDown />
          </span>
        </div>
      </div>
    )
  }
)

NativeSelect.displayName = "NativeSelect"

export default NativeSelect
