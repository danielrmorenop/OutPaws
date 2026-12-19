import { Label, clx } from "@modules/common/components/ui"
import React, { useEffect, useImperativeHandle, useState } from "react"

import Eye from "@modules/common/icons/eye"
import EyeOff from "@modules/common/icons/eye-off"

type InputProps = Omit<
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
  "placeholder"
> & {
  label: string
  errors?: Record<string, unknown>
  touched?: Record<string, unknown>
  name: string
  topLabel?: string
}

/**
 * P7 Step 5 — the dossier field: `.ds-label` + `.fld` (globals.css), ported from
 * `Cart.dc.html` / `Checkout.dc.html`.
 *
 * Before this the component was still the Medusa starter — a bordered box, a
 * floating label, `bg-ui-bg-field`, and 14px type. Two consequences: every form
 * on the site looked like a different shop from the rest of it, and 14px is the
 * size iOS Safari auto-zooms the page at on focus (the audit measured all 11
 * checkout controls and account login at exactly that).
 *
 * The API is deliberately unchanged: every consumer (checkout shipping and
 * billing address, the account profile fields, the address modals,
 * login/register, the transfer request, the promo row) inherits the theme and
 * the 16px phone floor from this one file — the "one rule, not four" the P7
 * audit asked for. The label is now a real `<label for>` above the field, which
 * also retires the starter's 10px `*` (it measured as the smallest visible text
 * on the checkout page).
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      type,
      name,
      label,
      touched: _touched,
      required,
      topLabel,
      className,
      ...props
    },
    ref
  ) => {
    const inputRef = React.useRef<HTMLInputElement>(null)
    const [showPassword, setShowPassword] = useState(false)
    const [inputType, setInputType] = useState(type)

    useEffect(() => {
      if (type === "password" && showPassword) {
        setInputType("text")
      }

      if (type === "password" && !showPassword) {
        setInputType("password")
      }
    }, [type, showPassword])

    useImperativeHandle(ref, () => inputRef.current!)

    return (
      <div className="flex w-full min-w-0 flex-col">
        {topLabel && (
          <Label className="ds-label mb-2 !text-[0.8125rem]">{topLabel}</Label>
        )}
        <label htmlFor={name} className="ds-label">
          {label}
          {required && (
            <span aria-hidden="true" className="text-dossier-stamp">
              {" "}
              *
            </span>
          )}
        </label>
        <div className="relative flex w-full min-w-0 items-center">
          <input
            id={name}
            type={inputType}
            name={name}
            required={required}
            {...props}
            ref={inputRef}
            className={clx("fld", type === "password" && "pr-12", className)}
          />
          {type === "password" && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-0 flex h-11 w-11 items-center justify-center text-dossier-ink-soft hover:text-dossier-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dossier-navy"
            >
              {showPassword ? <Eye /> : <EyeOff />}
            </button>
          )}
        </div>
      </div>
    )
  }
)

Input.displayName = "Input"

export default Input
