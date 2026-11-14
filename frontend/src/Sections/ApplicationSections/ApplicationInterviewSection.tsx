import Applicant from '../../Components/Common/Applicant'
import Interview from '../../Components/Common/Interview'
import type { Application } from '../../Services/Types'

function ApplicationInterviewSection({application}: {application: Application}) {
  return (
    <div className=' space-y-4 m-4'>
        {application && <Applicant application={application}/>}

        {application.interviewDto && <Interview interview={application.interviewDto}/>}
        
    </div>
  )
}

export default ApplicationInterviewSection