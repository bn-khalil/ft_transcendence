import { Link, useNavigate } from "react-router-dom";
import UpdateEmail from "./UpdateEmail";
import UpdatePassword from "./UpdatePassword";
import { deleteUser } from "../../network/lib/auth";
import { CgDanger } from "react-icons/cg";
import { useState } from "react";
import UpdateUserName from "./UpdateUserName";


export default function LoginSettings() {

	let navigate = useNavigate();

	const [show, setShow] = useState(false);

	function removeUser() {
		deleteUser()
			.then(() => {
				localStorage.removeItem("token");
				localStorage.removeItem("user-storage");
				window.location.href = "/accounts/register";

			})
			.catch(() => {
			})
	}


	function logout() {
		localStorage.removeItem("token");
		localStorage.removeItem("user-storage");
		window.location.href = "/accounts/register";

	}

	return (
		<div className="min-h-screen bg-white text-[#4f5b75] relative">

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

				{/* username */}
				<UpdateUserName />

				{/* Email */}
				<UpdateEmail />

				{/* Password */}
				<UpdatePassword />

				{/* Close Account */}
				<div className="flex justify-between items-center">
					<div className="border-gray-200 py-4">
						<button type="button" onClick={() => logout()} className="text-xs font-medium text-red-500 transition hover:text-red-600 flex items-center justify-center gap-2">
							Logout
						</button>
					</div>

					<div className="border-t border-gray-200 py-4">
						{
							show
								? <div className="py-4 gap-2 flex">
									<button type="button" onClick={() => removeUser()} className="text-xs font-medium text-red-500 transition hover:text-red-600 flex items-center justify-center gap-2">
										Confirme To Close Account
									</button>
									or
									<button type="button" onClick={() => setShow(false)} className="text-xs font-medium text-orange-500 transition hover:text-orange-600 flex items-center justify-center gap-2">
										Cancel
									</button>
								</div>
								: <div className="py-4">
									<button type="button" onClick={() => setShow(true)} className="text-xs font-medium text-red-500 transition hover:text-red-600 flex items-center justify-center gap-2">
										Close Account
										<CgDanger />
									</button>
								</div>
						}
					</div>
				</div>
				{/* {
					show
						? <div className="flex justify-end border-t border-gray-200 py-4 gap-2">
							<button type="button" onClick={() => removeUser()} className="text-xs font-medium text-red-500 transition hover:text-red-600 flex items-center justify-center gap-2">
								Confirme To Close Account
							</button>
							or
							<button type="button" onClick={() => setShow(false)} className="text-xs font-medium text-orange-500 transition hover:text-orange-600 flex items-center justify-center gap-2">
								Cancel
							</button>
						</div>
						: <div className="flex justify-end border-t border-gray-200 py-4">
							<button type="button" onClick={() => setShow(true)} className="text-xs font-medium text-red-500 transition hover:text-red-600 flex items-center justify-center gap-2">
								Close Account
								<CgDanger />
							</button>
						</div>
				} */}

			</div>
		</div>
	)
}