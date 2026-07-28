import { HiExclamationTriangle, HiArrowLeft, HiHome } from 'react-icons/hi2';

export default function PageNotFound() {
  return (
    <div className="h-[80vh] w-full flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full text-center space-y-6">
        
        <div className="flex flex-col items-center justify-center space-y-2">
          <div className="w-16 h-16 bg-orange-100 text-global flex items-center justify-center rounded-full mb-2">
            <HiExclamationTriangle className="w-8 h-8 text-global" />
          </div>
          <span className="text-6xl sm:text-7xl font-extrabold tracking-tight text-gray-900">
            404
          </span>
        </div>

        {/* Messaging */}
        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Page Not Found
          </h1>
          <p className="text-sm text-gray-500 leading-relaxed">
            Sorry, we couldn’t find the page you’re looking for. It might have been moved, deleted, or never existed.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 hover:text-black transition-colors cursor-pointer"
          >
            <HiArrowLeft className="w-4 h-4" />
            Go Back
          </button>

          <a
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#f97316] hover:bg-[#ea580c] transition-colors cursor-pointer shadow-sm"
          >
            <HiHome className="w-4 h-4" />
            Back to Home
          </a>
        </div>

      </div>
    </div>
  );
}