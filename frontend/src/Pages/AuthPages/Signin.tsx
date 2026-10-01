import { useForm } from "react-hook-form"
import { getAuthProfile, signin } from "../../network/lib/auth";
import { Link, useNavigate } from "react-router-dom";
import { getUserProfile } from "../../network/lib/user";
import { FcGoogle } from "react-icons/fc";
import useUserStore from "./store";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { getCompanyProfile } from "../../network/lib/company";


const schema = z.object({
	email: z.string().email("Invalid email"),
	password: z.string().min(8, "Minimum 8 characters"),
});

export default function Signin() {
	const { register, formState: { errors }, handleSubmit, setError } = useForm({ resolver: zodResolver(schema), })
	let navigate = useNavigate();
	const setUserValue = useUserStore((state) => state.setUserValue)

	const onSubmit = (data: any) => {
		signin({ email: data.email, password: data.password })
			.then((response) => {
				localStorage.setItem("token", response.data.token);
				getAuthProfile()
					.then((response) => {
						// setUserValue('id', response.data.id)
						setUserValue('username', response.data.username)
						setUserValue('email', response.data.email)
						setUserValue('gAuth', response.data.gAuth)
						setUserValue('role', response.data.role)
					})
					.catch((error) => {
					})
				response.data.role == "USER"
					?
					getUserProfile()
						.then((response) => {
							setUserValue('firstname', response.data.firstname)
							setUserValue('lastname', response.data.lastname)
							setUserValue('gender', response.data.gender)
							setUserValue('date', response.data.date)
							setUserValue('number', response.data.number)
							setUserValue('image', response.data.image)
							setUserValue('isComplete', response.data.isComplete)
						})
						.catch((error) => {
						})
					:
					getCompanyProfile()
						.then((response) => {
							setUserValue('isComplete', response.data.isComplete)
							// console.log(response.data)
							// setUserValue('firstname', response.data.firstname)
							// setUserValue('lastname', response.data.lastname)
							// setUserValue('gender', response.data.gender)
							// setUserValue('date', response.data.date)
							// setUserValue('number', response.data.number)
							// setUserValue('image', response.data.image)
							// setUserValue('isComplete', response.data.isComplete)
						})
						.catch((error) => {
						})
				// "getCompanyProfile"
				navigate("/");
			})
			.catch((error) => {
				setError("password", { message: error.response.data.message });
			})
	}

	const handleClick = async () => {
		window.location.href = 'http://127.0.0.1:3000/auth/google';
	}

	return (
		<div className="min-h-screen lg:grid lg:grid-cols-[44%_56%]">

			{/* Left */}
			<div className="hidden lg:flex relative min-h-screen bg-[#fff5eb] items-center justify-center overflow-hidden">
			</div>

			{/* Right */}
			<div className="min-h-screen flex items-center justify-center px-6 py-10 sm:px-10">
				<div className="w-full max-w-[408px]">

					<h1 className="text-center text-3xl font-bold tracking-tight text-gray-800 mb-7">
						Welcome Back, Dude
					</h1>

					<button
						onClick={handleClick}
						className="w-full h-12 border border-[#d8d8ef] text-orange-400 font-semibold flex items-center justify-center gap-3 hover:bg-orange-50 transition"
					>
						<FcGoogle />
						Login with Google
					</button>

					<div className="flex items-center gap-6 my-7">
						<div className="flex-1 h-px bg-[#d8d8ef]" />
						<span className="text-sm text-gray-400 whitespace-nowrap">
							Or login with email
						</span>
						<div className="flex-1 h-px bg-[#d8d8ef]" />
					</div>

					<form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

						<div>
							<label className="block mb-2 text-sm font-semibold text-[#4f5b75]">
								Email Address
							</label>

							<input
								{...register("email")}
								type="text"
								placeholder="Enter email address"
								className="w-full h-12 border border-[#d8d8ef] px-4 text-sm outline-none focus:border-orange-400 placeholder:text-gray-400"
							/>

							{errors.email && (
								<p className="mt-1 text-xs text-red-400">
									{errors.email.message}
								</p>
							)}
						</div>

						<div>
							<label className="block mb-2 text-sm font-semibold text-[#4f5b75]">
								Password
							</label>

							<input
								{...register("password")}
								type="password"
								placeholder="Enter password"
								className="w-full h-12 border border-[#d8d8ef] px-4 text-sm outline-none focus:border-orange-400 placeholder:text-gray-400"
							/>

							{errors.password && (
								<p className="mt-1 text-xs text-red-400">
									{errors.password.message}
								</p>
							)}
						</div>

						<label className="flex items-center gap-3 text-sm text-gray-500 cursor-pointer">
							<input
								type="checkbox"
								className="w-6 h-6 accent-orange-400"
							/>
							Remember me
						</label>

						<input
							type="submit"
							value="Login"
							className="w-full h-12 bg-orange-400 text-white font-bold cursor-pointer hover:bg-orange-500 transition"
						/>

					</form>

					<p className="mt-6 text-sm text-gray-500">
						Don’t have an account?{" "}
						<Link
							to="/accounts/register"
							className="text-orange-400 font-medium"
						>
							Sign Up
						</Link>
					</p>

				</div>
			</div>

		</div>
	)
}