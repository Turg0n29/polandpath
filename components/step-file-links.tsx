export function StepFileLinks({
  title,
  files,
}: {
  title: string;
  files: {
    fileName: string;
    publicUrl: string;
    typeText: string;
    sizeText: string;
    image: boolean;
  }[];
}) {
  if (files.length === 0) return null;
  return (
    <section className="mt-8">
      <h2 className="text-sm font-medium text-[#6e6e73]">{title}</h2>
      <ul className="mt-3 space-y-4">
        {files.map((file) => (
          <li key={file.publicUrl}>
            <a href={file.publicUrl} target="_blank" rel="noreferrer" className="break-all text-[#0066cc]">
              {file.fileName}
            </a>
            <p className="mt-1 text-sm text-[#6e6e73]">
              {file.typeText} · {file.sizeText}
            </p>
            {file.image ? (
              <img src={file.publicUrl} alt="" className="mt-2 h-20 w-20 rounded-xl object-cover" />
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
