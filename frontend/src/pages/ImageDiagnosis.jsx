import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  CameraIcon,
  ArrowUpTrayIcon,
  MagnifyingGlassCircleIcon,
} from "@heroicons/react/24/outline";
import Card from "../components/common/Card";
import Button from "../components/ui/Button";
import { imageAnalyzer, searchNearbyDoctors } from "../api/analyzer";
import { useAuth } from "../hooks/useAuth";

const ImageDiagnosis = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [doctorLoading, setDoctorLoading] = useState(false);
  const [doctorResults, setDoctorResults] = useState(null);
  const [error, setError] = useState(null);

  // 📸 Handle file upload
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setAnalysisResult(null);
      setDoctorResults(null);
      setError(null);
    }
  };

  // 🧠 Analyze image via AI API
  const handleAnalyze = async () => {
    if (!file) {
      setError("Please select an image file first.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await imageAnalyzer(file);

      if (!result.success) {
        throw new Error("Analysis failed: " + result.message);
      }

      setAnalysisResult(result.analysis);

      // Optionally save to backend for user history
      // if (user) await saveHealthRecord({ type: 'Image Diagnosis', ...result.analysis });

    } catch (err) {
      console.error(err);
      setError(
        `Analysis Error: ${err.message || "Could not process image."}`
      );
    } finally {
      setLoading(false);
    }
  };

  // 🩺 Find nearby doctors using Maps API
  const handleFindDoctors = async () => {
    if (!analysisResult) {
      setError("Analyze image before searching for doctors.");
      return;
    }

    setDoctorLoading(true);
    setDoctorResults(null);
    setError(null);

    const mockLat = 19.0760; // Mumbai
    const mockLng = 72.8777;
    const query = analysisResult?.label
      ? `${analysisResult.label} specialist`
      : "general physician";

    try {
      const results = await searchNearbyDoctors(mockLat, mockLng, query);
      setDoctorResults(results.results);
    } catch (err) {
      console.error(err);
      setError("Could not fetch nearby doctors.");
    } finally {
      setDoctorLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold flex items-center gap-2 text-gray-800">
        <CameraIcon className="h-7 w-7 text-[#9EFCFF]" />
        {t("image_diagnosis")}
      </h1>

      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 🔹 File Upload Section */}
          <div className="space-y-4">
            <label
              htmlFor="image-upload"
              className="block text-lg font-medium text-gray-700"
            >
              Upload Image (Skin, X-Ray, Report etc.)
            </label>

            <div
              className="mt-1 flex justify-center items-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:border-[#9EFCFF]/70 transition duration-150"
              onClick={() => document.getElementById("image-upload").click()}
              role="button"
              tabIndex="0"
            >
              <div className="space-y-2 text-center">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="mx-auto max-h-40 rounded-lg object-contain shadow-md"
                  />
                ) : (
                  <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-gray-400" />
                )}
                <div className="flex text-sm text-gray-600 justify-center">
                  <span className="cursor-pointer font-medium text-[#9EFCFF] hover:text-[#7DD3FC]">
                    Click to upload
                  </span>
                  <p className="pl-1">or drag & drop</p>
                </div>
                {file && (
                  <p className="text-xs text-gray-500 mt-1">{file.name}</p>
                )}
              </div>

              <input
                id="image-upload"
                name="image-upload"
                type="file"
                className="sr-only"
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>

            <Button
              onClick={handleAnalyze}
              className="w-full"
              disabled={!file || loading}
            >
              {loading ? "Analyzing..." : t("start_analysis")}
            </Button>

            {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          </div>

          {/* 🔹 Analysis Result Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-800 border-b pb-2">
              Analysis Result
            </h2>

            {analysisResult ? (
              <div className="space-y-3">
                <p>
                  <strong>Issue:</strong>{" "}
                  <span className="text-[#9EFCFF] font-semibold">
                    {analysisResult.label}
                  </span>
                </p>
                <p>
                  <strong>Risk Level:</strong>{" "}
                  <span
                    className={`font-semibold ${
                      analysisResult.risk?.includes("Low")
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {analysisResult.risk}
                  </span>
                </p>

                <p>
                  <strong>Precautions:</strong>
                </p>
                <ul className="list-disc list-inside text-sm pl-4 space-y-1">
                  {analysisResult.precautions?.map((p, i) => (
                    <li key={i} className="text-gray-700">
                      {p}
                    </li>
                  ))}
                </ul>

                <div className="pt-2 border-t mt-3">
                  <p className="text-xs text-gray-500 italic">
                    {analysisResult.disclaimer}
                  </p>
                </div>

                <Button
                  onClick={handleFindDoctors}
                  variant="secondary"
                  className="w-full mt-4 flex items-center justify-center gap-2"
                  disabled={doctorLoading}
                >
                  {doctorLoading ? "Searching..." : t("nearby_doctors")}
                  <MagnifyingGlassCircleIcon className="h-5 w-5" />
                </Button>

                {doctorResults && (
                  <div className="mt-4 border-t pt-3">
                    <p className="font-semibold mb-2">Nearby Specialists:</p>
                    <ul className="list-disc list-inside text-sm pl-4 space-y-1">
                      {doctorResults.length > 0 ? (
                        doctorResults.map((doc, i) => (
                          <li key={i} className="text-gray-700">
                            {doc.name} — {doc.vicinity}
                          </li>
                        ))
                      ) : (
                        <li className="text-gray-500">
                          No doctors found nearby.
                        </li>
                      )}
                      <li className="text-xs text-blue-500 pt-1">
                        Note: Using mock coordinates (Mumbai) for demo.
                      </li>
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-10">
                Upload an image and click "Start Analysis" to see results.
              </p>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ImageDiagnosis;
