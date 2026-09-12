import { useState } from "react";
import { useForm } from "react-hook-form"
import { signup } from "../../network/lib/auth";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";

export default function Signup() {

	const { register, formState: { errors }, handleSubmit } = useForm()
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
				console.error(error);
			})
			.finally(() => {
				console.log("Request completed");
			});
	}

	const handleClick = async () => {
		window.location.href = 'http://127.0.0.1:3000/auth/google';
	}

	return (
		<div className="min-h-screen lg:grid lg:grid-cols-[44%_56%]">

			{/* Left */}
			<div className="hidden lg:flex relative min-h-screen bg-[#fff5eb] items-center justify-center overflow-hidden">

				{/* <img
					src="/images/login-hero.png"
					alt=""
					className="absolute bottom-0 left-1/2 w-[75%] max-w-[560px] -translate-x-1/2"
				/>

				<div className="absolute top-[20%] left-[11%] bg-white px-5 py-6">
					<div className="flex gap-1 mb-5">
						<span className="w-2 h-5 bg-orange-200 rounded-full" />
						<span className="w-2 h-7 bg-orange-400 rounded-full" />
						<span className="w-2 h-5 bg-orange-200 rounded-full" />
						<span className="w-2 h-7 bg-orange-500 rounded-full" />
					</div>

					<p className="text-xl font-bold text-gray-800">100K+</p>
					<p className="text-sm text-gray-400">People got hired</p>
				</div>

				<div className="absolute bottom-[3%] right-[9%] w-64 bg-white p-5">
					<p className="text-orange-400 text-3xl leading-none">“</p>
					<p className="text-xs text-gray-400">Adam Sandler</p>
					<p className="text-xs text-gray-400">Lead Engineer at Canva</p>

					<p className="mt-5 text-sm font-semibold leading-6 text-gray-800">
						“Great platform for the job seeker that searching for new career heights.”
					</p>
				</div> */}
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
						{/* <span className="text-lg font-bold text-blue-500">G</span>
						 */}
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
								Full name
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
		// <div className="min-h-screen w-full flex text-black">

		// 	<div className="hidden lg:block lg:w-1/2 bg-black min-h-screen">
		// 	</div>

		// 	<div className="w-full lg:w-1/2 min-h-screen bg-white flex flex-col items-center justify-center px-6 py-10">

		// 		<div className="w-full max-w-[500px] flex flex-col items-center gap-8">

		// 			<div className="flex items-center justify-center border border-orange-400 overflow-hidden">

		// 				<button
		// 					type="button"
		// 					className={`w-32 sm:w-36 h-10 font-medium transition text-lg font-bold tracking-tight ${role === "USER" ? "bg-orange-400 text-white" : "bg-white text-orange-400"}`}
		// 					value="USER"
		// 					onClick={(e) => setRole(e.target.value)}
		// 				>
		// 					Job Seeker
		// 				</button>

		// 				<button
		// 					type="button"
		// 					className={`w-32 sm:w-36 h-10 font-medium transition text-lg font-bold tracking-tight ${role === "COMPANY" ? "bg-orange-400 text-white" : "bg-white text-orange-400"}`}
		// 					value="COMPANY"
		// 					onClick={(e) => setRole(e.target.value)}
		// 				>
		// 					Company
		// 				</button>

		// 			</div>

		// 			<p className="text-black text-2xl sm:text-3xl lg:text-4xl font-bold text-center">Get More Opportunities</p>

		// 			<button onClick={handleClick} className="w-full h-14 text-orange-400 font-bold border border-gray-500 text-lg font-bold tracking-tight">Sign Up With Google</button>

		// 			<div className="flex items-center justify-between w-full gap-4">
		// 				<div className="flex-1 h-[0.5px] bg-black"></div>
		// 				<p className="text-gray-400 text-sm sm:text-base whitespace-nowrap">Or Sign Up With Email</p>
		// 				<div className="flex-1 h-[0.5px] bg-black"></div>
		// 			</div>

		// 			<form onSubmit={handleSubmit(onSubmit)} className="w-full flex flex-col gap-4">

		// 				<div className="w-full flex flex-col items-start gap-2">

		// 					<label className="text-lg font-bold tracking-tight text-gray-600">Username</label>
		// 					<input
		// 						id="username"
		// 						{...register("username", {
		// 							required: "Password is required",
		// 							minLength: {value: 4,message: "username must be at least 4 characters",},
		// 							maxLength: {value: 20,message: "username must not exceed 20 characters",}
		// 						})}
		// 						type="text"
		// 						className="w-full h-14 border border-gray-500 px-4 placeholder:text-gray-400 text-lg tracking-tight"
		// 						placeholder="Enter Your Username"
		// 					/>
		// 					{errors.username && (<p role="alert" className="text-red-400 text-sm">{errors.username.message}</p>)}

		// 				</div>

		// 				<div className="w-full flex flex-col items-start gap-2">
		// 					<label className="text-lg font-bold tracking-tight text-gray-600">Email</label>
		// 					<input
		// 						id="email"
		// 						{...register("email", {
		// 							required: "email is required",
		// 							minLength: {value: 8,message: "email must be at least 8 characters",},
		// 							maxLength: {value: 20,message: "email must not exceed 20 characters",},
		// 							pattern: {value: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/i,message: "Please enter a valid email address"}
		// 						})}
		// 						type="email"
		// 						className="w-full h-14 border border-gray-500 px-4 placeholder:text-gray-400 text-lg tracking-tight"
		// 						placeholder="Enter Your Email"
		// 					/>
		// 					{errors.email && (<p role="alert" className="text-red-400 text-sm">{errors.email.message}</p>)}
		// 				</div>

		// 				<div className="w-full flex flex-col items-start gap-2">
		// 					<label className="text-lg font-bold tracking-tight text-gray-600">Password</label>
		// 					<input
		// 						id="password"
		// 						{...register("password", {
		// 							required: "password is required",
		// 							minLength: {value: 8,message: "password must be at least 8 characters",},
		// 							maxLength: {value: 20,message: "password must not exceed 20 characters",},
		// 						})}
		// 						aria-invalid={errors.password ? "true" : "false"}
		// 						type="password"
		// 						className="w-full h-14 border border-gray-500 px-4 placeholder:text-gray-400 text-lg tracking-tight"
		// 						placeholder="Enter Your Password"
		// 					/>
		// 					{errors.password && (<p role="alert" className="text-red-400 text-sm">{errors.password.message}</p>)}
		// 				</div>

		// 				<input
		// 					type="submit"
		// 					className="w-full h-14 bg-orange-400 text-white font-bold cursor-pointer text-lg font-bold tracking-tight"
		// 					value="Sign Up"
		// 				/>

		// 			</form>

		// 			<div className="w-full flex flex-col items-start gap-4">

		// 				<p className="text-gray-500 text-sm sm:text-base">
		// 					Already Have An Account?{" "}
		// 					<Link className="text-orange-400" to="/accounts/login">
		// 						Sign In
		// 					</Link>
		// 				</p>

		// 				<p className="text-gray-500 text-sm sm:text-base leading-relaxed">
		// 					By clicking 'Sign Up', you acknowledge that you have read and
		// 					accept the{" "}
		// 					<span className="text-orange-400 cursor-pointer">
		// 						Terms of Service
		// 					</span>{" "}
		// 					and{" "}
		// 					<span className="text-orange-400 cursor-pointer">
		// 						Privacy Policy
		// 					</span>
		// 					.
		// 				</p>

		// 			</div>

		// 		</div>

		// 	</div>

		// </div>
	)
}