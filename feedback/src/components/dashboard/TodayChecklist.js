const TodaySubmissionTable = ({ submissions }) => {
  // submissions = [{ site: 'Site A', city: 'Pune', submitted: true }]
  return (
    <div className="bg-slate-100 p-4 rounded-xl text-dark mt-6">
      <h4 className="text-slate-600 mb-3 text-lg font-semibold">Today's Submissions</h4>
      <table className="w-full text-left border-collapse text-sm">
        <thead className="text-slate-800 border-b border-slate-700">
          <tr>
            <th className="py-2">Site</th>
            <th>City</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {submissions.map((site, idx) => (
            <tr key={idx} className="border-t border-slate-700">
              <td className="py-2">{site.site}</td>
              <td>{site.city}</td>
              <td>
                <span
                  className={`inline-block px-2 py-1 text-xs rounded-full ${
                    site.submitted ? "bg-green-200 text-green-600" : "bg-red-200 text-red-600"
                  }`}
                >
                  {site.submitted ? "Submitted" : "Not Submitted"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TodaySubmissionTable