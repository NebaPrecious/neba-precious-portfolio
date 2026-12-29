import PasswordForm from "@/components/admin/PasswordForm";
import { PASSWORD_MIN_LENGTH } from "@/server/auth/password";
import { requireAdmin } from "@/server/auth/session";

/** Session-gated admin page: allowed to block on navigation. */
export const instant = false;

export const metadata = { title: "Account" };

export default async function AccountPage() {
  const session = await requireAdmin();
  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Account</h1>
          <p>
            Signed in as <strong>{session.user.email}</strong>. Changing your password signs out every other device.
          </p>
        </div>
      </div>
      <PasswordForm minLength={PASSWORD_MIN_LENGTH} />
    </>
  );
}
