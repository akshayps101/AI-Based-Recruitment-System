import { UploadCloud } from "lucide-react";
import { useDropzone } from "react-dropzone";

function DropzoneUploader({ fileNames, onSelectFiles, uploading }) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "application/pdf": [".pdf"] },
    multiple: true,
    disabled: uploading,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles?.length) {
        onSelectFiles(acceptedFiles);
      }
    },
  });

  return (
    <div
      {...getRootProps()}
      className={`glass-panel cursor-pointer border-2 border-dashed p-8 text-center transition ${
        isDragActive
          ? "border-brand-400 bg-brand-500/10"
          : "border-slate-300 dark:border-slate-700"
      }`}
    >
      <input {...getInputProps()} />
      <UploadCloud className="mx-auto mb-3 text-brand-300" size={32} />
      <p className="font-medium text-slate-900 dark:text-white">Drag and drop one or more resume PDFs</p>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        {uploading ? "Uploading selected resumes..." : "or click to browse your files"}
      </p>
      {fileNames?.length ? (
        <div className="mt-4 space-y-2">
          <p className="text-sm font-medium text-brand-700 dark:text-brand-300">
            {fileNames.length} resume{fileNames.length === 1 ? "" : "s"} selected
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {fileNames.map((fileName, index) => (
              <span
                key={`${fileName}-${index}`}
                className="rounded-lg bg-slate-200 px-3 py-2 text-sm text-brand-700 dark:bg-slate-800/70 dark:text-brand-300"
              >
                {fileName}
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default DropzoneUploader;
