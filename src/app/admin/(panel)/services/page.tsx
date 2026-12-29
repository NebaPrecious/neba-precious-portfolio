import { ServicesEditor } from "@/components/admin/SectionEditors";
import { listServices } from "@/server/dal/admin";

/** Session-gated admin page: allowed to block on navigation. */
export const instant = false;

export const metadata = { title: "Services" };

export default async function AdminServicesPage() {
  const rows = await listServices();
  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Services</h1>
          <p>
            What people can hire you for. Shown as cards on the home page; each card opens the contact form with the
            right topic. Suggested services start hidden: review the wording, then tick &quot;Show on the site&quot;.
          </p>
        </div>
      </div>
      <ServicesEditor rows={rows} />
    </>
  );
}
