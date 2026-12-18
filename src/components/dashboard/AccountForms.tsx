"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { toast } from "@/components/toast";
import { Button, Field, Input, Modal } from "@/components/ui";

async function send(method: string, body: unknown) {
  const res = await fetch("/api/account", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? "Algo salió mal");
}

function Card({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-6 shadow-soft">
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mt-1 text-sm text-stone-500">{description}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function AccountForms({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [savingName, setSavingName] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function saveName(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingName(true);
    try {
      await send("PATCH", { name: new FormData(e.currentTarget).get("name") });
      toast("Nombre actualizado");
      router.refresh();
    } catch (err) {
      toast((err as Error).message, "error");
    } finally {
      setSavingName(false);
    }
  }

  async function savePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("newPassword") !== data.get("confirm")) {
      toast("Las contraseñas nuevas no coinciden", "error");
      return;
    }
    setSavingPassword(true);
    try {
      await send("PATCH", { currentPassword: data.get("currentPassword"), newPassword: data.get("newPassword") });
      toast("Contraseña actualizada. Se cerraron las demás sesiones.");
      form.reset();
    } catch (err) {
      toast((err as Error).message, "error");
    } finally {
      setSavingPassword(false);
    }
  }

  async function deleteAccount() {
    setDeleting(true);
    try {
      await send("DELETE", { password: deletePassword });
      router.replace("/");
      router.refresh();
    } catch (err) {
      toast((err as Error).message, "error");
      setDeleting(false);
    }
  }

  return (
    <div className="mt-10 space-y-6">
      <Card title="Perfil" description="Tu nombre se usa al crear nuevos currículums en blanco.">
        <form method="post" onSubmit={saveName} className="grid gap-4 sm:grid-cols-2">
          <Field label="Nombre">{(id) => <Input id={id} name="name" defaultValue={name} required maxLength={80} />}</Field>
          <Field label="Correo electrónico">{(id) => <Input id={id} value={email} disabled readOnly />}</Field>
          <div className="sm:col-span-2">
            <Button type="submit" loading={savingName}>
              Guardar cambios
            </Button>
          </div>
        </form>
      </Card>

      <Card title="Contraseña" description="Al cambiarla se cerrará la sesión en tus otros dispositivos.">
        <form method="post" onSubmit={savePassword} className="grid gap-4 sm:grid-cols-2">
          <Field label="Contraseña actual" className="sm:col-span-2">
            {(id) => <Input id={id} name="currentPassword" type="password" autoComplete="current-password" required />}
          </Field>
          <Field label="Nueva contraseña" hint="Mínimo 8 caracteres.">
            {(id) => <Input id={id} name="newPassword" type="password" autoComplete="new-password" minLength={8} required />}
          </Field>
          <Field label="Repite la nueva contraseña">
            {(id) => <Input id={id} name="confirm" type="password" autoComplete="new-password" minLength={8} required />}
          </Field>
          <div className="sm:col-span-2">
            <Button type="submit" loading={savingPassword}>
              Actualizar contraseña
            </Button>
          </div>
        </form>
      </Card>

      <section className="rounded-2xl border border-red-200 bg-red-50/50 p-6">
        <h2 className="text-lg font-semibold text-red-700">Eliminar cuenta</h2>
        <p className="mt-1 text-sm text-red-700/80">
          Se borrarán tu cuenta, todos tus currículums y fotos de forma permanente.
        </p>
        <Button variant="danger" className="mt-5" onClick={() => setDeleteOpen(true)}>
          Eliminar mi cuenta
        </Button>
      </section>

      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        size="sm"
        title="Eliminar cuenta"
        description="Escribe tu contraseña para confirmar. Esta acción no se puede deshacer."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteOpen(false)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={deleteAccount} loading={deleting} disabled={!deletePassword}>
              Eliminar definitivamente
            </Button>
          </>
        }
      >
        <Field label="Contraseña">
          {(id) => (
            <Input id={id} type="password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} autoComplete="current-password" />
          )}
        </Field>
      </Modal>
    </div>
  );
}
