// components/dashboard/SummaryCards.jsx
import { MapPin, CheckCircle, Clock, Percent } from 'lucide-react'; // optional icons

const SummaryCards = ({ totalSites, submittedSites }) => {
  const pendingSites = totalSites - submittedSites;
  const submissionRate =
    totalSites > 0 ? ((submittedSites / totalSites) * 100).toFixed(1) : 0;

  const cards = [
    {
      title: 'Total Sites',
      value: totalSites,
      icon: <MapPin />,
      iconColor: 'text-slate-600',
      tag: 'Checklist Assigned Sites'
    },
    {
      title: 'Submitted',
      value: submittedSites,
      icon: <CheckCircle />,
      iconColor: 'text-green-600',
      tag: 'No of Sites Filed Checklist'
    },
    {
      title: 'Pending',
      value: pendingSites,
      icon: <Clock />,
      iconColor: 'text-red-600',
      tag: 'Waiting for checklist response'
    },
    {
      title: 'Submission Rate',
      value: `${submissionRate}%`,
      icon: <Percent />,
      iconColor: 'text-slate-600',
      tag: 'Average'
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 my-4">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-slate-100 border rounded-xl p-6 shadow-sm hover:shadow-md transition"
        >
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-500 font-medium">{card.title}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{card.value}</p>
               
            </div>
            <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center hover:shadow-md transition">
              <div className={`text-xl ${card.iconColor}`}>{card.icon}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SummaryCards;
