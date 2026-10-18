import { useEffect, useState } from "react"
import type { Application, InterviewDto, User } from "../../Services/Types";
import { Link, useNavigate, useParams } from "react-router-dom";
import { HttpStatusCode } from "axios";
import { getApplication } from "../../Services/ApplicationServices";
import { ArrowLeft, Globe, Mail, MessageSquareText, Smartphone, Star } from "lucide-react";
import { FaInstagram, FaTwitter } from "react-icons/fa";
import ApplicationInfoSection from "../../Sections/ApplicationSections/ApplicationInfoSection";
import ApplicationResumeSection from "../../Sections/ApplicationSections/ApplicationResumeSection";
import subject from "../../../subject.pdf"
import ApplicationProcess from "../../Sections/ApplicationSections/ApplicationProcess";
import useDataStore from "../AuthPages/store";
import { getUserProfileWithID } from "../../network/lib/user";
import { statues } from "../../constants/Filters";
import { getInterviewWithApplicationId } from "../../Services/InterviewService";

// import {  
//   ChevronDown, 
//   Star, 
//   MessageSquare, 
//   Mail, 
//   Smartphone, 
//   Instagram, 
//   Twitter, 
//   Globe 
// } from 'lucide-react';



function ApplicationDetails() {

    const [application, setApplication] = useState<Application>();
    const [loading, setLoading] = useState(true);
    const [userLoadoing, setUserLoading] = useState(true);
    const {id} = useParams();
    const navigate = useNavigate();
    const [navTab, setNavTab] = useState('profile');
    const [stage, setStage] = useState<number>(0);
    const [user, setUser] = useState<User>();
    const [currentStageIndex, setCurrentStageIndex] = useState<number>(0);
    const [interview, setInterview] = useState<InterviewDto>();


    const applicationDetails = async () => {
        try {
            if (!id)
                return; 
            const response = await getApplication(id);
            if (response && response.status == HttpStatusCode.Ok){
                setApplication(response.data)
                getInterview(response?.data?.id);
                setLoading(false)
                getUser(response?.data?.userId)
                handleStage(response?.data?.reviewProcess);
            }
        } catch (error: any) {}
    }

    const getInterview = async(applicationId: string)=> {
        try {
            const response = await getInterviewWithApplicationId(applicationId);
            if (response && response.status == HttpStatusCode.Ok){
                setInterview(response.data)
            }
        } catch (error: any) {}
    }

    const getUser = async (id: number) => {

        try {
            if (!id)
                return;
            const response = await getUserProfileWithID({id: id});
            if (response && response.status == HttpStatusCode.Ok){
                setUser(response?.data);
                console.log(response)
            }
            
        } catch (error: any) {}
    }

    const handleStage = (reviewProcess: string) =>{
        statues.map((status, idx)=>{
        if (status === reviewProcess)
            setCurrentStageIndex(idx);
            setStage(idx)
        })
    }

    useEffect(()=>{
        applicationDetails();
    },[]) 

    const navigateTabs = () => {
        switch(navTab){
            case 'profile':
                return <ApplicationInfoSection/>
            case 'resume':
                return <ApplicationResumeSection pdf={subject}/>
            case 'progress':
                return <ApplicationProcess interview={interview} setInterview={setInterview} setStage={setStage} application={application} currentStageIndex={currentStageIndex} setCurrentStageIndex={setCurrentStageIndex}/>
            default :
                return <ApplicationInfoSection/>
        }
    }

  return (
    <div className='p-8 h-[93vh] w-full grid grid-rows-15'>
        <div className=" row-span-1 flex items-center justify-between gap-4 mb-6">
            <div className=" inline-flex text-slate-900 items-center gap-4">
                <ArrowLeft onClick={()=>navigate(-1)} className=" cursor-pointer"/>
                <h1 className="text-lg font-bold tracking-wider">Applicant Details</h1>
            </div>
        </div>

        <div className="grid row-span-14 grid-cols-1  w-full h-full lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 xl:col-span-3.5 border h-full border-gray-200 p-4 space-y-6">
                <div className="flex items-center gap-4">
                        <img
                        src={user && user?.image}
                        alt="Jerome Bell"
                        className="w-16 h-16 rounded-full object-cover shrink-0"
                        />
                    <div>
                    <h2 className="text-lg font-bold text-slate-900 tracking-wider">{user && user?.username}</h2>
                    <p className="text-xs text-gray-400 tracking-wider font-medium mt-0.5">Product Designer</p>
                    <div className="flex items-center gap-1.5 mt-1.5 text-xs font-semibold text-slate-700">
                    </div>
                    </div>
                </div>

                <div className="bg-global/5 p-4 ">
                    <div className="flex items-center justify-between text-xs text-gray-400 mb-3 border-b border-gray-200 pb-3">
                        <span className="font-medium text-gray-500">Applied Jobs</span>
                        <span>2 days ago</span>
                    </div>
                
                    <h3 className="text-sm font-bold text-slate-900">Product Development</h3>
                    <p className="text-xs text-gray-400 mt-1">Marketing • Full-Time</p>
                </div>


                <div className="bg-global/5  p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-700">Stage</span>
                        <span className="flex items-center gap-1.5 text-global font-bold">
                            <span className="w-2 h-2 rounded-full bg-global"></span>
                            Interview
                        </span>
                    </div>
                    <div className="grid grid-cols-4 gap-0.5 h-2">
                        <div className={`${currentStageIndex >= 0?"bg-global":"bg-gray-200"}`}></div>
                        <div className={`${currentStageIndex >= 1?"bg-global":"bg-gray-200"}`}></div>
                        <div className={`${currentStageIndex >= 2?"bg-global":"bg-gray-200"}`}></div>
                        <div className={`${currentStageIndex >= 3?"bg-global":"bg-gray-200"}`}></div>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button className="flex-1 cursor-pointer tracking-wider py-2.5 px-3 border border-gray-200 bg-white hover:bg-global/5 text-global font-bold text-xs transition-colors">
                    Schedule Interview
                    </button>
                    <button className="p-2.5 border cursor-pointer border-gray-200 bg-white hover:bg-global/5 text-global transition-colors">
                    <MessageSquareText className="w-4 h-4" />
                    </button>
                </div>

                <hr className="text-gray-200"/>

                <div className="">
                    <h3 className=" tracking-wider font-bold text-gray-700 pb-3">Contact</h3>

                    <div className=" overflow-scroll ">
                        <div className="space-y-5 text-xs">
                            <div className="flex items-center gap-4">
                                <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                                <div>
                                <p className="text-gray-400 font-medium">Email</p>
                                <p className="text-slate-800 tracking-wider mt-0.5">jeromeBell45@email.com</p>
                            </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <Smartphone className="w-5 h-5 text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-gray-400 font-medium">Phone</p>
                                    <p className="text-slate-800 tracking-wider mt-0.5">+44 1245 572 135</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <FaInstagram className="w-5 h-5 text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-gray-400 font-medium">Instagram</p>
                                    <Link to="#" className="text-global tracking-wider hover:underline mt-2">
                                        instagram.com/jeromebell
                                    </Link>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <FaTwitter className="w-5 h-5 text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-gray-400 font-medium">Twitter</p>
                                    <Link to="#" className="text-global tracking-wider hover:underline mt-2">
                                        twitter.com/jeromebell
                                    </Link>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <Globe className="w-5 h-5 text-gray-400 mt-0.5" />
                                <div>
                                    <p className="text-gray-400 font-medium">Website</p>
                                    <Link to="#" className="text-global tracking-wider hover:underline mt-2">
                                        www.jeromebell.com
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="lg:col-span-8 xl:col-span-8.5 w-full bg-white border h-full border-gray-200 py-4 md:py-4">
                <div className="flex items-center w-full justify-between px-6 md:px-8 gap-4 sm:gap-6 border-gray-200 overflow-x-auto no-scrollbar text-xs sm:text-sm">
                    {[
                    { id: 'profile', label: 'Applicant Profile' },
                    { id: 'resume', label: 'Resume' },
                    { id: 'progress', label: 'Hiring Progress' },
                    { id: 'schedule', label: 'Interview Schedule' },
                    ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setNavTab(tab.id)}
                        className={`pb-2.5 border-b-2 transition-colors tracking-wider ${
                        navTab === tab.id
                            ? 'border-global text-global '
                            : 'border-transparent cursor-pointer  text-gray-500 hover:text-gray-700'
                        }`}
                    >
                        {tab.label}
                    </button>
                    ))}
                </div>
                <hr className="text-gray-200" />
                {
                    navigateTabs()
                }
            </div>

        </div>

    </div>
  )
}

export default ApplicationDetails