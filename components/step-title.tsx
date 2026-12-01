export function StepTitle({ title }: { title: string }) {
  const mark = title.endsWith("簽證（D）")
    ? "簽證（D）"
    : title.endsWith("签证（D）")
      ? "签证（D）"
      : null;
  if (!mark) return title;
  return (
    <>
      {title.slice(0, -mark.length)}
      <span className="whitespace-nowrap">{mark}</span>
    </>
  );
}
