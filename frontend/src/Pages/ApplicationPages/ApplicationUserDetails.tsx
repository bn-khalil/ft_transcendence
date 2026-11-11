import { ArrowLeft, Briefcase, Calendar, LinkIcon, Mail, MapPin, Phone, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { deleteApplication, getFullApplicationDetails } from "../../Services/ApplicationServices";
import { HttpStatusCode } from "axios";
import { format } from "date-fns";
import type { Application } from "../../Services/Types";
import { formatLabel, getStatusStyle } from "./CompanyApplicationPage";
import { useMessage } from "../../context/MessageContext";

function ApplicationUserDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [application, setApplication] = useState<Application | null>(null);
  const {showMessage} = useMessage();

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

  if (!application)
    return null;

  const handleCancel = async (id: string | undefined) => {
    if (!id)
      return;
    try {
      const response = await deleteApplication(id);
      if (response && response.status == HttpStatusCode.Ok)
        navigate("/@me/applications");
    } catch (error: any) {
      const errorMsg: string = error?.message || 'Failed to delete application. Please try again.'
      showMessage('error', errorMsg, "Failed Cancel Process")
    }
  }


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

        <div className="bg-white border border-slate-200/80 p-4 sm:p-5 2xl:p-6 flex flex-col gap-6">

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 2xl:w-12 2xl:h-12 rounded-lg bg-orange-50 flex items-center justify-center text-global">
                {
                  application.CompanyPhoto? <img src={application.CompanyPhoto} className="w-full h-full object-cover rounded-lg"/>:
                  <Briefcase className='text-global'/>
                }
              </div>
              <div>
                <h2 className="text-sm sm:text-base 2xl:text-lg font-bold text-slate-800 capitalize">
                  {application.fullName} 
                </h2>
                <p className="text-xs 2xl:text-sm text-slate-500">{application.CompanyName}</p>
              </div>
            </div>

            <span className={`px-3 py-1 rounded-full text-global bg-global/5 text-xs 2xl:text-sm font-medium ${getStatusStyle(application.reviewProcess)}`}>
              {formatLabel(application.reviewProcess)}
            </span>
          </div>

          <div className="border-t border-slate-100 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs 2xl:text-sm text-gray-500 font-bold tracking-wider">
            <span className="inline-flex items-center gap-4">
              <Calendar className="w-5 h-5 text-slate-400" />
              Applied: {application.createdAt ? format(new Date(application.createdAt), "dd MMM yyyy") : "N/A"}
            </span>
            <span className="inline-flex items-center gap-4">
              <Mail className="w-5 h-5 text-slate-400" />
              {application.applicationEmail}
            </span>
            <span className="inline-flex items-center gap-4">
              <Phone className="w-5 h-5 text-slate-400" />
              {application.applicationPhone}
            </span>
            {application.applicationUrls?.map((url, idx) => (
              <a href={url} key={idx} className="inline-flex items-center gap-4 hover:underline hover:text-global/50 transition-all">
                <LinkIcon className="w-5 h-5" />
                {url}
              </a>
            ))}
          </div>

          {
            application.description?
            <div className="border-t border-slate-100 pt-6">
              <h3 className="text-md 2xl:text-md font-bold text-slate-800 mb-2">Your message</h3>
              <p className="text-xs 2xl:text-sm text-gray-500">{application.description}</p>
            </div>:<></>
          }
        </div>

        {application.interviewDto && (
          <div className="bg-white border border-slate-200/80 p-4 sm:p-5 2xl:p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm sm:text-base 2xl:text-lg font-bold text-slate-800">
                Interview
              </h2>
              <span className="px-3 py-1 rounded-full text-global bg-global/5 text-xs 2xl:text-sm font-medium">
                {application.interviewDto.status}
              </span>
            </div>

            <div className="flex flex-col gap-3 text-xs 2xl:text-sm text-slate-600">
              <span className="inline-flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                {application.interviewDto.interviewDate}
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-400" />
                {application.interviewDto.location}
              </span>
              {application.interviewDto.notes && (
                <p className="text-slate-500 border-t border-slate-100 pt-3">{application.interviewDto.notes}</p>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <button
            onClick={()=>handleCancel(application.id)}
            className="flex items-center font-bold gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-rose-500 text-sm hover:bg-rose-50 hover:border-rose-300 transition-all cursor-pointer"
          >
            <Trash2 className="w-4 h-4 capitalize font-bold" />
            Cancel application
          </button>
        </div>

      </div>
    </div>
  )
}

export default ApplicationUserDetails