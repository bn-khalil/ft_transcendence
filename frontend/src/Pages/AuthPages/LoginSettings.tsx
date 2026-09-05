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
		<div className="min-h-screen w-full flex bg-gray-50 bg-white">

			<div className="w-full min-h-screen bg-white">

				<div className="w-full p-4 sm:p-6 lg:p-8 bg-gray-50 bg-white">

					<nav className=" space-x-10 mt-8 border-b pb-3 px-8 border-gray-200">
						<Link to="/settings"> My Profile </Link>
						<span className="text-orange-400" >Login Details</span>
					</nav>

					<div className="py-6 border-b border-slate-200 font-medium w-full">
						<p className="text-xl text-slate-900 font-bold tracking-tight px-8">Basic Information </p>
						<p className="tracking-widest mt-2 px-8"> This is login information that you can update anytime.</p>
					</div>

					<UpdateEmail />

					<UpdatePassword />

					<div className="flex items-center justify-start sm:justify-end w-full py-6 ">
						<button type="button" className="text-red-500 font-bold hover:text-red-600 transition text-lg tracking-tight" onClick={() => removeUser()}>Close Account</button>
					</div>

				</div>

			</div>

		</div>
	)
}