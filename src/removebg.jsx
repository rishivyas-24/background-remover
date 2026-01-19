import { useRef, useState } from "react";
import { removeBackground } from "@imgly/background-removal";
import { Download, Loader2, Upload, X } from "lucide-react";

export default function RemoveBgPage() {
  const [file, setFile] = useState(null);
  const [resultUrl, setResultUrl] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState(null);
  const inputRef = useRef(null);

  const handleFile = (selectedFile) => {
    if (!selectedFile.type.startsWith("image/")) {
      setError("Please upload an image file (JPG, PNG)");
      setFile(null);
      setPreview(null);
      return;
    }

    // Validate file size: max 5MB
    // if (selectedFile.size > 5 * 1024 * 1024) {
    //   setError("Image too large. Max 5MB.");
    //   setFile(null);
    //   setPreview(null);
    //   return;
    // }

    // Clear previous state
    setError(null);
    setFile(selectedFile);
    setResultUrl(null);

    // Generate preview
    const reader = new FileReader();
    reader.onload = () => {
      setPreview(reader.result);
    };
    reader.onerror = () => {
      setError("Failed to read image file");
      setPreview(null);
    };
    reader.readAsDataURL(selectedFile);
  };

  // Drag-and-drop handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  };

  // File input handler
  const handleImageUpload = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFile(selectedFile);
    }
  };

  // Clear selected file
  const removeFile = () => {
    setFile(null);
    setPreview(null);
    setResultUrl(null);
    setError(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  // Handle button click to remove background
  const handleRemoveBackground = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      // Remove background and get Blob
      const resultBlob = await removeBackground(file);

      // Create URL from Blob
      const url = URL.createObjectURL(resultBlob);
      setResultUrl(url);
    } catch (error) {
      console.error("Error:", error);
      setError("Failed to remove background");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-6 space-y-6 text-white bg-black min-h-screen">
      <h1 className="text-3xl font-semibold tracking-tight">Background Remover</h1>

      <div className="w-full flex flex-col gap-6 rounded-xl border border-white/10 py-6 shadow-sm bg-gray-900">
        <div className="p-6 w-full">
          {!file ? (
            <div
              className={`flex flex-col items-center justify-center rounded-lg border border-dashed p-12 transition-colors w-full ${dragActive ? "border-white bg-white/5" : "border-white/20"
                }`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
            >
              <Upload className="mb-4 h-10 w-10 text-gray-400" />
              <h3 className="mb-2 text-lg font-medium">Drag & Drop your image</h3>
              <p className="mb-4 text-sm text-gray-500">Supports: JPG, PNG, JPEG</p>

              <button
                onClick={() => inputRef.current?.click()}
                className="py-2 px-4 font-semibold bg-white text-black rounded text-sm hover:bg-white/80 transition"
              >
                Browse Files
              </button>

              <input
                ref={inputRef}
                className="hidden"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
              />
            </div>
          ) : (
            <div className="space-y-4 w-full flex flex-col gap-6 rounded-xl border border-white/10 py-6 shadow-sm bg-gray-800">
              <div className="relative rounded-lg overflow-hidden flex flex-col items-center justify-center w-full bg-black/20">
                {preview ? (
                  <img
                    src={preview}
                    alt="Preview"
                    className="mx-auto max-h-[300px] w-auto object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-[300px] bg-gray-900">
                    <Loader2 className="h-16 w-16 text-gray-500 mb-2 animate-spin" />
                    <p className="text-sm text-gray-400">Loading preview...</p>
                  </div>
                )}
                <button
                  onClick={removeFile}
                  className="py-2 px-4 font-semibold bg-white/10 hover:bg-white/20 transition text-white absolute right-2 top-2 h-8 w-8 rounded-full flex items-center justify-center"
                >
                  <X className="h-4 w-4 shrink-0" />
                </button>
              </div>

              <div className="flex items-center justify-between text-sm">
                <p className="font-medium">{file.name}</p>
                <p className="text-gray-400">
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>
          )}

          <p className="text-gray-500 mt-4 text-sm">
            Processing happens locally on your device. Faster devices produce
            quicker results. For best performance, use images under 5MB.
          </p>

          <button
            onClick={handleRemoveBackground}
            disabled={!file || loading}
            className={`px-4 py-2 rounded w-full flex items-center justify-center gap-2 mt-6 transition ${file && !loading
              ? "bg-white text-black hover:bg-white/80"
              : "bg-gray-700 text-gray-500 cursor-not-allowed"
              }`}
          >
            {loading && <Loader2 className="size-5 shrink-0 animate-spin" />}
            {loading ? "Removing..." : "Remove Background"}
          </button>
        </div>
      </div>

      {resultUrl && <h2 className="text-2xl font-semibold mt-6">Result</h2>}
      {error && <p className="text-red-400">{error}</p>}

      {resultUrl && (
        <div className="space-y-4 w-full flex items-center justify-center border border-white/10 p-6 bg-gray-900 rounded-xl">
          <div className="flex flex-col justify-center w-full">
            <img
              src={resultUrl}
              alt="result"
              className="mx-auto max-h-[300px] w-auto object-contain"
            />

            <a
              href={resultUrl}
              download="no-bg.png"
              className="flex items-center justify-center gap-2 mt-6 px-4 py-2 bg-white text-black rounded hover:bg-white/80 transition"
            >
              <Download className="shrink-0 size-5" />
              Download Image
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
