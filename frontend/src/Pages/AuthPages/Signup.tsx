import { useState } from "react";
import { useForm } from "react-hook-form"
import { signup } from "../../network/lib/auth";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";

export default function Signup() {
	const { register, formState: { errors }, handleSubmit, setError } = useForm()
	const [role, setRole] = useState('USER')
	let navigate = useNavigate();

	const onSubmit = (data: any) => {
		signup({
			username: data.username,
			email: data.email,
			password: data.password,
			role: role,
		})
			.then((response) => {
				navigate("/accounts/login");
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

					{/* Role */}
					<div className="flex justify-center mb-7">
						<div className="flex text-sm font-semibold">
							<button
								type="button"
								value="USER"
								onClick={(e) => setRole(e.target.value)}
								className={`px-3 py-2 ${role === "USER"
									? "bg-orange-400 text-white"
									: "text-orange-400"
									}`}
							>
								Job Seeker
							</button>

							<button
								type="button"
								value="COMPANY"
								onClick={(e) => setRole(e.target.value)}
								className={`px-3 py-2 ${role === "COMPANY"
									? "bg-orange-400 text-white"
									: "text-orange-400"
									}`}
							>
								Company
							</button>
						</div>
					</div>

					<h1 className="text-center text-3xl font-bold tracking-tight text-gray-800 mb-7">
						Get more opportunities
					</h1>

					{/* Google */}
					<button
						onClick={handleClick}
						className="w-full h-12 border border-[#d8d8ef] text-orange-400 font-semibold flex items-center justify-center gap-3"
					>
						<FcGoogle />
						Sign Up with Google
					</button>

					{/* Divider */}
					<div className="flex items-center gap-4 my-7">
						<div className="flex-1 h-px bg-[#d8d8ef]" />
						<span className="text-sm text-gray-400 whitespace-nowrap">
							Or sign up with email
						</span>
						<div className="flex-1 h-px bg-[#d8d8ef]" />
					</div>

					<form
						onSubmit={handleSubmit(onSubmit)}
						className="w-full space-y-5"
					>

						{/* Username */}
						<div>
							<label className="block mb-2 text-sm font-semibold text-[#4f5b75]">
								{role == 'USER' ? 'Username' : 'Company Name'}
							</label>

							<input
								id="username"
								{...register("username", {
									required: "Username is required",
									minLength: {
										value: 4,
										message: "username must be at least 4 characters",
									},
									maxLength: {
										value: 20,
										message: "username must not exceed 20 characters",
									},
								})}
								type="text"
								placeholder="Enter your full name"
								className="w-full h-12 border border-[#d8d8ef] px-4 text-sm outline-none focus:border-orange-400 placeholder:text-gray-400"
							/>

							{errors.username && (
								<p className="mt-1 text-xs text-red-400">
									{errors.username.message}
								</p>
							)}
						</div>

						{/* Email */}
						<div>
							<label className="block mb-2 text-sm font-semibold text-[#4f5b75]">
								Email Address
							</label>

							<input
								id="email"
								{...register("email", {
									required: "Email is required",
									minLength: {
										value: 8,
										message: "email must be at least 8 characters",
									},
									maxLength: {
										value: 20,
										message: "email must not exceed 20 characters",
									},
									pattern: {
										value: /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/i,
										message: "Please enter a valid email address",
									},
								})}
								type="email"
								placeholder="Enter email address"
								className="w-full h-12 border border-[#d8d8ef] px-4 text-sm outline-none focus:border-orange-400 placeholder:text-gray-400"
							/>

							{errors.email && (
								<p className="mt-1 text-xs text-red-400">
									{errors.email.message}
								</p>
							)}
						</div>

						{/* Password */}
						<div>
							<label className="block mb-2 text-sm font-semibold text-[#4f5b75]">
								Password
							</label>

							<input
								id="password"
								{...register("password", {
									required: "Password is required",
									minLength: {
										value: 8,
										message: "password must be at least 8 characters",
									},
									maxLength: {
										value: 20,
										message: "password must not exceed 20 characters",
									},
								})}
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

						<input
							type="submit"
							value="Continue"
							className="w-full h-12 bg-orange-400 text-white font-bold cursor-pointer hover:bg-orange-500 transition"
						/>

					</form>

					{/* Bottom */}
					<div className="mt-6 space-y-6">
						<p className="text-sm text-gray-500">
							Already have an account?{" "}
							<Link
								to="/accounts/login"
								className="text-orange-400"
							>
								Login
							</Link>
						</p>

						<p className="text-sm text-gray-500 leading-5">
							By clicking 'Continue', you acknowledge that you have read
							and accept the{" "}
							<span className="text-orange-400 cursor-pointer">
								Terms of Service
							</span>{" "}
							and{" "}
							<span className="text-orange-400 cursor-pointer">
								Privacy Policy
							</span>
							.
						</p>
					</div>

				</div>
			</div>

		</div>
	)
}