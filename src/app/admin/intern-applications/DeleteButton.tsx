"use client";

import { deleteApplication } from "./actions";

export default function DeleteButton({ id, name }: { id: string; name: string }) {
  return (
    <form
      action={deleteApplication}
      onSubmit={(e) => {
        if (!window.confirm(`Delete ${name}'s application? You can't undo this.`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button className="text-sm font-bold text-pink hover:underline">
        Delete<span className="sr-only"> {name}&apos;s application</span>
      </button>
    </form>
  );
}
