import { Link, useNavigate } from "react-router-dom";
import UpdateEmail from "./UpdateEmail";
import UpdatePassword from "./UpdatePassword";
import { deleteUser } from "../../network/lib/auth";
import { CgDanger } from "react-icons/cg";


export default function LoginSettings() {

	let navigate = useNavigate();

	function removeUser() {
		deleteUser()
			.then((response) => {
				localStorage.removeItem("token");
				localStorage.removeItem("data-storage");
				navigate("/accounts/register");
			})
			.catch((error) => {
				console.error(error);
			})
			.finally(() => {
				console.log("Request completed");
			});
	}

	return (
		// <div className="min-h-screen w-full flex bg-gray-50 bg-white">

		// 	<div className="w-full min-h-screen bg-white">

		// 		<div className="w-full p-4 sm:p-6 lg:p-8 bg-gray-50 bg-white">

		// 			<nav className=" space-x-10 mt-8 border-b pb-3 px-8 border-gray-200">
		// 				<Link to="/settings"> My Profile </Link>
		// 				<span className="text-orange-400" >Login Details</span>
		// 			</nav>

		// 			<div className="py-6 border-b border-slate-200 font-medium w-full">
		// 				<p className="text-xl text-slate-900 font-bold tracking-tight px-8">Basic Information </p>
		// 				<p className="tracking-widest mt-2 px-8"> This is login information that you can update anytime.</p>
		// 			</div>

		// 			<UpdateEmail />

		// 			<UpdatePassword />

		// 			<div className="flex items-center justify-start sm:justify-end w-full py-6 ">
		// 				<button type="button" className="text-red-500 font-bold hover:text-red-600 transition text-lg tracking-tight" onClick={() => removeUser()}>Close Account</button>
		// 			</div>

		// 		</div>

		// 	</div>

		// </div>

		<div className="min-h-screen bg-white text-[#4f5b75]">

	<div className="px-4 sm:px-6 lg:px-8">

		{/* Tabs */}
		<nav className="flex gap-8 border-b border-gray-200 pt-6">
			<Link
				to="/settings"
				className="pb-3 text-sm text-gray-400"
			>
				My Profile
			</Link>

			<span className="relative pb-3 text-sm font-semibold text-[#27324a]">
				Login Details
				<span className="absolute bottom-0 left-0 h-0.5 w-full bg-orange-400" />
			</span>
		</nav>

		{/* Basic Information */}
		<section className="border-b border-gray-200 py-5">
			<h2 className="text-sm font-semibold text-[#27324a]">
				Basic Information
			</h2>

			<p className="mt-1 text-xs text-[#68748b]">
				This is login information that you can update anytime.
			</p>
		</section>

		{/* Email */}
		<UpdateEmail />

		{/* Password */}
		<UpdatePassword />

		{/* Close Account */}
		<div className="flex justify-end border-t border-gray-200 py-4">
			<button
				type="button"
				onClick={() => removeUser()}
				className="text-xs font-medium text-red-500 transition hover:text-red-600 flex items-center justify-center gap-2"
			>
				Close Account
				<CgDanger />

			</button>
		</div>

	</div>
</div>
	)
}