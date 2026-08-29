// import { Link } from "react-router";
// import UpdateEmail from "./UpdateEmail";
// import UpdatePassword from "./UpdatePassword";

import { Link, useNavigate } from "react-router-dom";
import UpdateEmail from "./UpdateEmail";
import UpdatePassword from "./UpdatePassword";
import { deleteUser } from "../../network/lib/auth";

export default function LoginSettings() {

	let navigate = useNavigate();

	function removeUser() {
		deleteUser()
			.then((response) => {
				localStorage.removeItem("token");
				localStorage.removeItem("data-storage");
				navigate("/signup");
			})
			.catch((error) => {
				console.error(error);
			})
			.finally(() => {
				console.log("Request completed");
			});
	}

	return (
		// <div className="h-screen w-screen flex text-black">

		// 	<div className="lg:w-1/6 bg-stone-900 h-full">

		// 	</div>

		// 	<div className="w-full h-full flex flex-col items-start justify-start">

		// 		<div className="flex items-center justify-between w-full px-8 h-1/10 bg-gray-50">

		// 			<h1 className=" text-4xl font-bold">Settings</h1>

		// 			<button className="text-orange-400 font-bold border border-gray-500 w-70 h-14">Back To Home Page</button>

		// 		</div>

		// 		<div className="w-full h-px bg-black"></div>

		// 		<div className="flex flex-col h-full p-8 bg-gray-50 w-full gap-2">

		// 			<div className="flex items-center gap-8 font-bold">
		// 				<Link className="text-gray-500" to="/ProfileSettings">My Profile</Link>
		// 				<p className="text-orange-400 ">Login Details</p>
		// 			</div>

		// 			<div className="w-full h-px bg-black"></div>

		// 			<div className="flex flex-col justify-center gap-2 h-1/10">
		// 				<p className="font-bold">Basic Information</p>
		// 				<p className="text-gray-500">This is login information that you can update anytime.</p>
		// 			</div>

		// 			<div className="w-full h-px bg-black"></div>

		// 			<UpdateEmail />

		// 			<div className="w-full h-px bg-black"></div>

		// 			<UpdatePassword />

		// 			<div className="w-full h-px bg-black"></div>

		// 			<div className="flex items-center justify-end w-full h-1/10">
		// 				<p className="text-red-500 font-bold">Close Account</p>
		// 			</div>

		// 		</div>

		// 	</div>

		// </div>

		<div className="min-h-screen w-full flex text-black bg-gray-50">

			{/* Sidebar */}
			<div className="hidden lg:block lg:w-1/6 bg-stone-900 min-h-screen shrink-0">
			</div>


			{/* Main content */}
			<div className="w-full lg:w-5/6 min-h-screen">

				{/* Header */}
				{/* <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full px-4 sm:px-6 lg:px-8 py-5 bg-gray-50">

					<h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold">
						Settings
					</h1>

					<button
						className="text-orange-400 font-bold border border-gray-500 w-full sm:w-auto px-6 h-12 sm:h-14 rounded-md"
					>
						Back To Home Page
					</button>

				</div> */}


				{/* Header separator */}
				<div className="w-full h-px bg-black"></div>


				{/* Settings content */}
				<div className="w-full p-4 sm:p-6 lg:p-8 bg-gray-50">

					{/* Tabs */}
					<div className="flex items-center gap-6 sm:gap-8 font-bold mb-4">

						<Link
							className="text-gray-500"
							to="/settings"
						>
							My Profile
						</Link>

						<p className="text-orange-400">
							Login Details
						</p>

					</div>


					<div className="w-full h-px bg-black"></div>


					{/* Basic Information */}
					<div className="py-6">

						<p className="font-bold text-lg">
							Basic Information
						</p>

						<p className="text-gray-500 mt-1">
							This is login information that you can update anytime.
						</p>

					</div>


					<div className="w-full h-px bg-black"></div>


					{/* Update Email */}
					<div className="py-6">
						<UpdateEmail />
					</div>


					<div className="w-full h-px bg-black"></div>


					{/* Update Password */}
					<div className="py-6">
						<UpdatePassword />
					</div>


					<div className="w-full h-px bg-black"></div>


					{/* Close Account */}
					<div className="flex items-center justify-start sm:justify-end w-full py-6">

						<button
							type="button"
							className="text-red-500 font-bold hover:text-red-600 transition"
							onClick={() => removeUser()}
						>
							Close Account
						</button>

					</div>

				</div>

			</div>

		</div>
	)
}