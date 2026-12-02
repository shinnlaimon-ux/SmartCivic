import { useRef } from 'react';
import { AttachmentChip } from './AttachmentChip';

function formatBytes(bytes) {
  if (!bytes) return '120 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function FileDropzone({
  title = 'Upload images or documents',
  hint = 'JPG, PNG or PDF, up to 10 MB each',
  files = [],
  onAddFiles,
  onRemoveFile,
}) {
  const inputRef = useRef(null);

  const handleFiles = (fileList) => {
    if (!fileList || !fileList.length || !onAddFiles) return;
    const mapped = Array.from(fileList).map((f) => ({
      name: f.name,
      size: formatBytes(f.size),
    }));
    onAddFiles(mapped);
  };

  return (
    <div
      className="drop"
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        handleFiles(e.dataTransfer?.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.pdf"
        style={{ display: 'none' }}
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <b>{title}</b>
      {hint && <p>{hint}</p>}
      {files.length > 0 && (
        <div className="row" style={{ justifyContent: 'center', marginTop: 8 }}>
          {files.map((file) => (
            <AttachmentChip
              key={file.name}
              name={file.name}
              size={file.size}
              onRemove={onRemoveFile}
            />
          ))}
        </div>
      )}
    </div>
  );
}
