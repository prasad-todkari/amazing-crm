import { useEffect, useState } from "react"
import DashCharts from "../components/dashboard/DashCharts"
import KpiCards from "../components/dashboard/kpiCards"
import ChecklistAlertCard from "../components/dashboard/CheckListAlert"
import RecentFeedback from "../components/dashboard/recentFeedback"
import { getMostAnswered, getRecentFeedback } from "../services/FeedbackServices"
// import TodaySubmissionsTable from "../components/dashboard/TodayChecklist"
import ChecklistTable from "../components/dashboard/ChecklistSummary"
const Home = ({userRole}) => {
  const [recent, setRecent] = useState([])
  const [questionList, setQuestionList] = useState([])
  // const [summary, setSummary] = useState({ total: 10, submitted: 6 });

  useEffect(() => {
    async function fetch() {
      const respRecent = await getRecentFeedback()
      const mostAnswered = await getMostAnswered()
      setRecent(respRecent.data)
      setQuestionList(mostAnswered.data)
    }
    fetch()
  }, [])

  return (
    <div className=''>
      <h1 className='text-2xl font-bold'>Welcome to the Admin Dashboard</h1>
      <p className='mt-4 text-gray-600'>Welcome back! Here's what's happening today.</p>
      
      <KpiCards />

       {userRole === 'manager' ?
        <div className="my-4">
          <div className="flex flex-col lg:flex-row lg:items-start gap-4">
            <div className="lg:flex-1">
              <ChecklistAlertCard role={userRole}/>
            </div>
          </div>
        </div>
        :
        <>      
        <DashCharts />     
        </>
      }
      <h3 className='text-2xl font-bold'>📌📋 Checklist Details</h3>
      {userRole === 'area manager' ? 
        <ChecklistTable role={userRole}/>
      : ''
      }
       
        <RecentFeedback feedbackList={recent} questionList={questionList} />
        
        
    </div>
  )
}

export default Home