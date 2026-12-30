"use client";

import Link from "next/link";
import { startTransition, useActionState, useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { askToBeAdded } from "@/app/members/add/actions";
import { Silhouette } from "@/components/Badge";
import ImageCropModal from "@/components/ImageCropModal";
import css from "@/components/internshpe/internshpe.module.css";
import { FIELDS, majorLabel } from "@/lib/majors";

const KINDS = [
  { key: "member", name: "Member", main: "#1F6FB5", dark: "#0F3F6D" },
  { key: "past-board", name: "Past board member", main: "#C8451F", dark: "#7E2A11" },
  { key: "alumni", name: "Alumni", main: "#146E6E", dark: "#0A4646" },
];
const field =
  "mt-1.5 min-h-12 w-full rounded-xl border-[1.5px] !border-[#7F9BC4] bg-[#001433] px-3.5 py-2.5 text-base font-normal text-white placeholder:!text-[#9DB4D6]";
const label = "block font-semibold";
const Star = () => <span aria-hidden="true"> *</span>;

/** Shrink the cropped photo so it's quick to send */
async function toSmallJpeg(blob: Blob): Promise<string> {
  const image = await createImageBitmap(blob);
  const scale = Math.min(1, 800 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

export default function AddMeForm() {
  const [state, formAction, pending] = useActionState(askToBeAdded, { ok: false, error: null });
  const [kind, setKind] = useState(KINDS[0]);
  const [name, setName] = useState("");
  const [major, setMajor] = useState("civil");
  const [other, setOther] = useState("");
  const [role, setRole] = useState("");
  const [photo, setPhoto] = useState("");
  const [cropping, setCropping] = useState<string | null>(null);
  const [photoNote, setPhotoNote] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const cancelCrop = useCallback(() => setCropping(null), []);

  useEffect(() => {
    if (state.ok) doneRef.current?.focus();
  }, [state.ok]);

  // Sending it this way keeps everything they typed if there's a mistake to fix
  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => formAction(data));
  }

  function pickFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoNote("That file isn't a photo. Choose a JPG or PNG.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCropping(reader.result as string);
    reader.readAsDataURL(file);
  }

  const past = kind.key !== "member";
  const first = name.trim().split(" ")[0];

  return (
    <div className="flex flex-wrap items-start gap-10">
      {state.ok ? (
        <div role="status" className="min-w-0 flex-[2_1_420px] rounded-[28px] bg-[#0B2C6B] px-6 py-10 text-white sm:px-8">
          <h2 ref={doneRef} tabIndex={-1} className="text-[40px] font-extrabold leading-tight focus:outline-none">That&apos;s it.</h2>
          <p className="mb-6 mt-3 text-xl">The board has it. You go up once they approve it.</p>
          <Link href="/members" className="inline-block rounded-full bg-orange-bright px-7 py-3.5 font-bold text-[#001433] shadow-[0_6px_0_#8E3012]">
            See the members
          </Link>
        </div>
      ) : (
        <form action={formAction} onSubmit={send} data-no-reveal className="grid min-w-0 flex-[2_1_420px] gap-5 rounded-[28px] bg-[#0B2C6B] p-6 text-white max-sm:basis-full sm:p-8">
          <p>
            Fields marked <span aria-hidden="true">*</span>
            <span className="sr-only">required</span> are required.
          </p>
          <fieldset>
            <legend className="pb-2 font-semibold">I am a</legend>
            <div className="flex flex-wrap gap-2.5">
              {KINDS.map((k) => (
                <label
                  key={k.key}
                  className={`flex min-h-[46px] cursor-pointer items-center rounded-full border-2 border-[#9CCBEF] px-5 font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-gold ${kind.key === k.key ? "bg-white text-[#001433]" : ""}`}
                >
                  <input type="radio" name="kind" value={k.key} checked={kind.key === k.key} onChange={() => setKind(k)} className="sr-only" />
                  {k.name}
                </label>
              ))}
            </div>
          </fieldset>
          <label className={label}>
            Full name<Star />
            <input name="full_name" required maxLength={120} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={field} />
          </label>
          <label className={label}>
            Major<Star />
            <select name="field" value={major} onChange={(e) => setMajor(e.target.value)} className={field}>
              {FIELDS.map((f) => (
                <option key={f.key} value={f.key}>{f.key === "other" ? "Something else" : `${f.label} Engineering`}</option>
              ))}
            </select>
          </label>
          {major === "other" && (
            <label className={label}>
              Which one?<Star />
              <input name="other_major" required maxLength={80} value={other} onChange={(e) => setOther(e.target.value)} placeholder="Physics" className={field} />
            </label>
          )}
          {past && (
            <>
              <label className={label}>
                {kind.key === "alumni" ? "Years you were in the chapter" : "Years you were on the board"}
                <input name="years" maxLength={40} placeholder="2023–24" className={field} />
              </label>
              <label className={label}>
                Your board role{kind.key === "alumni" && ", if you had one"}
                <input name="role" maxLength={80} value={role} onChange={(e) => setRole(e.target.value)} placeholder="Treasurer" className={field} />
              </label>
              <label className={label}>
                Where you are now
                <input name="now_at" maxLength={120} placeholder="School or company" className={field} />
              </label>
            </>
          )}
          <label className={label}>
            LinkedIn (optional)
            <input name="linkedin_url" maxLength={300} inputMode="url" placeholder="linkedin.com/in/you" className={field} />
          </label>
          <div>
            <p className="font-semibold" id="photo-label">Photo (optional)</p>
            <div className="mt-2 flex flex-wrap gap-3">
              <button type="button" onClick={() => fileRef.current?.click()} aria-describedby="photo-label" className="min-h-11 rounded-full bg-white px-5 font-bold text-[#001433]">
                {photo ? "Change photo" : "Choose a photo"}
              </button>
              {photo && (
                <button type="button" onClick={() => { setPhoto(""); setPhotoNote("Photo removed."); }} className="min-h-11 rounded-full border-2 border-[#9CCBEF] px-5 font-bold">
                  Remove photo
                </button>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" aria-label="Photo file" tabIndex={-1} className="sr-only" onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ""; }} />
            <input type="hidden" name="photo" value={photo} />
            <p role="status" className="mt-2">{photoNote}</p>
          </div>
          <label className={label}>
            Email<Star />
            <input name="email" type="email" required maxLength={200} autoComplete="email" aria-describedby="email-note" className={field} />
          </label>
          <p id="email-note" className="-mt-3">Only the board sees your email. It never goes on the page.</p>
          <label className="flex items-start gap-3">
            <input type="checkbox" name="agree" required className="mt-0.5 h-6 w-6 shrink-0 accent-[#FF652F]" />
            <span>
              I&apos;m 18 or older, and I&apos;m okay with my name, major, photo and LinkedIn being public. I can ask to come off anytime.<Star />
            </span>
          </label>
          {/* Spam trap: people never see this, bots fill it in */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
          </div>
          {state.error && (
            <p role="alert" className="rounded-xl bg-[#FFE3D9] px-4 py-3 font-semibold text-[#7E2A11]">{state.error}</p>
          )}
          <button disabled={pending} className={`${css.push} min-h-[54px] justify-self-start rounded-full bg-orange-bright px-8 font-bold text-[#001433] shadow-[0_6px_0_#8E3012] disabled:cursor-wait disabled:opacity-70`}>
            {pending ? "Sending…" : "Send to the board"}
          </button>
        </form>
      )}

      {/* Live preview. The form already says all of this, so screen readers skip it. */}
      <div aria-hidden="true" className="w-full max-w-[330px] flex-[1_1_290px]">
        <p className="mb-3 text-[22px] font-bold text-white">Your badge</p>
        <div className="relative h-[500px] overflow-hidden rounded-[28px] text-white" style={{ background: kind.main, boxShadow: `0 10px 0 ${kind.dark}` }}>
          <div className="px-2 pt-[17px] text-center">
            <div className="mx-auto mb-3.5 h-3 w-16 rounded-full bg-[#001433]" />
            <p className="text-[17px] font-bold">{kind.key === "past-board" && role ? `Past ${role}` : kind.name}</p>
            <p className="h-[72px] whitespace-nowrap font-extrabold leading-[72px] tracking-tight" style={{ fontSize: first.length > 11 ? 40 : first.length > 8 ? 54 : 72 }}>
              {first.slice(0, 14) || "You"}
            </p>
          </div>
          {photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={photo} alt="" className="absolute inset-x-0 bottom-0 h-[365px] w-full object-cover object-top" />
          ) : (
            <Silhouette className="absolute bottom-0 left-1/2 h-[400px] w-[400px] max-w-none -translate-x-1/2" />
          )}
          <div className="absolute inset-x-3.5 bottom-3.5 rounded-[18px] bg-[rgba(0,12,32,.9)] px-[18px] py-2.5 leading-tight">
            <p className="text-[19px] font-bold">{name.trim() || "Your name"}</p>
            <p>{majorLabel(major, other) || "Your major"}</p>
          </div>
        </div>
      </div>

      {cropping && (
        <div className="text-navy">
          <ImageCropModal
            imageSrc={cropping}
            aspect={3 / 4}
            onCancel={cancelCrop}
            onComplete={async (blob) => {
              setPhoto(await toSmallJpeg(blob));
              setCropping(null);
              setPhotoNote("Photo added.");
            }}
          />
        </div>
      )}
    </div>
  );
}
