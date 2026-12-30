import { revalidatePath } from "next/cache";

/** Rebuild every page that shows people, right after the board changes something */
export function refreshDirectory() {
  for (const path of ["/contact", "/members", "/alumni", "/majors"]) revalidatePath(path);
  revalidatePath("/majors/[slug]", "page");
}
