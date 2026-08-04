import { Link } from "react-router";
import UpdateEmail from "./UpdateEmail";
import UpdatePassword from "./UpdatePassword";

export default function LoginSettings() {

	return (
		<div className="h-screen w-screen flex text-black">

			<div className="lg:w-1/6 bg-stone-900 h-full">

			</div>

			<div className="w-full h-full flex flex-col items-start justify-start">

				<div className="flex items-center justify-between w-full px-8 h-1/10 bg-gray-50">

					<h1 className=" text-4xl font-bold">Settings</h1>

					<button className="text-orange-400 font-bold border border-gray-500 w-70 h-14">Back To Home Page</button>

				</div>

				<div className="w-full h-px bg-black"></div>

				<div className="flex flex-col h-full p-8 bg-gray-50 w-full gap-2">

					<div className="flex items-center gap-8 font-bold">
						<Link className="text-gray-500" to="/ProfileSettings">My Profile</Link>
						<p className="text-orange-400 ">Login Details</p>
					</div>

					<div className="w-full h-px bg-black"></div>

					<div className="flex flex-col justify-center gap-2 h-1/10">
						<p className="font-bold">Basic Information</p>
						<p className="text-gray-500">This is login information that you can update anytime.</p>
					</div>

					<div className="w-full h-px bg-black"></div>

					<UpdateEmail />

					<div className="w-full h-px bg-black"></div>

					<UpdatePassword />

					<div className="w-full h-px bg-black"></div>

					<div className="flex items-center justify-end w-full h-1/10">
						<p className="text-red-500 font-bold">Close Account</p>
					</div>

				</div>

			</div>

		</div>
	)
}