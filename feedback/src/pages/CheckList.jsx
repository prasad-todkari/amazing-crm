import { useState, useEffect } from "react";
import useQuery from "../hooks/useQuery";
import { getFormData, submitChecklist } from "../services/ChekListServices";
import SectionProgress from "../components/CheckList/SectionProgress";
import QuestionItem from "../components/CheckList/QuestionItem";
import NavigationButtons from "../components/CheckList/NavigationButtons";

const ChecklistForm = () => {
  const query = useQuery();
  const formId = query.get("formId");
  const siteId = query.get("siteId");

  const [formTitle, setFormTitle] = useState("");
  const [questions, setQuestions] = useState([]);
  const [sectionIndex, setSectionIndex] = useState(0);
  const [responses, setResponses] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false); // New state for submission

  const storageKey = `checklist_${formId}`;

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.responses) setResponses(parsed.responses);
        if (typeof parsed.sectionIndex === "number") setSectionIndex(parsed.sectionIndex);
      } catch (e) {
        console.error("Failed to parse saved data", e);
      }
    }
  }, [storageKey]);

  useEffect(() => {
    const loadForm = async () => {
      try {
        const result = await getFormData({ formId, siteId });
        setFormTitle(result.data.title);
        setQuestions(result.data.questions);
      } catch (err) {
        setError("Unable to load form: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    loadForm();
  }, [formId, siteId]);

  useEffect(() => {
    if (!formId) return;
    const dataToSave = {
      responses,
      sectionIndex
    };
    localStorage.setItem(storageKey, JSON.stringify(dataToSave));
  }, [responses, sectionIndex, formId, storageKey]);

  const sections = Array.from(
    new Map(questions.map(q => [q.sect_id, { id: q.sect_id, name: q.section }])).values()
  );

  const currentSection = sections[sectionIndex]?.name || sections[0]?.name;
  const sectionQuestions = questions.filter(q => q.sect_id === sections[sectionIndex]?.id);

  const handleResponse = (questionId, value) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] || {}),
        response: value,
      }
    }));
  };

  const handleImageChange = (questionId, file) => {
    const validTypes = ['image/jpeg', 'image/png'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload a JPEG or PNG image.');
      return;
    }
    const imageUrl = URL.createObjectURL(file);
    setResponses(prev => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] || {}),
        image: imageUrl,
        file,
        imageUrlFromDB: null,
      }
    }));
  };

  const validateSection = () => {
    for (let q of sectionQuestions) {
      const res = responses[q.chkque_id];
      if (!res?.response) {
        return { valid: false, message: `Please answer the question: "${q.question}"` };
      }
      if (q.isimg_require === true && !res?.image) {
        return { valid: false, message: `Please upload the required image for: "${q.question}"` };
      }
    }
    return { valid: true };
  };

  const handleNext = () => {
    const result = validateSection();
    if (!result.valid) {
      alert(result.message);
      return;
    }
    setSectionIndex(prev => prev + 1);
  };

  const handleSubmit = async () => {
    const result = validateSection();
    if (!result.valid) {
      alert(result.message);
      return;
    }

    setSubmitting(true); // Start loading

    const formData = new FormData();
    const payload = { formId, siteId, totalScore: 0, responses: [] };

    questions.forEach(q => {
      const res = responses[q.chkque_id];
      if (!res || !res.response) return;

      const score = res.response === "Yes" ? (q.score || 0) : 0;
      payload.totalScore += score;

      let imageFilename = null;

      if (res.file instanceof File) {
        const ext = res.file.name
          ? res.file.name.substring(res.file.name.lastIndexOf('.'))
          : '.jpg';
        imageFilename = `image_${q.chkque_id}${ext}`;
        formData.append(`images_${q.chkque_id}`, res.file, imageFilename);
      } else if (res.imageUrlFromDB && res.imageUrlFromDB.trim() !== '') {
        imageFilename = res.imageUrlFromDB;
      }

      payload.responses.push({
        chkque_id: q.chkque_id,
        sect_id: q.sect_id,
        response: res.response,
        imageUrl: imageFilename,
        score
      });
    });

    formData.append("data", JSON.stringify(payload));

    try {
      await submitChecklist(formData);
      alert("Form submitted successfully!");
      localStorage.removeItem(storageKey);
      Object.values(responses).forEach(res => {
        if (res.image && res.image.startsWith('blob:')) URL.revokeObjectURL(res.image);
      });
      window.location.href = "/";
    } catch (error) {
      console.error(error);
      alert(`Submission failed: ${error.message}`);
    } finally {
      setSubmitting(false); // Stop loading
    }
  };

  const totalQuestions = questions.length;
  const answeredQuestions = questions.filter(q => {
    const res = responses[q.chkque_id];
    if (!res?.response) return false;
    if (q.isimg_require === true && !res?.image) return false;
    return true;
  }).length;
  const progress = Math.round((answeredQuestions / totalQuestions) * 100);

  if (loading) return <p className="text-center mt-8">Loading form...</p>;
  if (error) return <p className="text-center mt-8 text-red-500">{error}</p>;

  return (
    <div className="bg-slate-100 min-h-screen p-4 sm:p-6 relative">
      {/* Full-screen loading overlay */}
      {submitting && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" aria-busy="true">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-t-4 border-gray-200 border-t-blue-500 rounded-full animate-spin" aria-label="Submitting form"></div>
            <p className="mt-4 text-white text-lg">Submitting...</p>
          </div>
        </div>
      )}
      <div className="max-w-3xl mx-auto space-y-6">
        <SectionProgress
          progress={progress}
          section={sectionIndex + 1}
          total={sections.length}
          title={formTitle}
        />
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow">
          <h2 className="text-xl font-semibold text-slate-700 mb-4">{currentSection}</h2>
          {sectionQuestions.map((item, idx) => (
            <QuestionItem
              key={item.chkque_id}
              item={item}
              response={responses[item.chkque_id]}
              onRespond={(val) => handleResponse(item.chkque_id, val)}
              onImageUpload={(file) => handleImageChange(item.chkque_id, file)}
            />
          ))}
          <NavigationButtons
            isFirst={sectionIndex === 0}
            isLast={sectionIndex === sections.length - 1}
            onPrevious={() => setSectionIndex(prev => prev - 1)}
            onNext={handleNext}
            onSubmit={handleSubmit}
            disabled={submitting} // Disable buttons during submission
          />
        </div>
      </div>
    </div>
  );
};

export default ChecklistForm;