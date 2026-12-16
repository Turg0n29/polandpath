"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "@/i18n/navigation";
import { getEditorStep } from "@/lib/editor";
import { dbLocales, phases, type AppLocale, type Passport, type Phase } from "@/lib/locale";
import { currentRole } from "@/lib/roles";
import { isSlug } from "@/lib/slug";
import { createClient, currentUser } from "@/lib/supabase/server";

export type EditorState =
  | { error: "invalid" | "note" | "denied" | "slug" | "scope" | "generic" }
  | { ok: "saved" | "verified" }
  | null;

export type CreateStepState = {
  error:
    | "outside"
    | "slug"
    | "taken"
    | "polish"
    | "phase"
    | "passports"
    | "passportPath"
    | "url"
    | "title"
    | "generic";
} | null;

export type DeleteStepState = { error: "none" | "generic" } | null;

export type GrantState =
  | { error: "user" | "self" | "admin" | "denied" | "path" | "generic" }
  | { ok: "granted" | "revoked" | "paths" }
  | null;

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function isUrl(value: string) {
  return value.startsWith("https://") || value.startsWith("http://");
}

async function editorUser(locale: AppLocale) {
  const user = await currentUser();
  if (!user) {
    redirect({ href: "/login", locale });
    throw new Error("redirect");
  }
  const role = await currentRole();
  return { user, role };
}

function grantError(message: string): GrantState {
  const value = message.toLowerCase();
  if (value.includes("user not found")) return { error: "user" };
  if (value.includes("own role")) return { error: "self" };
  if (value.includes("target is admin")) return { error: "admin" };
  if (value.includes("not an editor")) return { error: "user" };
  if (value.includes("path not found")) return { error: "path" };
  if (value.includes("not admin") || value.includes("not authenticated")) return { error: "denied" };
  return { error: "generic" };
}

function refused(error: { code?: string; message?: string } | null) {
  if (!error) return false;
  const message = error.message?.toLowerCase() ?? "";
  return error.code === "42501" || message.includes("permission") || message.includes("row-level");
}

export async function saveStep(
  locale: AppLocale,
  stepId: string,
  _state: EditorState,
  formData: FormData,
): Promise<EditorState> {
  const { user, role } = await editorUser(locale);
  if (!role || !uuidPattern.test(stepId)) return { error: "denied" };

  const step = await getEditorStep(stepId);
  if (!step) return { error: "generic" };

  const polishName = text(formData, "polishName");
  const phase = text(formData, "phase");
  const due = text(formData, "dueAnchor");
  const passports = formData
    .getAll("passport")
    .map(String)
    .filter((item): item is Passport => item === "CN" || item === "TW");
  const pathIds = formData.getAll("pathId").map(String).filter((item) => uuidPattern.test(item));
  const published = formData.get("published") === "1";
  const intent = text(formData, "intent") === "verify" ? "verify" : "draft";

  if (!polishName || !phases.includes(phase as Phase) || passports.length === 0 || pathIds.length === 0) {
    return { error: "invalid" };
  }

  let dueAnchor: "arrival" | "visa_expiry" | null = null;
  let dueOffset: number | null = null;
  if (due === "arrival" || due === "visa_expiry") {
    const raw = text(formData, "dueOffset");
    if (!/^-?\d+$/.test(raw)) return { error: "invalid" };
    dueAnchor = due;
    dueOffset = Number(raw);
  } else if (due !== "none") {
    return { error: "invalid" };
  }

  const copies = step.variants.map((variant) => {
    const officialUrl = text(formData, `url__${variant.variant}`);
    const translations = dbLocales.map((item) => ({
      locale: item,
      title: text(formData, `title__${variant.variant}__${item}`),
      summary: text(formData, `summary__${variant.variant}__${item}`),
      body: text(formData, `body__${variant.variant}__${item}`),
      documents: text(formData, `documents__${variant.variant}__${item}`)
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean),
      fee: text(formData, `fee__${variant.variant}__${item}`),
      place: text(formData, `place__${variant.variant}__${item}`),
      outcome: text(formData, `outcome__${variant.variant}__${item}`),
    }));
    return { variant: variant.variant, officialUrl, translations };
  });

  if (copies.some((copy) => !isUrl(copy.officialUrl))) return { error: "invalid" };
  if (
    copies.some((copy) =>
      copy.translations.some((item) => !item.title || !item.summary || !item.body),
    )
  ) {
    return { error: "invalid" };
  }

  const happenedOn = text(formData, "happenedOn");
  const notes = dbLocales.map((item) => ({
    locale: item,
    title: text(formData, `noteTitle__${item}`),
    body: text(formData, `noteBody__${item}`),
  }));
  if (intent === "verify") {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(happenedOn) || notes.some((item) => !item.title || !item.body)) {
      return { error: "note" };
    }
  }

  const supabase = await createClient();
  const { data: saved, error: saveError } = await supabase
    .from("steps")
    .update({
      polish_name: polishName,
      phase,
      due_anchor: dueAnchor,
      due_offset_days: dueOffset,
      published,
    })
    .eq("id", stepId)
    .select("id")
    .maybeSingle();
  if (saveError) return { error: refused(saveError) ? "scope" : "invalid" };
  if (!saved) return { error: "scope" };

  const { error: passportError } = await supabase
    .from("step_passports")
    .upsert(passports.map((passport) => ({ step_id: stepId, passport })));
  if (passportError) return { error: "generic" };
  const { data: passportRows, error: passportReadError } = await supabase
    .from("step_passports")
    .select("passport")
    .eq("step_id", stepId);
  if (passportReadError) return { error: "generic" };
  const extraPassports = (passportRows ?? [])
    .map((row) => row.passport as string)
    .filter((passport) => !passports.includes(passport as Passport));
  if (extraPassports.length > 0) {
    const { error } = await supabase
      .from("step_passports")
      .delete()
      .eq("step_id", stepId)
      .in("passport", extraPassports);
    if (error) return { error: "generic" };
  }

  const { data: links, error: linkReadError } = await supabase
    .from("step_paths")
    .select("path_id, sort_order")
    .eq("step_id", stepId);
  if (linkReadError) return { error: "generic" };
  const current = new Set((links ?? []).map((row) => row.path_id as string));
  const selected = new Set(pathIds);
  const remove = [...current].filter((id) => !selected.has(id));
  if (remove.length > 0) {
    const { error } = await supabase
      .from("step_paths")
      .delete()
      .eq("step_id", stepId)
      .in("path_id", remove);
    if (error) return { error: "scope" };
  }
  const add = pathIds.filter((id) => !current.has(id));
  if (add.length > 0) {
    const { data: siblings, error: siblingError } = await supabase
      .from("step_paths")
      .select("path_id, sort_order")
      .in("path_id", add);
    if (siblingError) return { error: "generic" };
    const max = new Map<string, number>();
    for (const row of siblings ?? []) {
      const pathId = row.path_id as string;
      max.set(pathId, Math.max(max.get(pathId) ?? 0, row.sort_order as number));
    }
    const { error } = await supabase.from("step_paths").insert(
      add.map((pathId) => ({
        step_id: stepId,
        path_id: pathId,
        sort_order: (max.get(pathId) ?? 0) + 1,
      })),
    );
    if (error) return { error: "scope" };
  }

  for (const copy of copies) {
    const { data: variant, error: variantError } = await supabase
      .from("step_variants")
      .update({ official_url: copy.officialUrl })
      .eq("step_id", stepId)
      .eq("variant", copy.variant)
      .select("variant")
      .maybeSingle();
    if (variantError || !variant) return { error: "generic" };
  }

  const { error: translationError } = await supabase.from("step_translations").upsert(
    copies.flatMap((copy) =>
      copy.translations.map((item) => ({
        step_id: stepId,
        variant: copy.variant,
        locale: item.locale,
        title: item.title,
        summary: item.summary,
        body: item.body,
        documents: item.documents,
        fee: item.fee || null,
        place: item.place || null,
        outcome: item.outcome || null,
      })),
    ),
  );
  if (translationError) return { error: "generic" };

  if (intent === "verify") {
    const { data: change, error: changeError } = await supabase
      .from("step_changes")
      .insert({
        happened_on: happenedOn,
        featured: false,
        editor_id: user.id,
      })
      .select("id")
      .single();
    if (changeError || !change) return { error: "generic" };

    const { error: noteError } = await supabase.from("step_change_translations").insert(
      notes.map((item) => ({
        change_id: change.id,
        locale: item.locale,
        title: item.title,
        body: item.body,
      })),
    );
    const { error: joinError } = await supabase.from("step_change_steps").insert({
      change_id: change.id,
      step_id: stepId,
      passport: null,
    });
    if (noteError || joinError) {
      await supabase.from("step_changes").delete().eq("id", change.id);
      return { error: "generic" };
    }

    const { error: stampError } = await supabase
      .from("steps")
      .update({ last_verified_at: new Date().toISOString() })
      .eq("id", stepId);
    if (stampError) return { error: "generic" };
  }

  revalidatePath(`/${locale}`, "layout");
  return { ok: intent === "verify" ? "verified" : "saved" };
}

export async function savePath(
  locale: AppLocale,
  pathId: string,
  _state: EditorState,
  formData: FormData,
): Promise<EditorState> {
  const { role } = await editorUser(locale);
  if (!role || !uuidPattern.test(pathId)) return { error: "denied" };

  const slug = text(formData, "slug");
  const sortRaw = text(formData, "sortOrder");
  const highlight = text(formData, "highlightValue");
  const published = formData.get("published") === "1";
  const passports = formData
    .getAll("passport")
    .map(String)
    .filter((item): item is Passport => item === "CN" || item === "TW");
  const copies = dbLocales.map((item) => ({
    locale: item,
    name: text(formData, `name__${item}`),
    cardSummary: text(formData, `summary__${item}`),
    highlightCaption: text(formData, `caption__${item}`),
  }));

  if (
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
    !/^-?\d+$/.test(sortRaw) ||
    passports.length === 0 ||
    copies.some((item) => !item.name || !item.cardSummary || !item.highlightCaption)
  ) {
    return { error: "invalid" };
  }

  const supabase = await createClient();
  const { data: saved, error: saveError } = await supabase
    .from("paths")
    .update({
      slug,
      sort_order: Number(sortRaw),
      published,
      highlight_value: highlight || null,
    })
    .eq("id", pathId)
    .select("id")
    .maybeSingle();
  if (saveError) return { error: saveError.code === "23505" ? "slug" : "generic" };
  if (!saved) return { error: "denied" };

  const { error: passportError } = await supabase
    .from("path_passports")
    .upsert(passports.map((passport) => ({ path_id: pathId, passport })));
  if (passportError) return { error: "generic" };
  const { data: passportRows, error: passportReadError } = await supabase
    .from("path_passports")
    .select("passport")
    .eq("path_id", pathId);
  if (passportReadError) return { error: "generic" };
  const extra = (passportRows ?? [])
    .map((row) => row.passport as string)
    .filter((passport) => !passports.includes(passport as Passport));
  if (extra.length > 0) {
    const { error } = await supabase
      .from("path_passports")
      .delete()
      .eq("path_id", pathId)
      .in("passport", extra);
    if (error) return { error: "generic" };
  }

  const { error: copyError } = await supabase.from("path_translations").upsert(
    copies.map((item) => ({
      path_id: pathId,
      locale: item.locale,
      name: item.name,
      card_summary: item.cardSummary,
      highlight_caption: item.highlightCaption,
    })),
  );
  if (copyError) return { error: "generic" };

  revalidatePath(`/${locale}`, "layout");
  return { ok: "saved" };
}

export async function saveChange(
  locale: AppLocale,
  changeId: string,
  _state: EditorState,
  formData: FormData,
): Promise<EditorState> {
  const { role } = await editorUser(locale);
  if (!role || !uuidPattern.test(changeId)) return { error: "denied" };

  const copies = dbLocales.map((item) => ({
    locale: item,
    title: text(formData, `title__${item}`),
    body: text(formData, `body__${item}`),
  }));
  if (copies.some((item) => !item.title || !item.body)) return { error: "invalid" };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("step_change_translations")
    .upsert(
      copies.map((item) => ({
        change_id: changeId,
        locale: item.locale,
        title: item.title,
        body: item.body,
      })),
    )
    .select("locale");
  if (error) return { error: "generic" };
  if (!data || data.length === 0) return { error: "denied" };

  revalidatePath(`/${locale}`, "layout");
  return { ok: "saved" };
}

export async function deleteChange(locale: AppLocale, changeId: string) {
  const { role } = await editorUser(locale);
  if (!role || !uuidPattern.test(changeId)) {
    redirect({ href: "/editor/changes", locale });
    throw new Error("redirect");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("step_changes")
    .delete()
    .eq("id", changeId)
    .select("id")
    .maybeSingle();
  if (error || !data) {
    redirect({ href: `/editor/changes/${changeId}`, locale });
    throw new Error("redirect");
  }

  revalidatePath(`/${locale}`, "layout");
  redirect({ href: "/editor/changes", locale });
  throw new Error("redirect");
}

export async function setChangeFeatured(
  locale: AppLocale,
  changeId: string,
  featured: boolean,
  _formData: FormData,
) {
  const { role } = await editorUser(locale);
  if (!role || !uuidPattern.test(changeId)) return;

  const supabase = await createClient();
  await supabase.from("step_changes").update({ featured }).eq("id", changeId);
  revalidatePath(`/${locale}`, "layout");
}

export async function grantEditor(
  locale: AppLocale,
  _state: GrantState,
  formData: FormData,
): Promise<GrantState> {
  const { role } = await editorUser(locale);
  if (role !== "admin") return { error: "denied" };

  const email = text(formData, "email");
  if (!email.includes("@")) return { error: "user" };

  const supabase = await createClient();
  const { error } = await supabase.rpc("grant_editor", { target_email: email });
  if (error) return grantError(error.message);

  revalidatePath(`/${locale}/editor/editors`);
  return { ok: "granted" };
}

export async function revokeEditor(
  locale: AppLocale,
  targetUser: string,
  _state: GrantState,
  _formData: FormData,
): Promise<GrantState> {
  const { role } = await editorUser(locale);
  if (role !== "admin" || !uuidPattern.test(targetUser)) return { error: "denied" };

  const supabase = await createClient();
  const { error } = await supabase.rpc("revoke_editor", { target_user: targetUser });
  if (error) return grantError(error.message);

  revalidatePath(`/${locale}/editor/editors`);
  return { ok: "revoked" };
}

export async function setEditorPaths(
  locale: AppLocale,
  targetUser: string,
  _state: GrantState,
  formData: FormData,
): Promise<GrantState> {
  const { role } = await editorUser(locale);
  if (role !== "admin" || !uuidPattern.test(targetUser)) return { error: "denied" };

  const pathIds = [...new Set(formData.getAll("pathId").map(String))].filter((id) => uuidPattern.test(id));
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_editor_paths", {
    target_user: targetUser,
    path_ids: pathIds,
  });
  if (error) return grantError(error.message);

  revalidatePath(`/${locale}/editor/editors`);
  return { ok: "paths" };
}

function createStepError(message: string): CreateStepState {
  const value = message.toLowerCase();
  if (value.includes("outside your paths")) return { error: "outside" };
  if (value.includes("slug taken")) return { error: "taken" };
  if (value.includes("invalid slug")) return { error: "slug" };
  if (value.includes("invalid polish")) return { error: "polish" };
  if (value.includes("invalid phase")) return { error: "phase" };
  if (value.includes("passport not on path")) return { error: "passportPath" };
  if (value.includes("invalid passports")) return { error: "passports" };
  if (value.includes("invalid url")) return { error: "url" };
  if (value.includes("invalid title")) return { error: "title" };
  return { error: "generic" };
}

export async function createStep(
  locale: AppLocale,
  _state: CreateStepState,
  formData: FormData,
): Promise<CreateStepState> {
  const { role } = await editorUser(locale);
  if (!role) return { error: "generic" };

  const pathId = text(formData, "pathId");
  const slug = text(formData, "slug").toLowerCase();
  const polishName = text(formData, "polishName");
  const phase = text(formData, "phase");
  const passports = [...new Set(formData.getAll("passport").map(String))].filter(
    (item): item is Passport => item === "CN" || item === "TW",
  );
  const officialUrl = text(formData, "officialUrl");
  const titles = {
    "zh-TW": text(formData, "titleZhTw"),
    "zh-CN": text(formData, "titleZhCn"),
    en: text(formData, "titleEn"),
  };

  if (!uuidPattern.test(pathId)) return { error: "outside" };
  if (!isSlug(slug)) return { error: "slug" };
  if (polishName.length < 1 || polishName.length > 200) return { error: "polish" };
  if (!phases.includes(phase as Phase)) return { error: "phase" };
  if (passports.length === 0) return { error: "passports" };
  if (!/^https:\/\/\S+$/.test(officialUrl) || officialUrl.length > 500) return { error: "url" };
  if (Object.values(titles).some((title) => title.length < 1 || title.length > 200)) return { error: "title" };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_step", {
    target_path: pathId,
    new_slug: slug,
    new_polish_name: polishName,
    new_phase: phase,
    new_passports: passports,
    new_official_url: officialUrl,
    new_titles: titles,
  });
  if (error) return createStepError(error.message);
  if (typeof data !== "string" || !uuidPattern.test(data)) return { error: "generic" };

  revalidatePath(`/${locale}/editor`);
  redirect({ href: `/editor/steps/${data}?created=1`, locale });
  throw new Error("redirect");
}

export async function deleteStep(
  locale: AppLocale,
  stepId: string,
  _state: DeleteStepState,
  _formData: FormData,
): Promise<DeleteStepState> {
  const { role } = await editorUser(locale);
  if (!role || !uuidPattern.test(stepId)) return { error: "none" };

  const supabase = await createClient();
  const stored = await supabase.from("step_files").select("storage_path").eq("step_id", stepId);
  if (stored.error) return { error: refused(stored.error) ? "none" : "generic" };
  const paths = (stored.data ?? []).flatMap((row) => (typeof row.storage_path === "string" ? [row.storage_path] : []));
  for (let index = 0; index < paths.length; index += 100) {
    const { error: storageError } = await supabase.storage.from("step-files").remove(paths.slice(index, index + 100));
    if (storageError) return { error: "generic" };
  }
  const { data, error } = await supabase.from("steps").delete().eq("id", stepId).select("id");
  if (error && !refused(error)) return { error: "generic" };
  if (error || !data || data.length === 0) return { error: "none" };

  revalidatePath(`/${locale}`, "layout");
  redirect({ href: "/editor?deleted=1", locale });
  throw new Error("redirect");
}
