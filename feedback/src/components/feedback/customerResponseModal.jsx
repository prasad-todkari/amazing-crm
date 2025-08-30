import { useState, useEffect } from "react";

const CustomerResponseModal = ({ 
    isOpen, 
    onClose, 
    feedback, 
    onSubmit,
     loading 
}) => {
    const [responseMethod, setResponseMethod] = useState("");
    const [comment, setComment] = useState("");
    const [updatedStatus, setUpdatedStatus] = useState("");
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (isOpen) {
            setResponseMethod("");
            setComment("");
            setUpdatedStatus("");
            setErrors({});
        }
    }, [isOpen]);

    if (!isOpen || !feedback) return null;

    const validate = () => {
        const newErrors = {};
        if (!responseMethod) {
            newErrors.responseMethod = "Please select a response method.";
        }
        if (!updatedStatus) {
            newErrors.updatedStatus = "Please select a final status.";
        }
        if (!comment.trim() || comment.trim().length < 20) {
            newErrors.comment = "Comment must be at least 20 characters.";
        }
        return newErrors;
    };

    const isFormValid = () => {
        return (
            responseMethod &&
            updatedStatus &&
            comment.trim().length >= 20
        );
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const newErrors = validate();
        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }
        if (loading) return; // Prevent multiple clicks
        onSubmit({
            feedbackId: feedback.feedback_id,
            guestid: feedback.guestid,
            responseMethod,
            comment: comment.trim(),
            updatedStatus,
            respondedAt: new Date().toISOString(),
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-lg m-4">
                <h2 className="text-xl font-semibold mb-2">Respond to Feedback</h2>
                <p className="mb-4 text-sm text-gray-600">
                    Responding to: <span className="font-medium">{feedback.user}</span> (ID: {feedback.feedback_id})
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        {/* Response Method */}
                        <div>
                            <label htmlFor="responseMethod" className="block text-sm font-medium text-gray-700 mb-1">
                                Response Method
                            </label>
                            <select
                                id="responseMethod"
                                value={responseMethod}
                                onChange={(e) => setResponseMethod(e.target.value)}
                                className={`w-full p-2 border rounded-md shadow-sm ${
                                    errors.responseMethod ? "border-red-500" : "border-gray-300"
                                }`}
                            >
                                <option value="" disabled>
                                    -- Select Response Method --
                                </option>
                                <option value="Over Phone">Over Phone</option>
                                <option value="Over WhatsApp">Over WhatsApp</option>
                                <option value="Over Email">Over Email</option>
                            </select>
                            {errors.responseMethod && (
                                <p className="text-sm text-red-600 mt-1">{errors.responseMethod}</p>
                            )}
                        </div>

                        {/* Comment */}
                        <div>
                            <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-1">
                                Discussion Details
                            </label>
                            <textarea
                                id="comment"
                                rows="4"
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                className={`w-full p-2 border rounded-md shadow-sm ${
                                    errors.comment ? "border-red-500" : "border-gray-300"
                                }`}
                                placeholder="Enter details of the conversation..."
                            ></textarea>
                            {errors.comment && (
                                <p className="text-sm text-red-600 mt-1">{errors.comment}</p>
                            )}
                        </div>

                        {/* Final Status */}
                        <div>
                            <label htmlFor="updatedStatus" className="block text-sm font-medium text-gray-700 mb-1">
                                Final Status
                            </label>
                            <select
                                id="updatedStatus"
                                value={updatedStatus}
                                onChange={(e) => setUpdatedStatus(e.target.value)}
                                className={`w-full p-2 border rounded-md shadow-sm ${
                                    errors.updatedStatus ? "border-red-500" : "border-gray-300"
                                }`}
                            >
                                <option value="" disabled>
                                    -- Select Final Status --
                                </option>
                                <option value="Satisfied">Satisfied</option>
                                <option value="Not Satisfied">Not Satisfied</option>
                                <option value="Waiting for improvements">Waiting for improvements</option>
                            </select>
                            {errors.updatedStatus && (
                                <p className="text-sm text-red-600 mt-1">{errors.updatedStatus}</p>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!isFormValid() || loading}
                            className={`px-4 py-2 rounded-md text-white flex items-center justify-center ${
                                !isFormValid() || loading
                                    ? "bg-blue-400 cursor-not-allowed"
                                    : "bg-blue-600 hover:bg-blue-700"
                            }`}
                        >
                            {loading ? (
                                <svg
                                    className="animate-spin h-5 w-5 text-white"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <circle
                                        className="opacity-25"
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                    ></circle>
                                    <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                                    ></path>
                                </svg>
                            ) : (
                                "Submit Response"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CustomerResponseModal;
