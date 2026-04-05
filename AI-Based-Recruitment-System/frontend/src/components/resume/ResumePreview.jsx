function ResumePreview({ fileUrl }) {
  if (!fileUrl) {
    return (
      <div className="glass-panel flex min-h-80 items-center justify-center p-6 text-sm text-slate-500 dark:text-slate-400">
        Upload a PDF to preview the resume here.
      </div>
    );
  }

  return (
    <div className="glass-panel overflow-hidden p-2">
      <iframe
        src={fileUrl}
        title="Resume PDF Preview"
        className="h-[600px] w-full rounded-xl border border-slate-300 dark:border-slate-800"
      />
    </div>
  );
}

export default ResumePreview;
