import { ExperienceEditor } from "@/components/admin/SectionEditors";
import { listExperience } from "@/server/dal/admin";

/** Session-gated admin page: allowed to block on navigation. */
export const instant = false;

export const metadata = { title: "Experience" };

export default async function AdminExperiencePage() {
  const rows = await listExperience();
  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Experience</h1>
          <p>Jobs, internships, freelance work and studies, shown as a timeline on the home and About pages. Newest first works best.</p>
        </div>
      </div>
      <ExperienceEditor rows={rows} />
    </>
  );
}
