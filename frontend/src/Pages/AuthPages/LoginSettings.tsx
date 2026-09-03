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
		<div className="min-h-screen w-full flex text-black bg-gray-50">

			{/* Main content */}
			<div className="w-full lg:w-5/6 min-h-screen">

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