import React from 'react'

function ApplicationResumeSection({pdf}:{pdf: string}) {
  return (
        <div className="p-4 w-full h-full">
            <div className="w-full h-full bg-white border border-gray-200 shadow-xs rounded-xs overflow-hidden">
                <iframe
                    src={`${pdf}#toolbar=0&navpanes=0&scrollbar=0&view=Fit`}
                    title="Applicant Resume"
                    className="w-full h-full border-none bg-white"
                />
            </div>
        </div>
  )
}

export default ApplicationResumeSection