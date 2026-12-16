import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { DeleteStep } from "@/components/delete-step";
import { StepEditor } from "@/components/step-editor";
import { StepFilesEditor } from "@/components/step-files-editor";
import { StepTitle } from "@/components/step-title";
import { Link } from "@/i18n/navigation";
import { formatTaipei } from "@/lib/audit";
import { getEditorStep, listEditorPaths, type EditorStep } from "@/lib/editor";
import { deleteStep, saveStep } from "@/lib/editor-actions";
import { recordStepFile } from "@/lib/step-file-actions";
import { listEditorStepFiles } from "@/lib/step-file-data";
import { fileSizeAmount, fileTypeKey } from "@/lib/step-files";
import { isAppLocale, phases, toDbLocale, type AppLocale, type Phase, type Variant } from "@/lib/locale";
import { currentRole, managedPathIds } from "@/lib/roles";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; stepId: string }>;
}) {
  const { locale, stepId } = await params;
  if (!isAppLocale(locale)) return {};
  const step = await getEditorStep(stepId).catch(() => null);
  if (!step) return {};
  return { title: currentTitle(step, locale) };
}

export default async function EditorStepPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; stepId: string }>;
  searchParams: Promise<{ saved?: string; created?: string }>;
}) {
  const { locale, stepId } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const role = await currentRole();
  const [step, paths, storedFiles] = await Promise.all([
    getEditorStep(stepId),
    listEditorPaths(locale),
    listEditorStepFiles(stepId),
  ]);
  if (!step) notFound();
  const editablePathIds = role === "editor" ? await managedPathIds() : null;
  const canDelete =
    role === "admin" ||
    (role === "editor" &&
      step.pathIds.length > 0 &&
      editablePathIds !== null &&
      step.pathIds.every((id) => editablePathIds.includes(id)));

  const t = await getTranslations("Editor");
  const phasesCopy = await getTranslations("Phase");
  const passportCopy = await getTranslations("Passport");
  const stepCopy = await getTranslations("Step");
  const phaseLabels = Object.fromEntries(phases.map((phase) => [phase, phasesCopy(phase)])) as Record<
    Phase,
    string
  >;
  const title = currentTitle(step, locale);

  return (
    <main>
      <Link href="/editor" className="text-sm text-[#0066cc]">
        {t("steps")}
      </Link>
      <h1 className="mt-4 text-4xl font-bold tracking-tight">
        <StepTitle title={title} />
      </h1>
      <p className="mt-2 text-lg text-[#6e6e73]">{step.polishName}</p>
      <p className="mt-2 text-sm text-[#6e6e73]">{step.slug}</p>
      <p className="mt-4 text-sm text-[#6e6e73]">
        {`${stepCopy("lastChecked")}${locale === "en" ? ": " : "："}${checkedLabel(step.lastVerifiedAt, locale, stepCopy("needsChecking"))}`}
      </p>
      {step.publicPathSlug ? (
        <Link
          href={`/guide/${step.publicPathSlug}/${step.slug}`}
          className="mt-3 inline-block text-sm text-[#0066cc]"
        >
          {t("viewPublic")}
        </Link>
      ) : null}
      {query.created === "1" ? (
        <p className="mt-6 rounded-2xl bg-[#f5f5f7] px-4 py-3 text-sm" role="status">
          {t("draftNote")}
        </p>
      ) : null}
      <StepEditor
        action={saveStep.bind(null, locale, step.id)}
        step={step}
        paths={paths}
        today={new Date().toISOString().slice(0, 10)}
        phaseLabels={phaseLabels}
        passportLabels={{ CN: passportCopy("cn"), TW: passportCopy("tw") }}
        localeLabels={{
          "zh-TW": t("localeZhTw"),
          "zh-CN": t("localeZhCn"),
          en: t("localeEn"),
        }}
        variantLabels={{ both: t("variantBoth"), CN: t("variantCn"), TW: t("variantTw") }}
        editablePathIds={editablePathIds}
        copy={{
          polishName: t("polishName"),
          phase: t("phase"),
          dueRule: t("dueRule"),
          dueNone: t("dueNone"),
          dueArrival: t("dueArrival"),
          dueVisa: t("dueVisa"),
          dueOffset: t("dueOffset"),
          passports: t("passports"),
          paths: t("paths"),
          published: t("published"),
          unpublished: t("unpublished"),
          officialUrl: t("officialUrl"),
          title: t("title"),
          summary: t("summary"),
          body: t("body"),
          documents: t("documents"),
          fee: t("fee"),
          place: t("place"),
          outcome: t("outcome"),
          draftHint: t("draftHint"),
          verifyHint: t("verifyHint"),
          noteTitle: t("noteTitle"),
          noteBody: t("noteBody"),
          noteDate: t("noteDate"),
          saveDraft: t("saveDraft"),
          save: t("save"),
          verify: t("verify"),
          saved: t("saved"),
          verified: t("verified"),
          errorInvalid: t("errorInvalid"),
          errorNote: t("errorNote"),
          errorDenied: t("errorDenied"),
          errorScope: t("errorScope"),
          errorGeneric: t("errorGeneric"),
          outsideScope: t("outsideScope"),
        }}
        notice={query.saved === "verified" ? t("verified") : query.saved === "1" ? t("saved") : null}
      />
      <StepFilesEditor
        stepId={step.id}
        files={storedFiles.map((file) => {
          const amount = fileSizeAmount(file.sizeBytes);
          const typeKey = fileTypeKey(file.mimeType);
          return {
            id: file.id,
            storagePath: file.storagePath,
            publicUrl: file.publicUrl,
            fileName: file.fileName,
            typeText: typeKey ? stepCopy(typeKey) : file.mimeType,
            sizeText: stepCopy(amount.unit === "mb" ? "fileMb" : "fileKb", { size: amount.size }),
            added: formatTaipei(file.createdAt, locale, false),
            image: file.mimeType.startsWith("image/"),
          };
        })}
        action={recordStepFile.bind(null, step.id)}
        copy={{
          title: stepCopy("files"),
          upload: t("uploadFile"),
          hint: t("fileHint"),
          uploaded: t("fileUploaded"),
          remove: t("deleteFile"),
          uploading: t("uploadingFile"),
          deleting: t("deletingFile"),
          type: t("errorFileType"),
          size: t("errorFileSize"),
          name: t("errorFileName"),
          denied: t("errorFileDenied"),
          generic: t("errorGeneric"),
        }}
      />
      {canDelete ? (
        <DeleteStep
          action={deleteStep.bind(null, locale, step.id)}
          label={t("deleteStep")}
          warning={t("deleteStepWarning")}
          confirm={t("confirmDelete")}
          cancel={t("cancel")}
          denied={t("errorDelete")}
          failed={t("errorGeneric")}
        />
      ) : null}
    </main>
  );
}

function currentTitle(step: EditorStep, locale: AppLocale) {
  const dbLocale = toDbLocale(locale);
  const order: Variant[] = ["both", "CN", "TW"];
  for (const name of order) {
    const title = step.variants.find((item) => item.variant === name)?.translations?.[dbLocale]?.title.trim();
    if (title) return title;
  }
  return step.polishName;
}

function checkedLabel(value: string | null, locale: AppLocale, needsChecking: string) {
  if (!value) return needsChecking;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return needsChecking;
  if (locale === "en") {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(date);
  }
  return `${date.getUTCFullYear()} 年 ${date.getUTCMonth() + 1} 月 ${date.getUTCDate()} 日`;
}
