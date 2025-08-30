import React, { useState } from 'react';
import { getUserwiseChecklistController } from '../../services/ChekListServices';

// Table Component
const ChecklistTable = (userRole) => {
  const [rawData, setRawData] = useState([])

  useState(() => {
    if(userRole.role === 'area manager'){
    const fetch = async () => {
      const siteWisedata = await getUserwiseChecklistController()
      setRawData(siteWisedata.data)
    }
    fetch()
    }
  }, [userRole])

  const groupedData = rawData.reduce((acc, item) => {
  const key = `${item.user_name}-${item.site_name}`;
  if (!acc[key]) {
    acc[key] = {
      user: item.user_name,
      site: item.site_name,
      opening: { filled: false, time: null },
      closing: { filled: false, time: null }
    };
  }

  const checklist = {
    filled: item.status === 'Filled',
    time: item.submitted_on
  };

  if (item.checklist_type === 'Opening') {
    acc[key].opening = checklist;
  } else if (item.checklist_type === 'Closing') {
    acc[key].closing = checklist;
  }

  return acc;
}, {});

const finalData = Object.values(groupedData);

// Icon + Time Component
const StatusCell = ({ data }) => {
  return (
    <div className="flex flex-col items-center">
      <span className={`text-xl ${data.filled ? 'text-green-500' : 'text-red-500'}`}>
        {data.filled ? '✅' : '❌'}
      </span>
      {data.filled && data.time && (
        <span className="text-xs text-gray-600 mt-1">{data.time}</span>
      )}
    </div>
  );
};

  return (
    <div className="overflow-x-auto p-4">
      <table className="min-w-full border border-gray-300 text-sm">
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className="p-2 border">User</th>
            <th className="p-2 border">Location</th>
            <th className="p-2 border text-center">Opening</th>
            <th className="p-2 border text-center">Closing</th>
          </tr>
        </thead>
        <tbody>
          {finalData.map((item, index) => (
            <tr key={index} className="border-t hover:bg-gray-50">
              <td className="p-2 border">{item.user}</td>
              <td className="p-2 border">{item.site}</td>
              <td className="p-2 border text-center">
                <StatusCell data={item.opening} />
              </td>
              <td className="p-2 border text-center">
                <StatusCell data={item.closing} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ChecklistTable;
