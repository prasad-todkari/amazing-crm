import React, { useEffect, useState } from "react";
import { getChecklistResponseDetails } from "../../services/ChekListServices"; 
import { CheckCircle, XCircle, Image as ImageIcon } from "lucide-react";

const ChecklistDetailsModal = ({ checklist, onClose, onImageClick }) => {
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState(null);
  const [error, setError] = useState(null);
  console.log(checklist)

  const getGoogleDriveImageUrl = (url) => {
    let fileId = null;

    // Match uc?id= format
    const match1 = url.match(/id=([^&]+)/);
    if (match1) fileId = match1[1];

    // Match /file/d/ format
    const match2 = url.match(/\/d\/([^/]+)\//);
    if (!fileId && match2) fileId = match2[1];

    if (fileId) {
      return `https://lh3.googleusercontent.com/d/${fileId}`;
    }
    return url;
  };

  const handleImageError = (e) => {
    e.target.src = "https://via.placeholder.com/150?text=Image+Not+Found"; // Modern fallback image
    console.error("Failed to load image:", e.target.src);
  };

  useEffect(() => {
    const fetchDetails = async () => {
      if (!checklist?.chkId) return;
      setLoading(true);
      setError(null);

      try {
        const res = await getChecklistResponseDetails(checklist.chkId);
        setDetails(res.data);
      } catch (err) {
        console.error("Error fetching checklist details:", err);
        setError("Failed to load checklist details.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [checklist]);

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-60 flex items-center justify-center z-50 backdrop-blur-sm transition-all duration-300">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto transform transition-all duration-300 scale-100 hover:scale-[1.01]">
        <div className="flex justify-between items-center border-b border-gray-200 pb-4 mb-6">
          <h2 className="text-2xl font-semibold text-gray-900 tracking-tight">
            {checklist.type} Checklist – {checklist.siteName}
          </h2>
          <button 
            onClick={onClose} 
            className="text-gray-500 hover:text-gray-800 transition-colors duration-200 p-2 rounded-full hover:bg-gray-100"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="text-gray-700">
          {loading && (
            <div className="flex justify-center items-center py-6">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          )}
          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</p>
          )}

          {details && (
            <div className="space-y-6">
              {details.map((q, idx) => (
                <div
                  key={idx}
                  className="border border-gray-100 rounded-xl p-6 bg-gradient-to-br from-gray-50 to-white shadow-sm hover:shadow-lg transition-all duration-200"
                >
                  <div className="flex items-start justify-between">
                    <p className="text-base font-medium text-gray-900 leading-relaxed">
                      {q.question_text}
                    </p>
                    {q.answer === "Yes" ? (
                      <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
                    )}
                  </div>

                  <p className="text-sm text-gray-600 mt-2">
                    Answer:{" "}
                    <span
                      className={`font-semibold ${
                        q.answer === "Yes" ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {q.answer}
                    </span>
                  </p>

                  {q.img_url && (
                    <div className="mt-4">
                      <p className="text-xs text-gray-500 mb-2 font-medium">Attached Image:</p>
                      <div className="flex items-center gap-4 flex-wrap">
                        <img
                          src={getGoogleDriveImageUrl(q.img_url)}
                          alt="Checklist"
                          className="w-40 h-40 object-cover rounded-lg border border-gray-200 cursor-pointer hover:opacity-90 transition-all duration-200"
                          onClick={() => onImageClick(getGoogleDriveImageUrl(q.img_url))}
                          onError={handleImageError}
                          loading="lazy"
                        />
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => onImageClick(getGoogleDriveImageUrl(q.img_url))}
                            className="flex items-center gap-1.5 text-blue-600 text-sm font-medium hover:text-blue-800 transition-colors duration-200"
                          >
                            <ImageIcon className="w-4 h-4" /> View Full
                          </button>
                          <a
                            href={getGoogleDriveImageUrl(q.img_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-blue-600 text-sm font-medium hover:text-blue-800 transition-colors duration-200"
                          >
                            <ImageIcon className="w-4 h-4" /> Open in New Tab
                          </a>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 mt-2 italic">
                        If the image is not loading, try the "Open in New Tab" option.
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {!loading && !details && (
            <p className="text-sm text-gray-500 text-center py-6">
              No checklist details available.
            </p>
          )}
        </div>

        <div className="mt-8 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChecklistDetailsModal;