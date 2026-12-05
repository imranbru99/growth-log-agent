"use client";

import { useActionState } from "react";
import { updateProfile, changePassword } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { saveChild, saveMeasure } from "@/server/book-actions";
import { sendMessage } from "@/server/contact-actions";
import { toDateInput } from "@/lib/format";
import type { FormState } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Opening…" : "Open a book"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required minLength={3} maxLength={140} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={10} maxLength={4000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send"}
      </button>
    </form>
  );
}

export function ProfileForm({
  name,
  phone,
  address,
  notifyOnChange,
}: {
  name: string;
  phone: string;
  address: string;
  notifyOnChange: boolean;
}) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} />
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnChange" defaultChecked={notifyOnChange} />
        Notice me when a later entry differs from the previous one
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}

type Person = { id: string; name: string; email: string };
type ChildOption = { id: string; label: string };

export function ChildForm({
  id,
  givenName,
  familyName,
  preferredName,
  bornOn,
  note,
  ownerId,
  owners,
  showOwner,
  returnTo,
}: {
  id?: string;
  givenName?: string;
  familyName?: string;
  preferredName?: string;
  bornOn?: string;
  note?: string;
  ownerId?: string;
  owners: Person[];
  showOwner: boolean;
  returnTo: string;
}) {
  const [state, action, pending] = useActionState(saveChild, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <input type="hidden" name="returnTo" value={returnTo} />
      <label>
        Given name
        <input name="givenName" defaultValue={givenName} required minLength={2} maxLength={40} />
      </label>
      <label>
        Family name
        <input name="familyName" defaultValue={familyName} required minLength={2} maxLength={40} />
      </label>
      <label>
        Name used in the book
        <input name="preferredName" defaultValue={preferredName} maxLength={40} />
      </label>
      <label>
        Birth date
        <input name="bornOn" type="date" defaultValue={bornOn} required />
      </label>
      {showOwner ? (
        <label>
          Household
          <select name="ownerId" defaultValue={ownerId || owners[0]?.id}>
            {owners.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} ({person.email})
              </option>
            ))}
          </select>
        </label>
      ) : (
        <input type="hidden" name="ownerId" value={ownerId || ""} />
      )}
      <label>
        Note
        <textarea name="note" defaultValue={note} maxLength={500} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : id ? "Save child" : "Add child"}
      </button>
    </form>
  );
}

export function MeasureForm({
  id,
  childId,
  heightCm,
  weightKg,
  recordedOn,
  note,
  childOptions,
  returnTo,
}: {
  id?: string;
  childId?: string;
  heightCm?: string;
  weightKg?: string;
  recordedOn?: string;
  note?: string;
  childOptions: ChildOption[];
  returnTo: string;
}) {
  const [state, action, pending] = useActionState(saveMeasure, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <input type="hidden" name="returnTo" value={returnTo} />
      <label>
        Child
        <select name="childId" defaultValue={childId || childOptions[0]?.id} required>
          {childOptions.map((child) => (
            <option key={child.id} value={child.id}>
              {child.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Height (cm)
        <input name="heightCm" inputMode="decimal" defaultValue={heightCm} required placeholder="122.5" />
      </label>
      <label>
        Weight (kg)
        <input name="weightKg" inputMode="decimal" defaultValue={weightKg} required placeholder="24.6" />
      </label>
      <label>
        Date
        <input name="recordedOn" type="date" defaultValue={recordedOn || toDateInput(new Date())} required />
      </label>
      <label>
        Note
        <textarea name="note" defaultValue={note} maxLength={500} placeholder="Bare feet, morning, kitchen scale." />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : id ? "Save entry" : "Write entry"}
      </button>
    </form>
  );
}

export function UserForm({
  id,
  name,
  email,
  phone,
  address,
  roleId,
  active,
  notifyOnChange,
  roles,
}: {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  roleId?: string;
  active?: boolean;
  notifyOnChange?: boolean;
  roles: Array<{ id: string; name: string }>;
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} />
      </label>
      <label>
        Role
        <select name="roleId" defaultValue={roleId || roles[0]?.id}>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {id ? "Replacement password" : "Password"}
        <input name="password" type="password" autoComplete="new-password" minLength={id ? undefined : 8} />
      </label>
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={active ?? true} />
        Account can sign in
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnChange" defaultChecked={notifyOnChange ?? true} />
        Notice when a later entry differs
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save account"}
      </button>
    </form>
  );
}

export function PostForm({
  id,
  title,
  slug,
  excerpt,
  content,
  authorName,
  published,
}: {
  id?: string;
  title?: string;
  slug?: string;
  excerpt?: string;
  content?: string;
  authorName?: string;
  published?: boolean;
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <label>
        Title
        <input name="title" defaultValue={title} required />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={slug} />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" defaultValue={excerpt} required />
      </label>
      <label>
        Note
        <textarea name="content" defaultValue={content} required style={{ minHeight: "14rem" }} />
      </label>
      <label>
        Author
        <input name="authorName" defaultValue={authorName} />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={published} />
        Published
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save note"}
      </button>
    </form>
  );
}
