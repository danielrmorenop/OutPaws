import React from "react";

type MyInformationProps = {
  customer: {
    email: string
  }
}

/**
 * P7 Step 7 — the email row was an editor that could not edit. Its server
 * action was a stub that returned `{ success: true }` without calling the
 * backend at all (the `updateCustomer` call sits commented out above a TODO),
 * and the backend's StoreUpdateCustomer schema has no `email` field, so even
 * a real call would be silently dropped. Showing an Edit button and a
 * "updated successfully" badge for a save that does nothing is a fake
 * promise, so the row is now read-only with an honesty tag saying exactly
 * that. `data-testid="account-email-editor"` is preserved on the wrapper;
 * the fake form's `email-input` / `edit-button` / `save-button` testids go
 * away with it (the same generic testids still exist on the name, phone,
 * and billing editors).
 */
const ProfileEmail: React.FC<MyInformationProps> = ({ customer }) => {
  return (
    <div className="flex flex-col gap-y-1" data-testid="account-email-editor">
      <span className="ds-label">Email</span>
      <div
        className="text-base font-semibold text-dossier-ink break-all"
        data-testid="current-info"
      >
        {customer.email}
      </div>
      <span className="ds-tag mt-2">
        Tied to your login — not editable here
      </span>
    </div>
  )
}

export default ProfileEmail