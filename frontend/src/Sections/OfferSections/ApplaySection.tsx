import { Bold, Italic, Link2, List, Paperclip, Smile } from "lucide-react";
import Button from "../../Components/Common/Button";
import type { AppaySectionProps, Application, FormErrors } from "../../Services/Types";
import { createApplication } from "../../Services/ApplicationServices";
import { useState } from "react";
import useDataStore from "../../Pages/AuthPages/store";
import { useMessage } from "../../context/MessageContext";

function ApplaySection({onClose, close, offer, company}:AppaySectionProps) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [linkedInUrl, setLinkedInUrl] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [fullName, setFullName] = useState('');
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const user = useDataStore((state)=>state)
		const {showMessage} = useMessage();

  if (!close || !offer) 
      return null;
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!fullName.trim())
      newErrors.fullName = 'Full name is required';

    if (!email.trim())
      newErrors.email = 'Email address is required';
    else if (!emailPattern.test(email))
      newErrors.email = 'Please enter a valid email address';
  

    if (!phone.trim())
      newErrors.phone = 'Phone number is required';
    else if (phone.length < 8)
      newErrors.phone = 'Please enter a valid phone number';
  

    // if (linkedInUrl.trim() && !urlPattern.test(linkedInUrl))
    //   newErrors.linkedInUrl = 'Please enter a valid URL';
  

    // if (portfolioUrl.trim() && !urlPattern.test(portfolioUrl))
    //   newErrors.portfolioUrl = 'Please enter a valid URL';
  

    // if (githubUrl.trim() && !urlPattern.test(githubUrl))
    //   newErrors.githubUrl = 'Please enter a valid URL';


    if (!resumeFile)
      newErrors.resumeFile = 'Resume PDF file is required';
  

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async(e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm())
        return ;
    try {
        const applicationPayload: Application = {
          offerId: offer.id,
          userId: parseInt(user.id), // fake user id
          applicationEmail: email,
          applicationPhone: phone,
          applicationUrls: [linkedInUrl, portfolioUrl, githubUrl].filter((url) => url.trim() !== ''),
          reviewProcess: 'IN_REVIEW',
          description: additionalInfo,
          fullName: fullName,
          isInReview: false,
          isInShortList: false,
          isInInterview: false,
          isRejected: false,
          isHired: false,
          companyId: offer.companyId
        };
        
        if (!resumeFile) {
          console.log('File is empty')
          return ;
        }
  

        const response = await createApplication(applicationPayload, resumeFile);
        if (response && (response.status === 200 || response.status === 201)) {
          setEmail('');
          setPhone('');
          setLinkedInUrl('');
          setPortfolioUrl('');
          setAdditionalInfo('');
          setResumeFile(null);
          showMessage('success', "Your application for "+ offer.offerTitle +" has been send", "Send Application")
          onClose && onClose();
        }
    } catch (error: any) {
          console.log(error)
			    const errorMsg: string = error?.message || 'Failed to apply. Please try again.'
          showMessage('error', errorMsg, "Failed send application")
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
                {company?.logoUrl ? <img src={company.logoUrl} alt="" className="w-full h-full object-cover" /> : company?.name ? company?.name.charAt(0).toUpperCase() : "C"}
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-base">{offer?.offerTitle}</h3>
                <p className="text-xs text-gray-500">
                  {company ? company.name : "Company"} <span className="mx-1">•</span> {offer?.offerCityName} <span className="mx-1">•</span> {offer?.jobType}
                </p>
              </div>
            </div>

            <form onSubmit={(e) => handleSubmit(e)} noValidate className="space-y-7 pt-6 text-xs">
              <div className="space-y-2">
                <h4 className="font-bold text-lg text-gray-900">Submit your application</h4>
                <p className="text-xs">The following is required and will only be shared with |company name|</p>
              </div>

              <div className="space-y-7 pt-3">
                <div>
                  <label className="block font-semibold text-gray-500 mb-2">Full name *</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e)=>{
                      setFullName(e.target.value);
                      if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }}
                    placeholder="Enter your fullname" 
                    className={`w-full border ${errors.fullName ? " border-rose-300" : "border-gray-200"} p-2.5 text-xs outline-none focus:border-global`} 
                  />
                  {errors.fullName && <p className="text-rose-400 text-[10px] mt-1">{errors.fullName}</p>}
                </div>

                <div>
                  <label className="block font-semibold text-gray-500 mb-2">Email address *</label>
                  <input
                    type="email" 
                    value={email}
                    onChange={(e)=>{
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="Enter your email address" 
                    className={`w-full border ${errors.email ? "border-rose-400" : "border-gray-200"} p-2.5 text-xs outline-none focus:border-global`} 
                  />
                  {errors.email && <p className="text-rose-400 text-[10px] mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block font-semibold text-gray-500 mb-2">Phone number *</label>
                  <input
                    type="tel" 
                    value={phone}
                    onChange={(e)=>{
                      setPhone(e.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder="Enter your phone number" 
                    className={`w-full border ${errors.phone ? "border-rose-400" : "border-gray-200"} p-2.5 text-xs outline-none focus:border-global`} 
                    onInput={(e) => {
                      e.currentTarget.value = e.currentTarget.value.replace(/[^0-9+\s\-()]/g, '');
                    }}
                  />
                  {errors.phone && <p className="text-rose-400 text-[10px] mt-1">{errors.phone}</p>}
                </div>
              </div>

              <hr className="border-gray-100" />

              <div className="space-y-7">
                <h5 className="font-bold text-lg text-gray-900">LINKS</h5>
                <div>
                  <label className="block font-semibold text-gray-500 mb-2">LinkedIn URL</label>
                  <input 
                    type="url"
                    value={linkedInUrl}
                    onChange={(e)=>{
                      setLinkedInUrl(e.target.value);
                      if (errors.linkedInUrl) setErrors((prev) => ({ ...prev, linkedInUrl: undefined }));
                    }}
                    placeholder="Link to your LinkedIn URL" 
                    className={`w-full border ${errors.linkedInUrl ? "border-rose-400" : "border-gray-200"} p-2.5 text-xs outline-none focus:border-orange-500`} 
                  />
                  {errors.linkedInUrl && <p className="text-rose-400 text-[10px] mt-1">{errors.linkedInUrl}</p>}
                </div>

                <div>
                  <label className="block font-semibold text-gray-500 mb-2">Portfolio URL</label>
                  <input
                    type="url" 
                    value={portfolioUrl}
                    onChange={(e)=>{
                      setPortfolioUrl(e.target.value);
                      if (errors.portfolioUrl) setErrors((prev) => ({ ...prev, portfolioUrl: undefined }));
                    }}
                    placeholder="Link to your portfolio URL" 
                    className={`w-full border ${errors.portfolioUrl ? "border-rose-400" : "border-gray-200"} p-2.5 text-xs outline-none focus:border-orange-500`} 
                  />
                  {errors.portfolioUrl && <p className="text-rose-400 text-[10px] mt-1">{errors.portfolioUrl}</p>}
                </div>

                <div>
                  <label className="block font-semibold text-gray-500 mb-2">Github URL</label>
                  <input
                    type="url" 
                    value={githubUrl}
                    onChange={(e)=>{
                      setGithubUrl(e.target.value);
                      if (errors.githubUrl) setErrors((prev) => ({ ...prev, githubUrl: undefined }));
                    }}
                    placeholder="Link to your portfolio URL" 
                    className={`w-full border ${errors.githubUrl ? "border-rose-400" : "border-gray-200"} p-2.5 text-xs outline-none focus:border-orange-500`} 
                  />
                  {errors.githubUrl && <p className="text-rose-400 text-[10px] mt-1">{errors.githubUrl}</p>}
                </div>
              </div>

              <hr className="border-gray-100" />

              <div>
                <label className="block font-semibold text-gray-500 mb-2">Additional information</label>
                <div className="border border-gray-200 overflow-hidden">
                  <textarea
                    value={additionalInfo}
                    maxLength={500}
                    onChange={(e)=>setAdditionalInfo(e.target.value)}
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
                  <span>{additionalInfo.length} / 500</span>
                </div>
              </div>

              <div>
                <div className="w-full flex items-center justify-between">
                  <label className="block font-semibold text-gray-500 mb-2">Attach your resume</label>
                  <div className="text-center">
                    <label className={`flex items-center justify-center gap-2 border border-dashed border-global ${resumeFile ? "border-emerald-400":""} bg-orange-50/40 rounded px-3 py-1.5 cursor-pointer text-gray-400 font-semibold text-[9px]`}>
                      <Paperclip className="text-global w-4 h-4"/>
                      Attach Resume/CV
                      <input 
                        accept=".pdf" 
                        onChange={(e)=>{
                          if (e.target.files && e.target.files[0]) {
                            setResumeFile(e.target.files[0]);
                            if (errors.resumeFile) setErrors((prev) => ({ ...prev, resumeFile: undefined }));
                          }
                        }} 
                        type="file" 
                        className="hidden" 
                      />
                    </label>
                      {resumeFile && <p className="text-green-500 text-[9px] mt-1">Selected: {resumeFile.name}</p>}
                      {errors.resumeFile && <p className="text-rose-400 text-[10px] mt-1">{errors.resumeFile}</p>}
                  </div>
                </div>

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