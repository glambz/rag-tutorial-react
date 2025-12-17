import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { FaTrash } from "react-icons/fa";

type Upload = {
  name: string;
  progress: number;
  file: File;
};

type Doc = {
  name: string;
  date: string;
  content?: string;
};

const UploadBox = () => {
  const [selectedDoc, setSelectedDoc] = useState<Doc | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [uploadedDocs, setUploadedDocs] = useState<Doc[]>([]);
  const [docs, setDocs] = useState<Doc[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const rowsPerPage = 10;

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, "0");

    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const handleDelete = async (filename: string) => {
  if (!confirm(`Delete "${filename}" ?`)) return;

  try {
    const res = await axios.delete("http://localhost:8000/delete-document", {
      data: { filename }
    });

    alert(`${res.data.filename} with ${res.data.deleted_vectors} vectors is deleted successfully`);

    // Remove deleted doc from UI
    setDocs((prev) => prev.filter((d) => d.name !== filename));

  } catch (err: any) {
    const detail =
      err.response?.data?.detail || err.message || "Unknown error";

    alert(`Delete failed: ${detail}`);
  }
};

  const handleOpenModal = (doc: Doc) => {
    setSelectedDoc(doc);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedDoc(null);
  };

  const filteredDocs = docs.filter(doc =>
  doc.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredDocs.length / rowsPerPage);

  const paginatedDocs = filteredDocs.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  useEffect(() => {
    setPage(1);
  }, [search]);


  useEffect(() => {
    axios
      .get("http://localhost:8000/documents")
      .then(res => {
        const mapped = res.data.data.map((d: any) => ({
          name: d.fileName,
          date: formatDate(d.uploadedAt),
          content: d.extracted_text,
        }));
        setDocs(mapped);
      })
      .catch(err => console.error(err));
  }, []);

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const fileList = Array.from(files);

    // ✅ Overwrite previous files (reset before adding new ones)
    setUploads([]);
    setUploadedDocs([]);

    fileList.forEach((file) => {
      const newUpload: Upload = { name: file.name, progress: 0, file };
      setUploads((prev) => [...prev, newUpload]);

      const interval = setInterval(() => {
        setUploads((prev) =>
          prev.map((u) =>
            u.name === file.name && u.progress < 100
              ? { ...u, progress: u.progress + 10 }
              : u
          )
        );
      }, 200);

      setTimeout(() => {
        clearInterval(interval);
        setUploadedDocs((prev) => [
          { name: file.name, date: new Date().toLocaleString() },
          ...prev,
        ]);
      }, 2000);
    });
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    handleFileSelect(files);
  };

  const handleSendToServer = async () => {
  if (uploads.length === 0) return;

  setIsUploading(true);
  const formData = new FormData();
  uploads.forEach((u) => formData.append("files", u.file));

  try {
    const res = await axios.post(
      "http://localhost:8000/upload-pdf",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );

    const msg = res.data.message;
    const files = JSON.stringify(res.data.files, null, 2);

    alert(`${msg}\nresult: ${files}`);

    setUploads([]);
    setUploadedDocs([]);

  } catch (err: any) {
    const data = err.response?.data;

    const msg = data?.message || "failed";
    const files = JSON.stringify(data?.files || [], null, 2);

    alert(`${msg}\nresult: ${files}`);
    
    console.error("Error uploading files:", err);
  } finally {
    setIsUploading(false);
  }
};

  const allUploaded =
    uploads.length > 0 && uploads.every((u) => u.progress === 100);

  return (
    <div>
      <p className="font-semibold mb-3">
        {uploadedDocs.length} documents are uploaded
      </p>

      <div
        onClick={handleUploadClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-md p-6 bg-white dark:bg-gray-800 shadow-sm cursor-pointer relative transition-all ${
          isDragging
            ? "border-blue-500 bg-blue-50 dark:bg-gray-700"
            : "border-gray-300 dark:border-gray-700"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileInputChange}
          className="hidden"
        />

        {/* Overlay text */}
        {uploads.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <p className="text-gray-500 dark:text-gray-400 text-center opacity-60">
              Click here to upload files
              <br />
              or drop files here
            </p>
          </div>
        )}

        {/* Upload progress bars */}
        <div className="space-y-3">
          {uploads.map((u) => (
            <div key={u.name}>
              <div className="text-sm font-medium">{u.name}</div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                <div
                  className="bg-blue-500 h-2 rounded-full transition-all"
                  style={{ width: `${u.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Send to server button */}
        {uploads.length > 0 && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleSendToServer();
            }}
            disabled={isUploading || !allUploaded}
            className={`mt-5 w-full font-semibold py-2 rounded-md transition-colors ${
              isUploading || !allUploaded
                ? "bg-gray-400 dark:bg-gray-600 text-white cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
          >
            {isUploading
              ? "Uploading..."
              : allUploaded
              ? "Send to Server"
              : "Wait for uploads to finish..."}
          </button>
        )}
      </div>
      {/* Upload history */}
        {docs.length > 0 && (
          <div>
            <div className="flex items-center justify-between mt-6 mb-2">
              <h3 className="text-lg font-semibold">Upload History</h3>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search documents..."
                className="border px-3 py-1 rounded-md text-sm dark:bg-gray-800 dark:border-gray-600"
              />
            </div>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-700 border-b dark:border-gray-600">
                  <th className="text-left py-2 px-3">Document Name</th>
                  <th className="text-left py-2 px-3">Uploaded At</th>
                  <th className="text-left py-2 px-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedDocs.map((doc, i) => (
                  <tr
                    key={i}
                    className="border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    <td
                      className="py-2 px-3 text-blue-600 dark:text-blue-400 cursor-pointer underline"
                      onClick={() => handleOpenModal(doc)}
                    >
                      {doc.name}
                    </td>
                    <td className="py-2 px-3">{doc.date}</td>
                    <td className="py-2 px-3">
                      <FaTrash
                        className="text-red-600 cursor-pointer hover:text-red-800"
                        onClick={() => handleDelete(doc.name)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-end mt-3 space-x-2 text-sm">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className={`px-3 py-1 rounded-md border dark:border-gray-600 ${
                  page === 1 ? "opacity-40 cursor-not-allowed" : "hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                Prev
              </button>

              <span className="px-2 py-1">
                Page {page} / {totalPages || 1}
              </span>

              <button
                disabled={page === totalPages || totalPages === 0}
                onClick={() => setPage((p) => p + 1)}
                className={`px-3 py-1 rounded-md border dark:border-gray-600 ${
                  page === totalPages || totalPages === 0
                    ? "opacity-40 cursor-not-allowed"
                    : "hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                Next
              </button>
            </div>
          </div>
        )}
        {showModal && selectedDoc && (
        <div
          className="
            fixed inset-0 bg-black/50 flex items-center justify-center z-50
          "
          onClick={closeModal}  // click outside closes modal
        >
          <div
            className="
              bg-white dark:bg-gray-800 rounded-lg shadow-lg
              w-[70%] max-w-[900px]
              max-h-[60%]
              flex flex-col
              p-5
            "
            onClick={(e) => e.stopPropagation()}
          >
            {/* FIXED TITLE — always visible */}
            <h2 className="text-xl font-semibold mb-3 text-center shrink-0">
              {selectedDoc.name}
            </h2>

            {/* SCROLLABLE CONTENT ONLY */}
            <div
              className="
                text-sm whitespace-pre-wrap text-gray-800 dark:text-gray-300
                overflow-y-auto
                text-center
                grow
                pr-2
              "
            >
              {selectedDoc.content ?? "No content available."}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadBox;
