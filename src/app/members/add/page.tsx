import type { Metadata } from "next";
import AddMeForm from "@/components/directory/AddMeForm";

export const metadata: Metadata = { title: "Add me to the members page" };

export default function AddMePage() {
  return (
    <div className="on-dark -mb-16 bg-[#001433] text-[17px] text-[#DCE9F6]">
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-12">
        <h1 className="text-[clamp(2.6rem,8vw,6rem)] font-extrabold leading-none tracking-tight text-white">Get on the page</h1>
        <p className="mb-9 mt-5 max-w-2xl text-xl">
          For members, past board members and alumni. Fill this out and the board will add you under your major.
        </p>
        <AddMeForm />
      </div>
    </div>
  );
}
