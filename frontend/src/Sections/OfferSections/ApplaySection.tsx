import { Bold, Italic, Link2, List, Paperclip, Smile } from "lucide-react";
import Button from "../../Components/Common/Button";
import type { AppaySectionProps, Application } from "../../Services/Types";
import { createApplication } from "../../Services/ApplicationServices";
import { useState } from "react";

function ApplaySection({onClose, close, offer}:AppaySectionProps) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [linkedInUrl, setLinkedInUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [resumeFile, setResumeFile] = useState<File>();

  //   offerId: string,
  // userId: string,
  // reviewProcess: "INIT_REVIEW" | "IN_REVIEW" | "SHORTLISTED" | "INTERVIEW" | "HIRED" | "REJECTED" | undefined,
  // applicationEmail: string,
  // applicationPhone: string,
  // applicationUrls: String[]

  if (!close || !offer) 
      return null;

  

  const handleSubmit = async(e: React.FormEvent) => {
    e.preventDefault();
    try {
        const applicationPayload: Application = {
          offerId: offer.id,
          userId: "7f4e9184-2e6c-48c8-b572-c5df0cb32115",
          applicationEmail: email,
          applicationPhone: phone,
          applicationUrls: [linkedInUrl, portfolioUrl].filter((url) => url.trim() !== ''),
          reviewProcess: 'IN_REVIEW',
          isInReview: false,
          isInShortList: false,
          isInInterview: false,
          isRejected: false,
          isHired: false
        };
        console.log(applicationPayload)
        if (!resumeFile) {
          console.log('File is empty')
          return ;
        }
        const response = await createApplication(applicationPayload, resumeFile);
        console.log(response);
        if (response && (response.status === 200 || response.status === 201)) {
          setEmail('');
          setPhone('');
          setLinkedInUrl('');
          setPortfolioUrl('');
          setAdditionalInfo('');
          onClose && onClose();
        }
    } catch (error: any) {
      
    }
  }

  return (
    <div className={`${close ? "fixed" : "hidden"} top-0 right-0 z-50 w-full h-screen overflow-hidden bg-orange-200/60 flex items-center justify-center`} onClick={onClose}>
        <div className="w-[35%] max-lg:w-[60%] max-md:w-[92%] h-[90%] py-10 bg-white p-6 overflow-y-auto relative shadow-lg" onClick={(e)=>e.stopPropagation()}>
            
            <button onClick={onClose} className="absolute top-4 right-4 cursor-pointer text-gray-400 hover:text-gray-600 font-bold text-lg">
              ✕
            </button>

            <div className="flex items-center gap-6 pb-8 border-b border-gray-100">
              <div className="w-10 h-10 bg-emerald-500 text-white font-bold flex items-center justify-center shrink-0">
                N
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-base">{offer?.offerTitle}</h3>
                <p className="text-xs text-gray-500">
                  company name <span className="mx-1">•</span> {offer?.offerCityName} <span className="mx-1">•</span> {offer?.jobType}
                </p>
              </div>
            </div>

            <form onSubmit={(e) => handleSubmit(e)} className="space-y-7 pt-6 text-xs">
              <div className="space-y-2">
                <h4 className="font-bold text-lg text-gray-900">Submit your application</h4>
                <p className="text-xs">The following is required and will only be shared with |company name|</p>
              </div>

              <div className="space-y-7 pt-3">
                <div>
                  <label className="block font-semibold text-gray-500 mb-2">Full name</label>
                  <input
                    type="text" 
                    placeholder="Enter your fullname" 
                    className="w-full border border-gray-200 p-2.5 text-xs outline-none focus:border-global" 
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-500 mb-2">Email address</label>
                  <input
                    onChange={(e)=>setEmail(e.target.value)}
                    type="email" 
                    placeholder="Enter your email address" 
                    className="w-full border border-gray-200 p-2.5 text-xs outline-none focus:border-global" 
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-500 mb-2">Phone number</label>
                  <input
                    onChange={(e)=>setPhone(e.target.value)}
                    type="tel" 
                    placeholder="Enter your phone number" 
                    className="w-full border border-gray-200 p-2.5 text-xs outline-none focus:border-global" 
                    onInput={(e) => {
                      e.currentTarget.value = e.currentTarget.value.replace(/[^0-9+\s\-()]/g, '');
                    }}
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-500 mb-2">Current of previous job title</label>
                  <input 
                    type="text" 
                    placeholder="What's your current or previous job title?" 
                    className="w-full border border-gray-200 p-2.5 text-xs outline-none focus:border-global" 
                  />
                </div>
              </div>

              <hr className="border-gray-100" />
              <div className="space-y-7">
                <h5 className="font-bold text-lg text-gray-900">LINKS</h5>
                <div>
                  <label className="block font-semibold text-gray-500 mb-2">LinkedIn URL</label>
                  <input 
                    type="url"
                    onChange={(e)=>setLinkedInUrl(e.target.value)}
                    placeholder="Link to your LinkedIn URL" 
                    className="w-full border border-gray-200 p-2.5 text-xs outline-none focus:border-orange-500" 
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-500 mb-2">Portfolio URL</label>
                  <input
                    onChange={(e)=>setPortfolioUrl(e.target.value)}
                    type="url" 
                    placeholder="Link to your portfolio URL" 
                    className="w-full border border-gray-200 p-2.5 text-xs outline-none focus:border-orange-500" 
                  />
                </div>
              </div>
              <hr className="border-gray-100" />
              <div>
                <label className="block font-semibold text-gray-500 mb-2">Additional information</label>
                <div className="border border-gray-200 overflow-hidden">
                  <textarea 
                    rows={4} 
                    placeholder="Add a cover letter or anything else you want to share" 
                    className="w-full p-2.5 text-xs outline-none resize-none" 
                  />
                  <div className="flex items-center gap-3 px-3 py-2 bg-gray-50 border-t border-gray-100 text-gray-400 text-sm">
                    <Smile className="w-4 h-4 cursor-pointer hover:text-gray-600" />
                    <Bold className="w-4 h-4 cursor-pointer hover:text-gray-600" />
                    <Italic className="w-4 h-4 cursor-pointer hover:text-gray-600" />
                    <List className="w-4 h-4 cursor-pointer hover:text-gray-600" />
                    <Link2 className="w-4 h-4 cursor-pointer hover:text-gray-600" />
                  </div>
                </div>
                <div className="flex justify-between text-[10px] text-gray-400 mt-1">
                  <span>Maximum 500 characters</span>
                  <span>0 / 500</span>
                </div>
              </div>

              <div className="w-full flex items-center justify-between">
                <label className="block font-semibold text-gray-500 mb-2">Attach your resume</label>
                <label className="flex items-center justify-center gap-2 border border-dashed border-global bg-orange-50/40 rounded px-3 py-1.5 cursor-pointer text-gray-400 font-semibold text-[9px]">
                  <Paperclip className="text-global w-4 h-4"/>
                   Attach Resume/CV
                  <input accept=".pdf" onChange={(e)=>{
                    e.target.files && e.target.files[0] && setResumeFile(e.target.files[0])
                  }} type="file" className="hidden" />
                  {resumeFile && <p className="text-green-300 text-[8px]">Selected: {resumeFile.name}</p>}
                </label>
              </div>

              <hr className="border-gray-100" />
              <Button value="Submit Application" type="submit" className="w-full"/>

              <p className="text-[10px] text-gray-400 text-center">
                By sending the request you confirm that you accept our <span className="text-orange-500 underline cursor-pointer">Terms of Service</span> and <span className="text-orange-500 underline cursor-pointer">Privacy Policy</span>
              </p>
            </form>
        </div>
    </div>
  )
}

export default ApplaySection;