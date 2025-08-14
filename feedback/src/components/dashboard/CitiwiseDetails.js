import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#22C55E", "#35383dff"]; // green-500 and slate-400

// Example data: [{ city: 'Pune', submitted: 7, total: 10 }, ...]
const CitySubmissionPieChart = ({ data }) => {
  // Transform to format: [{ name: 'Pune - Submitted', value: 7 }, ...]
  const chartData = data.flatMap((item) => [
    {
      name: `${item.city} - Submitted`,
      value: item.submitted,
      city: item.city,
      type: "Submitted",
    },
    {
      name: `${item.city} - Pending`,
      value: item.total - item.submitted,
      city: item.city,
      type: "Pending",
    },
  ]);

  return (
    <div className="bg-slate-100 p-4 rounded-xl text-white mt-6">
      <h4 className="text-slate-700 mb-2 text-lg font-semibold">
        City-wise Submission (Pie)
      </h4>
      <ResponsiveContainer width="100%" height={350}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={120}
            innerRadius={60}
            label={({ name }) => name.split(" - ")[0]} // show only city name
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.type === "Submitted" ? COLORS[0] : COLORS[1]}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value, name, props) => [`${value} sites`, name]}
            contentStyle={{ backgroundColor: "#1E293B", borderColor: "#64748B" }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CitySubmissionPieChart;