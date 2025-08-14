import { useEffect, useState } from "react"
import DashCharts from "../components/dashboard/DashCharts"
import KpiCards from "../components/dashboard/kpiCards"
import ChecklistAlertCard from "../components/dashboard/CheckListAlert"
import RecentFeedback from "../components/dashboard/recentFeedback"
import { getMostAnswered, getRecentFeedback } from "../services/FeedbackServices"
// import SummaryCards from "../components/dashboard/ChecklistSummary"
// import TodaySubmissionsTable from "../components/dashboard/TodayChecklist"
// import CitySubmissionPieChart from "../components/dashboard/CitiwiseDetails"
const Home = ({userRole}) => {
  const [recent, setRecent] = useState([])
  const [questionList, setQuestionList] = useState([])
//   const [summary, setSummary] = useState({ total: 10, submitted: 6 });
// const [todaySites, setTodaySites] = useState([
//   { site: "Site A", city: "Pune", submitted: true },
//   { site: "Site B", city: "Mumbai", submitted: false },
//   { site: "Site C", city: "Delhi", submitted: true },
// ])

// const cityData = [
//         { city: "Pune", submitted: 7, total: 10 },
//         { city: "Mumbai", submitted: 5, total: 6 },
//         { city: "Delhi", submitted: 9, total: 12 },
//       ]


  useEffect(() => {
    async function fetch() {
      const respRecent = await getRecentFeedback()
      const mostAnswered = await getMostAnswered()
      setRecent(respRecent.data)
      setQuestionList(mostAnswered.data)
    }
    fetch()
  }, [])
  console.log(userRole)

  return (
    <div className=''>
      <h1 className='text-2xl font-bold'>Welcome to the Admin Dashboard</h1>
      <p className='mt-4 text-gray-600'>Welcome back! Here's what's happening today.</p>
      
      <KpiCards />

       {userRole === 'manager' ?
        <div className="my-4">
          <div className="flex flex-col lg:flex-row lg:items-start gap-4">
            <div className="lg:flex-1">
              <ChecklistAlertCard />
            </div>
          </div>
        </div>
        :
        <>      
        <DashCharts />    
       {/* <SummaryCards totalSites={summary.total} submittedSites={summary.submitted} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 my-6">
          <TodaySubmissionsTable submissions={todaySites} />
          <CitySubmissionPieChart data={cityData} />
        </div> */}

        
        </>
      }
       
        <RecentFeedback feedbackList={recent} questionList={questionList} />
        
        
    </div>
  )
}

export default Home