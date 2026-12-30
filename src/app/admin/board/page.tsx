import { createClient } from "@/lib/supabase/server";
import type { BoardMemberRow } from "@/lib/types";
import ImageUploadField from "@/components/ImageUploadField";
import { createBoardMember, deleteBoardMember, updateBoardMember } from "./actions";
import { FIELDS } from "@/lib/majors";
import SubmitButton from "@/components/SubmitButton";

function MajorField({ value }: { value?: string | null }) {
  return (
    <label className="text-sm font-semibold text-navy">
      Major (puts them on that major&apos;s page)
      <select name="field" defaultValue={value ?? ""} className="mt-1 w-full rounded-lg border px-3 py-2 font-normal text-navy">
        <option value="">Not set</option>
        {FIELDS.map((f) => (
          <option key={f.key} value={f.key}>{f.label}</option>
        ))}
      </select>
    </label>
  );
}

export default async function AdminBoardPage() {
  const supabase = await createClient();
  const { data: members } = await supabase
    .from("board_members")
    .select("*")
    .order("sort_order", { ascending: true });

  const rows = (members ?? []) as BoardMemberRow[];
  const hasMajor = rows.some((r) => "field" in r);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-extrabold text-navy">Board Members</h1>

      <form
        action={createBoardMember}
        className="mb-8 grid gap-3 rounded-2xl border border-black/5 bg-white p-6 shadow-sm md:grid-cols-2"
      >
        <label className="text-sm font-semibold text-navy">
          Full name (required)
          <input
            name="full_name"
            placeholder="Full name"
            required
            className="mt-1 w-full font-normal text-navy rounded-lg border px-3 py-2"
          />
        </label>
        <label className="text-sm font-semibold text-navy">
          Role
          <input
            name="role"
            placeholder="Role (e.g. President)"
            className="mt-1 w-full font-normal text-navy rounded-lg border px-3 py-2"
          />
        </label>
        <label className="text-sm font-semibold text-navy md:col-span-2">
          About me
          <textarea
            name="about_me"
            placeholder="About me"
            rows={2}
            className="mt-1 w-full font-normal text-navy rounded-lg border px-3 py-2"
          />
        </label>
        <ImageUploadField name="headshot_url" label="Headshot" folder="board" aspect={3 / 4} />
        <label className="text-sm font-semibold text-navy">
          LinkedIn URL
          <input
            name="linkedin_url"
            placeholder="LinkedIn URL"
            className="mt-1 w-full font-normal text-navy rounded-lg border px-3 py-2"
          />
        </label>
        <label className="text-sm font-semibold text-navy">
          Display order (0 shows first)
          <input
            name="sort_order"
            type="number"
            placeholder="Order (0 = first)"
            className="mt-1 w-full font-normal text-navy rounded-lg border px-3 py-2"
          />
        </label>
        {hasMajor && <MajorField />}
        <SubmitButton className="w-fit rounded-full bg-orange px-6 py-2 text-sm font-bold text-white hover:opacity-90 md:col-span-2" pendingText="Adding…" doneText="✓ Added">
Add Board Member
</SubmitButton>
      </form>

      <div className="flex flex-col gap-3">
        {rows.map((m) => (
          <details
            key={m.id}
            className="rounded-xl border border-black/5 bg-white p-4 shadow-sm"
          >
            <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold text-navy">{m.full_name}</p>
                <p className="text-sm text-navy/70">{m.role ?? "No role set"}</p>
              </div>
            </summary>

            <form
              action={updateBoardMember}
              className="mt-4 grid gap-3 border-t border-black/5 pt-4 md:grid-cols-2"
            >
              <input type="hidden" name="id" value={m.id} />
              <label className="text-sm font-semibold text-navy">
                Full name (required)
                <input
                  name="full_name"
                  defaultValue={m.full_name}
                  required
                  className="mt-1 w-full font-normal text-navy rounded-lg border px-3 py-2"
                />
              </label>
              <label className="text-sm font-semibold text-navy">
                Role
                <input
                  name="role"
                  defaultValue={m.role ?? ""}
                  placeholder="Role"
                  className="mt-1 w-full font-normal text-navy rounded-lg border px-3 py-2"
                />
              </label>
              <label className="text-sm font-semibold text-navy md:col-span-2">
                About me
                <textarea
                  name="about_me"
                  defaultValue={m.about_me ?? ""}
                  rows={2}
                  className="mt-1 w-full font-normal text-navy rounded-lg border px-3 py-2"
                />
              </label>
              <ImageUploadField
                name="headshot_url"
                label="Headshot"
                folder="board"
                defaultValue={m.headshot_url}
                aspect={3 / 4}
              />
              <label className="text-sm font-semibold text-navy">
                LinkedIn URL
                <input
                  name="linkedin_url"
                  defaultValue={m.linkedin_url ?? ""}
                  placeholder="LinkedIn URL"
                  className="mt-1 w-full font-normal text-navy rounded-lg border px-3 py-2"
                />
              </label>
              <label className="text-sm font-semibold text-navy">
                Display order (0 shows first)
                <input
                  name="sort_order"
                  type="number"
                  defaultValue={m.sort_order}
                  className="mt-1 w-full font-normal text-navy rounded-lg border px-3 py-2"
                />
              </label>
              {hasMajor && <MajorField value={m.field} />}
              <div className="flex gap-3 md:col-span-2">
                <SubmitButton className="w-fit rounded-full bg-navy px-6 py-2 text-sm font-bold text-white hover:opacity-90" pendingText="Saving…" doneText="✓ Saved">
Save changes
</SubmitButton>
              </div>
            </form>

            <form action={deleteBoardMember} className="mt-3 border-t border-black/5 pt-3">
              <input type="hidden" name="id" value={m.id} />
              <button className="text-sm font-bold text-pink hover:underline">
                Remove board member
              </button>
            </form>
          </details>
        ))}
      </div>
    </div>
  );
}
