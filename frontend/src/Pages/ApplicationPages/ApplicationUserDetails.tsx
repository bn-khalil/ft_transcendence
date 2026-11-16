import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getFullApplicationDetails } from "../../Services/ApplicationServices";
import { HttpStatusCode } from "axios";
import type { Application } from "../../Services/Types";
import Interview from "../../Components/Common/Interview";
import Applicant from "../../Components/Common/Applicant";
import Cancel from "../../Components/Common/Cancel";

function ApplicationUserDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [application, setApplication] = useState<Application | null>(null);

  const applicationDetails = async () => {
    try {
      if (!id) {
        navigate("/@me/applications");
        return;
      }
      const response = await getFullApplicationDetails(id);
      if (response && response.status == HttpStatusCode.Ok) {
        setApplication(response.data);
      } else {
        navigate("/@me/applications");
      }
    } catch (error: any) {
      navigate("/@me/applications");
    }
  }

  useEffect(() => {
    applicationDetails();
  }, [id])

  return (
    <div className="w-full h-full bg-global/1 p-4 sm:p-6 md:p-8 xl:p-10 2xl:p-12 flex justify-center">
      <div className="w-full 2xl:max-w-[70%] flex flex-col gap-8">

        <div className="flex items-start gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 text-slate-700 rounded-lg cursor-pointer"
          >
            <ArrowLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl 2xl:text-3xl font-bold tracking-wider text-slate-900">
              Application Details
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 tracking-wider">
              Track your application and interview information.
            </p>
          </div>
        </div>

        {application && <Applicant application={application}/>}

        {application && application.interviewDto && <Interview interview={application.interviewDto}/>}

        {application && application.id && <Cancel applicationId={application.id}/>}

      </div>
    </div>
  )
}

export default ApplicationUserDetails