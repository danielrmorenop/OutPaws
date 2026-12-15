import NativeSelect, {
  NativeSelectProps,
} from "@modules/common/components/native-select"
import { US_SHIPPING_STATES } from "@lib/us-states"

/**
 * State dropdown whose values are the lower-case codes the backend shipping
 * zones are keyed on. See lib/us-states.ts for why free text breaks checkout.
 */
const StateSelect = ({
  placeholder = "State",
  ...props
}: NativeSelectProps) => {
  return (
    <NativeSelect placeholder={placeholder} {...props}>
      {US_SHIPPING_STATES.map(({ code, name }) => (
        <option key={code} value={code}>
          {name}
        </option>
      ))}
    </NativeSelect>
  )
}

export default StateSelect
