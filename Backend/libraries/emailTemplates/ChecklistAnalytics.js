function generateCitySummaryTable(citySummary = []) {
  if (!citySummary.length) return '<p>No city-wise data available.</p>';

  let rows = citySummary.map(row => `
    <tr>
      <td style="padding: 8px; border: 1px solid #ccc;">${row.city}</td>
      <td style="padding: 8px; border: 1px solid #ccc;">${row.filled_sites}</td>
      <td style="padding: 8px; border: 1px solid #ccc;">${row.total_sites}</td>
    </tr>
  `).join('');

  return `
    <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
      <thead>
        <tr style="background-color: #131313ff; color: #fff;">
          <th style="padding: 8px; border: 1px solid #eee;">City</th>
          <th style="padding: 8px; border: 1px solid #eee;">Filled Sites</th>
          <th style="padding: 8px; border: 1px solid #eee;">Total Sites</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  `;
}

function generateTrendChartUrl(trendData = []) {
  const labels = trendData.map(row => row.day);
  const values = trendData.map(row => row.filled_count);

  const chartConfig = {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: 'Checklists Submitted',
        data: values,
        fill: false,
        borderColor: '#42961bff',
        tension: 0.3
      }]
    },
    options: {
      plugins: {
        legend: { display: false }
      },
      scales: {
        x: { title: { display: true, text: 'Date' } },
        y: { title: { display: true, text: 'Submissions' }, beginAtZero: true }
      }
    }
  };

  const encodedConfig = encodeURIComponent(JSON.stringify(chartConfig));
  return `https://quickchart.io/chart?c=${encodedConfig}`;
}

function generateStatusTable(statusData = []) {
  if (!statusData.length) return '<p>No submission status available for today.</p>';

  // Group by site_name + user_name
  const groupedData = {};

  statusData.forEach(row => {
    const key = `${row.site_name}__${row.user_name}`;
    if (!groupedData[key]) {
      groupedData[key] = {
        site_name: row.site_name,
        user_name: row.user_name,
        Opening: null,
        Closing: null,
        Other: []
      };
    }

    const statusText = row.status === 'Filled'
      ? `✅ ${new Date(row.submitted_on).toLocaleTimeString()}`
      : `❌ `;

    if (row.checklist_type === 'Opening' || row.checklist_type === 'Closing') {
      groupedData[key][row.checklist_type] = statusText;
    } else {
      groupedData[key].Other.push(statusText);
    }
  });

  // Build table rows
  const rows = Object.values(groupedData).map(row => `
    <tr>
      <td style="padding: 8px; border: 1px solid #eee;">${row.site_name}</td>
      <td style="padding: 8px; border: 1px solid #eee;">${row.user_name}</td>
      <td style="padding: 8px; border: 1px solid #eee; text-align: center;">${row.Opening || '❌ Not Assigned'}</td>
      <td style="padding: 8px; border: 1px solid #eee; text-align: center;">${row.Closing || '❌ Not Assigned'}</td>
    </tr>
  `).join('');

  return `
    <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
      <thead>
        <tr style="background-color: #131313ff; color: #fff;">
          <th style="padding: 8px; border: 1px solid #ccc;">Site</th>
          <th style="padding: 8px; border: 1px solid #ccc;">User</th>
          <th style="padding: 8px; border: 1px solid #ccc;">Opening</th>
          <th style="padding: 8px; border: 1px solid #ccc;">Closing</th>
        </tr>
      </thead>
      <tbody>
        ${rows}
      </tbody>
    </table>
  `;
}



function ChecklistAnalyticsEmail(citySummary, trendData, statusData) {
  const citySummaryTable = generateCitySummaryTable(citySummary);
  const trendChartUrl = generateTrendChartUrl(trendData);
  const statusTable = generateStatusTable(statusData);
  const generatedDate = new Date().toLocaleString();

  return `
   <!DOCTYPE html> 
        <html>
        <head>
        <meta charset="UTF-8">
        <title>Daily Checklist Report</title>
        </head>
        <body style="font-family: Arial, sans-serif; background: #faaaaaff; padding: 20px;">

        <!-- Main Content -->
        <body style="font-family: Arial, sans-serif; background: #f4f6f8; padding: 20px;">
          <div style="max-width: 800px; margin: auto; background: #ffffff; border-radius: 8px; padding: 30px;">
            <h2 style="text-align: center; color: #2F3E46;">📋 Daily Checklist Report</h2>

            <!-- City-wise Summary -->
            <h3 style="color: #388E3C;">📌 City-wise Summary</h3>
            ${citySummaryTable}

            <!-- Submission Trend -->
            <h3 style="color: #1976D2;">📈 Submission Trend (Last 7 Days)</h3>
            <img src="${trendChartUrl}" alt="Trend Chart" style="width:100%; max-width:600px;" />

            <!-- Daily Status -->
             <h3 style="color: #F57C00;">📅 Today's Submission Status</h3>
            ${statusTable}

            <!-- Footer -->
            <p style="margin-top: 40px; font-size: 12px; color: #888;">Generated on: ${generatedDate}</p>
        </div>
        </body>
        </html>
  `;
}


module.exports = {
    ChecklistAnalyticsEmail
}