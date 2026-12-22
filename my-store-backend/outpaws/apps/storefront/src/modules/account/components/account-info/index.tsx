import { Disclosure } from "@headlessui/react"
import { Button, clx } from "@modules/common/components/ui"
import { useEffect } from "react"

import useToggleState from "@lib/hooks/use-toggle-state"
import { useFormStatus } from "react-dom"

type AccountInfoProps = {
  label: string
  currentInfo: string | React.ReactNode
  isSuccess?: boolean
  isError?: boolean
  errorMessage?: string
  clearState: () => void
  children?: React.ReactNode
  'data-testid'?: string
}

const AccountInfo = ({
  label,
  currentInfo,
  isSuccess,
  isError,
  clearState,
  errorMessage = "An error occurred, please try again",
  children,
  'data-testid': dataTestid
}: AccountInfoProps) => {
  const { state, close, toggle } = useToggleState()

  const { pending } = useFormStatus()

  const handleToggle = () => {
    clearState()
    setTimeout(() => toggle(), 100)
  }

  useEffect(() => {
    if (isSuccess) {
      close()
    }
  }, [isSuccess, close])

  return (
    <div data-testid={dataTestid}>
      {/* P7 Step 7 — record row. The starter wrapped the whole thing in
          `text-small-regular` (12px, sub-floor) and shrank the Edit button
          with `min-h-[25px] py-1` (a 25px tap against the 44px floor). Now:
          a `.ds-label` mono eyebrow, the value at 16px, and the Button's
          own `min-h-11` (44px) left intact. Stacked below `small:` so the
          billing-address block cannot spill at 320. */}
      <div className="flex flex-col gap-y-2 small:flex-row small:items-center small:justify-between small:gap-x-8">
        <div className="flex flex-col gap-y-1 min-w-0">
          <span className="ds-label">{label}</span>
          <div
            className="text-base font-semibold text-dossier-ink break-words"
            data-testid="current-info"
          >
            {currentInfo}
          </div>
        </div>
        <div className="shrink-0">
          <Button
            variant="secondary"
            className="w-[100px]"
            onClick={handleToggle}
            type={state ? "reset" : "button"}
            data-testid="edit-button"
            data-active={state}
          >
            {state ? "Cancel" : "Edit"}
          </Button>
        </div>
      </div>

      {/* Success state */}
      <Disclosure>
        <Disclosure.Panel
          static
          className={clx(
            "transition-[max-height,opacity] duration-300 ease-in-out overflow-hidden",
            {
              "max-h-[1000px] opacity-100": isSuccess,
              "max-h-0 opacity-0": !isSuccess,
            }
          )}
          data-testid="success-message"
        >
          {/* The starter drew these as green/red Medusa `Badge`s at `text-xs`
              (12px, sub-floor) in starter palette colors. Dossier voice: the
              `.ds-tag` honesty tag (13px mono, navy) for success, and a
              sentence-case 15px stamp-red line for errors, which can run long
              and should not shout in caps. Also fixes the "succesfully" typo. */}
          <span className="ds-tag my-4">
            {label} updated successfully
          </span>
        </Disclosure.Panel>
      </Disclosure>

      {/* Error state  */}
      <Disclosure>
        <Disclosure.Panel
          static
          className={clx(
            "transition-[max-height,opacity] duration-300 ease-in-out overflow-hidden",
            {
              "max-h-[1000px] opacity-100": isError,
              "max-h-0 opacity-0": !isError,
            }
          )}
          data-testid="error-message"
        >
          <p className="font-plex text-[0.9375rem] font-medium text-dossier-stamp break-words my-4">
            {errorMessage}
          </p>
        </Disclosure.Panel>
      </Disclosure>

      <Disclosure>
        <Disclosure.Panel
          static
          className={clx(
            "transition-[max-height,opacity] duration-300 ease-in-out overflow-visible",
            {
              "max-h-[1000px] opacity-100": state,
              "max-h-0 opacity-0": !state,
            }
          )}
        >
          <div className="flex flex-col gap-y-2 py-4">
            <div>{children}</div>
            <div className="flex items-center justify-end mt-2">
              <Button
                isLoading={pending}
                className="w-full small:max-w-[140px]"
                type="submit"
                data-testid="save-button"
              >
                Save changes
              </Button>
            </div>
          </div>
        </Disclosure.Panel>
      </Disclosure>
    </div>
  )
}

export default AccountInfo
