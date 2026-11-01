
import { useDropzone } from "react-dropzone";
import { useCallback, useState } from "react";
import { formatBytes } from "~/lib/utils";

interface FileUploaderProps {
  onFileSelect: (file: File | null) => void;
}

const MAX_FILE_SIZE = 20 * 1024 * 1024;

const FileUploader = ({ onFileSelect }: FileUploaderProps) => {
  const [file, setFile] = useState<File | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const selectedFile = acceptedFiles[0] || null;

      setFile(selectedFile);
      onFileSelect(selectedFile);
    },
    [onFileSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      "application/pdf": [".pdf"],
    },
    maxSize: MAX_FILE_SIZE,
  });

  const handleRemoveFile = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setFile(null);
    onFileSelect(null);
  };

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={`
          group relative flex min-h-56 w-full cursor-pointer
          flex-col items-center justify-center overflow-hidden
          rounded-2xl border-2 border-dashed p-6 text-center
          transition-all duration-200
          ${
            isDragActive
              ? "border-violet-500 bg-violet-50 ring-4 ring-violet-100"
              : file
                ? "border-violet-200 bg-violet-50/50 hover:border-violet-300"
                : "border-gray-200 bg-gray-50/70 hover:border-violet-300 hover:bg-violet-50/50"
          }
        `}
      >
        <input {...getInputProps()} />

        {file ? (
          <div
            className="flex w-full items-center gap-4 rounded-xl border border-gray-100 bg-white p-4 text-left shadow-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-red-50">
              <img
                src="/images/pdf.png"
                alt="PDF file"
                className="size-8 object-contain"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p
                className="truncate text-sm font-semibold text-gray-800"
                title={file.name}
              >
                {file.name}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {formatBytes(file.size)} · PDF document
              </p>

              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Ready to analyze
              </p>
            </div>

            <button
              type="button"
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-500"
              onClick={handleRemoveFile}
              aria-label="Remove selected PDF"
              title="Remove PDF"
            >
              <img
                src="/icons/cross.svg"
                alt=""
                className="size-4"
              />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div
              className={`
                mb-4 flex size-14 items-center justify-center
                rounded-2xl transition-colors
                ${
                  isDragActive
                    ? "bg-violet-100"
                    : "bg-white shadow-sm ring-1 ring-gray-100 group-hover:bg-violet-100"
                }
              `}
            >
              <img
                src="/icons/info.svg"
                alt=""
                className="size-8 object-contain"
              />
            </div>

            <p className="text-base font-semibold text-gray-800">
              {isDragActive ? "Drop your resume here" : "Upload your resume"}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              <span className="font-semibold text-violet-600">
                Click to browse
              </span>{" "}
              or drag and drop
            </p>

            <div className="mt-4 flex items-center gap-2">
              <span className="rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-500">
                PDF
              </span>
              <span className="text-xs text-gray-400">
                Maximum file size: {formatBytes(MAX_FILE_SIZE)}
              </span>
            </div>
          </div>
        )}
      </div>

      <p className="mt-3 text-center text-xs text-gray-400">
        For the best results, upload a clear, text-based PDF resume.
      </p>
    </div>
  );
};

export default FileUploader;
