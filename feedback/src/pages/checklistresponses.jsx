import React, { useState, useEffect } from "react";
import Select from "react-select";
import ChecklistDetailsModal from "../components/CheckList/ChecklistDetailModal";
import ChecklistImageModal from "../components/CheckList/ChecklistImageModal";
import { getSiteWisedetails } from "../services/ChekListServices";
import LoadingSpinner from "../components/common/LoadingSpinner";

// Helper to get badge colors based on status
const statusColors = {
  Completed: "bg-green-100 text-green-700",
  Pending: "bg-rose-100 text-rose-700",
};

const ChecklistDashboard = () => {
  const [locationFilter, setLocationFilter] = useState(null);
  const [locationsData, setLocationsData] = useState([]);
  const [siteOptions, setSiteOptions] = useState([]);
  const [selectedDate, setSelectedDate] = useState(""); // single date instead of range
  const [selectedImage, setSelectedImage] = useState(null);
  const [selectedChecklist, setSelectedChecklist] = useState(null);
  const [loading, setLoading] = useState(false);

  const openModal = (imgUrl) => setSelectedImage(imgUrl);
  const closeModal = () => setSelectedImage(null);
  const openChecklistModal = (checklist) => setSelectedChecklist(checklist);
  const closeChecklistModal = () => setSelectedChecklist(null);

  // Helpers to format date & time
  const formatDate = (dateTimeStr) => {
    if (!dateTimeStr) return "";
    const date = new Date(dateTimeStr);
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateTimeStr) => {
    if (!dateTimeStr) return "";
    const date = new Date(dateTimeStr);
    return date.toLocaleString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // API call function
  const fetchData = async (params, buildOptions = false) => {
    setLoading(true);
    try {
      const response = await getSiteWisedetails(params);
      const rawData = response.data;
      console.log(rawData)
      // group by site + date
      const grouped = rawData.reduce((acc, item) => {
        const key = `${item.id}_${item.submitted_date}`;
        if (!acc[key]) {
          acc[key] = {
            siteId: item.id,
            siteName: item.name,
            checklistType: "Daily Checklist",
            opening: {
              status: item.opening_status || "Not Filled",
              time: item.opening_time,
              chkId: item.opening_chkid,
            },
            closing: {
              status: item.closing_status || "Not Filled",
              time: item.closing_time,
              chkId: item.closing_chkId,
            },
            users: [],
          };
        }

        if (item.user_name) {
          acc[key].users.push(item.user_name);
        }

        return acc;
      }, {});

      setLocationsData(Object.values(grouped));

      // Build dropdown options only on first load
      if (buildOptions) {
        const uniqueSites = [
          ...new Map(
            Object.values(grouped).map((site) => [
              site.siteId,
              { value: site.siteId, label: site.siteName },
            ])
          ).values(),
        ];
        setSiteOptions(uniqueSites);
      }
    } catch (error) {
      console.error("Error fetching site details:", error);
    } finally {
      setLoading(false);
    }
  };
  console.log(locationsData);

  // Initial Load -> call with today date
  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setSelectedDate(today);
    fetchData({ location: null, date: today }, true);
  }, []);

  // Handle Search Click
  const handleSearch = () => {
    fetchData({
      location: locationFilter ? locationFilter.value : null,
      date: selectedDate || null,
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:space-x-6 space-y-4 sm:space-y-0 mb-6">
          <div className="flex-1">
            <label
              htmlFor="locationSearch"
              className="block mb-1 font-semibold text-gray-700"
            >
              Select Location
            </label>
            <Select
              id="locationSearch"
              options={siteOptions}
              value={locationFilter}
              onChange={setLocationFilter}
              placeholder="Choose a location..."
              isClearable
              className="react-select-container"
              classNamePrefix="react-select"
            />
          </div>

          <div>
            <label
              htmlFor="dateSelect"
              className="block mb-1 font-semibold text-gray-700"
            >
              Select Date
            </label>
            <input
              id="dateSelect"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-slate-400 max-w-[180px]"
            />
          </div>

          {/* Search button */}
          <button
            type="button"
            onClick={handleSearch}
            className="bg-slate-600 text-white px-4 py-2 rounded-md shadow hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-400"
          >
            Search
          </button>
        </div>
        {loading && <LoadingSpinner />}
        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {locationsData.length > 0 ? (
            locationsData.map(({ siteId, siteName, checklistType, opening, closing, chkId }) => (
              <div
                key={siteId}
                className="bg-white p-6 rounded-lg shadow-sm border border-gray-200"
              >
                {/* Header */}
                <div className="mb-3">
                  <h3 className="text-gray-800 font-semibold">{siteName}</h3>
                  <p className="text-sm text-gray-500">{checklistType}</p>
                </div>

                {/* Opening and Closing */}
                <div className="space-y-4 mb-4">
                  {/* Opening */}
                  <div className="bg-gray-50 rounded-lg p-2">
                    <div className="flex justify-between items-center space-x-4">
                      <span className="text-sm font-semibold text-gray-700">Opening</span>
                      <span
                        className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-full ${statusColors[opening.status] || "bg-gray-200 text-gray-700"
                          }`}
                      >
                        {opening.status}
                      </span>
                    </div>

                    {opening.status === "Completed" && (
                      <>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-sm text-gray-600">{formatDate(opening.time)}</span>
                          -
                          <span className="text-sm text-gray-600">{formatTime(opening.time)}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            openChecklistModal({
                              siteId,
                              siteName,
                              chkId: opening.chkId,
                              type: "Opening",
                            })
                          }
                          className="mt-2 w-full border border-gray-200 rounded-md px-3 py-2 text-sm text-gray-700 font-semibold hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        >
                          View Opening Details
                        </button>
                      </>
                    )}
                  </div>

                  {/* Closing */}
                  <div className="bg-gray-50 rounded-lg p-2">
                    <div className="flex justify-between items-center space-x-4">
                      <span className="text-sm font-semibold text-gray-700">Closing</span>
                      <span
                        className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-full ${statusColors[closing.status] || "bg-gray-200 text-gray-700"
                          }`}
                      >
                        {closing.status}
                      </span>
                    </div>

                    {closing.status === "Completed" && (
                      <>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-sm text-gray-600">{formatDate(closing.time)}</span>
                          -
                          <span className="text-sm text-gray-600">{formatTime(closing.time)}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            openChecklistModal({
                              siteId,
                              siteName,
                              chkId: closing.chkId,
                              type: "Closing",
                            })
                          }
                          className="mt-2 w-full border border-gray-200 rounded-md px-3 py-2 text-sm text-gray-700 font-semibold hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400"
                        >
                          View Closing Details
                        </button>
                      </>
                    )}
                  </div>
                </div>

              </div>
            ))
          ) : (
            <p className="col-span-full text-center text-gray-500 mt-10">
              No locations found for the selected filters.
            </p>
          )}
        </div>

        {/* Modals */}
        {selectedChecklist && (
          <ChecklistDetailsModal
            checklist={selectedChecklist}
            onClose={closeChecklistModal}
            onImageClick={openModal}
          />
        )}
        {selectedImage && (
          <ChecklistImageModal imageUrl={selectedImage} onClose={closeModal} />
        )}
      </div>
    </div>
  );
};

export default ChecklistDashboard;
