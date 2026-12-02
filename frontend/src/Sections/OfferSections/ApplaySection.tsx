import UploadProgressRing from "../../Components/Common/UploadProgressRing";
import { showUploadComplete } from "../../Components/Common/uploadProgress";
import { Bold, Italic, Link2, List, Paperclip, Smile } from "lucide-react";
import Button from "../../Components/Common/Button";
import type { AppaySectionProps, Application } from "../../Services/Types";
import { createApplication } from "../../Services/ApplicationServices";
import { useMessage } from "../../context/MessageContext";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { applicationSchema } from "../../Services/Schemas";
import { useNavigate } from "react-router";
import useUserStore from "../../Pages/AuthPages/userStore";
import { formatLabel } from "./ListOffersSection";


export interface ApplicationFormInputs {
  fullName: string;
  email: string;
  phone: string;
  linkedInUrl: string;
  portfolioUrl: string;
  githubUrl: string;
  additionalInfo: string;
  resumeFile: FileList;
}

function ApplaySection({onClose, close, offer, company}:AppaySectionProps) {

  const [uploadProgress, setUploadProgress] = useState<number>();
  const navigate = useNavigate();

  const user = useUserStore((state) => state.user)
	const {showMessage} = useMessage();

  const {register, handleSubmit, watch, reset, formState: { errors, isSubmitting }} = useForm<ApplicationFormInputs>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      linkedInUrl: "",
      portfolioUrl: "",
      githubUrl: "",
      additionalInfo: "",
    },
  })

  const additionalInfo = watch("additionalInfo") || "";
  const resumeFileList = watch("resumeFile");
  const selectedResume = resumeFileList && resumeFileList.length > 0 ? resumeFileList[0] : null;


  if (!close || !offer) 
      return null;

  const handleSubmits = async (data: ApplicationFormInputs) => {
    const file = data.resumeFile[0];

    try {
      const urls: string[] = [];
      if (data.linkedInUrl.trim()) 
        urls.push(data.linkedInUrl.trim());
      if (data.portfolioUrl.trim()) 
        urls.push(data.portfolioUrl.trim());
      if (data.githubUrl.trim()) 
        urls.push(data.githubUrl.trim());
      
      const applicationPayload: Application = {
        offerId: offer.id,
        userId: user.id,
        companyId: offer.companyId,
        fullName: data.fullName,
        applicationEmail: data.email,
        applicationPhone: data.phone.replace(/[\s()-]/g, ""),
        description: data.additionalInfo || "",
        applicationUrls: urls,
        reviewProcess: "INIT_REVIEW",
        isInReview: false,
        isInShortList: false,
        isInInterview: false,
        isRejected: false,
        isHired: false,
      };

      setUploadProgress(undefined);
      const response = await createApplication(applicationPayload, file, ({ progress }) => setUploadProgress(progress));

      if (response && (response.status === 200 || response.status === 201)) {
        await showUploadComplete(setUploadProgress);
        reset();
        showMessage(
          "success",
          `Your application for ${offer.offerTitle} has been sent`,
          "Send Application"
        );
        onClose && onClose();
        navigate('/jobs')
      }
    } catch (error: any) {
      const errorMsg: string =
        typeof error === "string"
          ? error
          : error?.response?.data?.message ||
            error?.message ||
            "Failed to apply. Please try again.";
      showMessage("error", errorMsg, "Failed send application");
    }
  };

  return (
    <div
      className={`${close ? "fixed" : "hidden"} top-0 right-0 z-50 w-full h-screen overflow-hidden backdrop-blur-sm bg-orange-200/60 flex items-center justify-center`}
      onClick={onClose}
    >
      <div
        className="w-[50%] max-lg:w-[70%] max-md:w-full max-md:h-full h-[90%] rounded-xl bg-white p-6 overflow-y-auto border border-gray-200 relative shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >

        <div className="flex items-center justify-between  pb-8 border-b border-gray-100">
          <div className="flex items-center justify-between gap-6">
            <div className="w-10 h-10 text-white font-bold flex items-center justify-center">
              {company?.logoUrl ? (
                <img src={company.logoUrl} alt="" className="w-full h-full object-cover rounded-md" />
              ) : company?.name ? (
                company?.name.charAt(0).toUpperCase()
              ) : (
                "C"
              )}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">{offer?.offerTitle}</h3>
              <p className="text-xs text-gray-500">
                {company ? company.name : "Company"} <span className="mx-1">•</span> {offer?.offerCityName}{" "}
                <span className="mx-1">•</span> {formatLabel(offer?.jobType)}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className=" cursor-pointer text-gray-400 hover:text-gray-600 font-bold text-lg"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit(handleSubmits)} noValidate className="space-y-7 pt-6 text-xs ">
          <div className="space-y-2">
            <h4 className="font-bold text-lg text-gray-900">Submit your application</h4>
            <p className="text-xs">
              The following is required and will only be shared with {company?.name || "the company"}
            </p>
          </div>

          <div className="space-y-7 pt-3">
            <div>
              <label className="block font-semibold text-gray-500 mb-2">Full name *</label>
              <input
                type="text"
                {...register("fullName")}
                placeholder="Enter your fullname"
                className={`w-full border ${errors.fullName ? "border-rose-400" : "border-gray-200"} p-2.5 text-xs outline-none focus:border-global`}
              />
              {errors.fullName && (
                <p className="text-rose-400 text-[10px] mt-1">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-gray-500 mb-2">Email address *</label>
              <input
                type="email"
                {...register("email")}
                placeholder="Enter your email address"
                className={`w-full border ${errors.email ? "border-rose-400" : "border-gray-200"} p-2.5 text-xs outline-none focus:border-global`}
              />
              {errors.email && (
                <p className="text-rose-400 text-[10px] mt-1">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-gray-500 mb-2">Phone number *</label>
              <input
                type="tel"
                {...register("phone")}
                placeholder="Enter your phone number"
                className={`w-full border ${errors.phone ? "border-rose-400" : "border-gray-200"} p-2.5 text-xs outline-none focus:border-global`}
              />
              {errors.phone && (
                <p className="text-rose-400 text-[10px] mt-1">{errors.phone.message}</p>
              )}
            </div>
          </div>

          <hr className="border-gray-100" />

          <div className="space-y-7">
            <h5 className="font-bold text-lg text-gray-900">LINKS</h5>
            <div>
              <label className="block font-semibold text-gray-500 mb-2">LinkedIn URL</label>
              <input
                type="url"
                {...register("linkedInUrl")}
                placeholder="Link to your LinkedIn URL"
                className={`w-full border ${errors.linkedInUrl ? "border-rose-400" : "border-gray-200"} p-2.5 text-xs outline-none focus:border-orange-500`}
              />
              {errors.linkedInUrl && (
                <p className="text-rose-400 text-[10px] mt-1">{errors.linkedInUrl.message}</p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-gray-500 mb-2">Portfolio URL</label>
              <input
                type="url"
                {...register("portfolioUrl")}
                placeholder="Link to your portfolio URL"
                className={`w-full border ${errors.portfolioUrl ? "border-rose-400" : "border-gray-200"} p-2.5 text-xs outline-none focus:border-orange-500`}
              />
              {errors.portfolioUrl && (
                <p className="text-rose-400 text-[10px] mt-1">{errors.portfolioUrl.message}</p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-gray-500 mb-2">Github URL</label>
              <input
                type="url"
                {...register("githubUrl")}
                placeholder="Link to your Github URL"
                className={`w-full border ${errors.githubUrl ? "border-rose-400" : "border-gray-200"} p-2.5 text-xs outline-none focus:border-orange-500`}
              />
              {errors.githubUrl && (
                <p className="text-rose-400 text-[10px] mt-1">{errors.githubUrl.message}</p>
              )}
            </div>
          </div>

          <hr className="border-gray-100" />

          <div>
            <label className="block font-semibold text-gray-500 mb-2">Additional information</label>
            <div className="border border-gray-200 overflow-hidden">
              <textarea
                {...register("additionalInfo")}
                maxLength={500}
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
            {errors.additionalInfo && (
              <p className="text-rose-400 text-[10px] mt-1">{errors.additionalInfo.message}</p>
            )}
          </div>

          <div>
            <div className="w-full flex items-center justify-between">
              <label className="block font-semibold text-gray-500 mb-2">Attach your resume</label>
              <div className="text-center">
                <label
                  className={`flex items-center justify-center gap-2 border border-dashed border-global ${
                    selectedResume ? "border-emerald-400" : ""
                  } bg-orange-50/40 rounded px-3 py-1.5 cursor-pointer text-gray-400 font-semibold text-[9px]`}
                >
                  <Paperclip className="text-global w-4 h-4" />
                  Attach Resume/CV
                  <input
                    accept="application/pdf"
                    type="file"
                    className="hidden"
                    {...register("resumeFile")}
                  />
                </label>
                <p className="text-start text-gray-400 text-[9px] mt-1">5MB max file size</p>

                {selectedResume && (
                  <div className="relative mt-1 flex min-h-10 items-center overflow-hidden rounded bg-orange-50 px-2 text-green-700">
                    {selectedResume.name}
                    {isSubmitting && <UploadProgressRing label="Uploading CV" progress={uploadProgress} />}
                  </div>
                )}
                {errors.resumeFile && (
                  <p className="text-rose-400 text-[10px] mt-1">
                    {errors.resumeFile.message as string}
                  </p>
                )}
              </div>
            </div>
          </div>

          <hr className="border-gray-100" />
          <Button
            value={isSubmitting ? "Submitting..." : "Submit Application"}
            type="submit"
            className="w-full"
          />

          <p className="text-[10px] text-gray-400 text-center">
            By sending the request you confirm that you accept our{" "}
            <a href="/terms-of-service" target="_blank" rel="noopener noreferrer" className="text-orange-500 underline cursor-pointer">Terms of Service</a> and{" "}
            <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-orange-500 underline cursor-pointer">Privacy Policy</a>
          </p>
        </form>
      </div>
    </div>
  )
}

export default ApplaySection;