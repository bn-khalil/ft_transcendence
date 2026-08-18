import { useState } from "react";
import { useForm } from "react-hook-form"
// import { Link, useNavigate } from "react-router";
import { signup } from "../../network/lib/auth";
import { Link, useNavigate } from "react-router-dom";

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
				navigate("/signin");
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
		// <div className="h-screen w-screen flex text-black">

		// 	<div className="lg:w-1/2 bg-black h-full lg:visible">

		// 	</div>

		// 	<div className="w-full lg:w-1/2 bg-white h-full flex flex-col items-center justify-center gap-8">

		// 		<div className="flex items-center justify-center">
		// 			<button className={role === "Job Seeker" ? "w-30 h-10 bg-orange-400 text-white" : "w-30 h-10 bg-white text-orange-400"} value="Job Seeker" onClick={(e) => setRole(e.target.value)} >Job Seeker</button>
		// 			<button className={role === "Company" ? "w-30 h-10 bg-orange-400 text-white" : "w-30 h-10 bg-white text-orange-400"} value="Company" onClick={(e) => setRole(e.target.value)}>Company</button>
		// 		</div>

		// 		<p className="text-black text-4xl font-bold">Get More Opportunities</p>

		// 		<button onClick={handleClick} className="text-orange-400 font-bold border border-gray-500 w-125 h-14 ">Sign Up With Google</button>

		// 		<div className="flex items-center justify-between w-125">
		// 			<div className="w-30 h-[0.5px] bg-black"></div>
		// 			<p className="text-gray-400">Or Sign Up With Email</p>
		// 			<div className="w-30 h-[0.5px] bg-black"></div>
		// 		</div>

		// 		<form onSubmit={handleSubmit(onSubmit)} className="bg-white flex flex-col items-center justify-center gap-8">

		// 			<div className="flex flex-col items-start gap-2">
		// 				<label htmlFor="">Username</label>
		// 				<input {...register("username", { required: true, minLength: 4, maxLength: 20, })} aria-invalid={errors.username ? "true" : "false"} type="text" className="w-125 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder="Enter Your Username" />
		// 				{errors.username?.type === "required" && (<p role="alert" className="text-red-400">username is required</p>)}
		// 				{errors.username?.type !== "required" && errors.username && (<p role="alert" className="text-red-400">full name should be between 4 and 20 char</p>)}
		// 			</div>

		// 			<div className="flex flex-col items-start gap-2">
		// 				<label htmlFor="">Email</label>
		// 				<input {...register("email", { required: true, minLength: 8, maxLength: 20, pattern: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/i })} aria-invalid={errors.email ? "true" : "false"} type="text" className="w-125 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder="Enter Your Email" />
		// 				{errors.email?.type === "required" && (<p role="alert" className="text-red-400">email is required</p>)}
		// 				{errors.email?.type !== "required" && errors.email && (<p role="alert" className="text-red-400">Invalid Email format</p>)}
		// 			</div>

		// 			<div className="flex flex-col items-start gap-2">
		// 				<label htmlFor="">Password</label>
		// 				<input {...register("password", { required: true, minLength: 8, maxLength: 20 })} aria-invalid={errors.password ? "true" : "false"} type="password" className="w-125 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder="Enter Your Password" />
		// 				{errors.password?.type === "required" && (<p role="alert" className="text-red-400">password is required</p>)}
		// 				{errors.password?.type !== "required" && errors.password && (<p role="alert" className="text-red-400">password should be between 8 and 20 char</p>)}
		// 			</div>

		// 			<input type="submit" className="bg-orange-400 text-white font-bold w-125 h-14" value={"Sing Up"} />

		// 		</form>

		// 		<div className="flex flex-col items-start w-125">
		// 			<p className="text-gray-500">Already Have An Account? <Link className="text-orange-400" to="/signin">Sign In</Link></p>
		// 			<br />
		// 			<p className="text-gray-500">By clicking 'Sign Up', you acknowledge that you have read and accept the <span className="text-orange-400">Terms of Service</span> and <span className="text-orange-400">Privacy Policy</span>.</p>
		// 		</div>

		// 	</div>

		// </div>
		<div className="min-h-screen w-full flex text-black">

			{/* Left side - hidden on mobile */}
			<div className="hidden lg:block lg:w-1/2 bg-black min-h-screen">
			</div>

			{/* Right side */}
			<div className="w-full lg:w-1/2 min-h-screen bg-white flex flex-col items-center justify-center px-6 py-10">

				<div className="w-full max-w-[500px] flex flex-col items-center gap-4">

					{/* Role selector */}
					<div className="flex items-center justify-center border border-orange-400 rounded-md overflow-hidden">

						<button
							type="button"
							className={`w-32 sm:w-36 h-10 font-medium transition ${role === "USER"
								? "bg-orange-400 text-white"
								: "bg-white text-orange-400"
								}`}
							value="USER"
							onClick={(e) => setRole(e.target.value)}
						>
							Job Seeker
						</button>

						<button
							type="button"
							className={`w-32 sm:w-36 h-10 font-medium transition ${role === "COMPANY"
								? "bg-orange-400 text-white"
								: "bg-white text-orange-400"
								}`}
							value="COMPANY"
							onClick={(e) => setRole(e.target.value)}
						>
							Company
						</button>

					</div>

					{/* Title */}
					<p className="text-black text-2xl sm:text-3xl lg:text-4xl font-bold text-center">
						Get More Opportunities
					</p>

					{/* Google signup */}
					<button
						onClick={handleClick}
						className="w-full h-14 text-orange-400 font-bold border border-gray-500 rounded-md"
					>
						Sign Up With Google
					</button>

					{/* Divider */}
					<div className="flex items-center justify-between w-full gap-4">

						<div className="flex-1 h-[0.5px] bg-black"></div>

						<p className="text-gray-400 text-sm sm:text-base whitespace-nowrap">
							Or Sign Up With Email
						</p>

						<div className="flex-1 h-[0.5px] bg-black"></div>

					</div>

					{/* Form */}
					<form
						onSubmit={handleSubmit(onSubmit)}
						className="w-full flex flex-col gap-4"
					>

						{/* Username */}
						<div className="w-full flex flex-col items-start gap-2">

							<label htmlFor="username">
								Username
							</label>

							<input
								id="username"
								{...register("username", {
									required: "Password is required",
									minLength: {
										value: 4,
										message: "username must be at least 4 characters",
									},

									maxLength: {
										value: 20,
										message: "username must not exceed 20 characters",
									}
								})}
								// aria-invalid={errors.username ? "true" : "false"}
								type="text"
								className="w-full h-14 border border-gray-500 rounded-md px-4 placeholder:text-gray-400"
								placeholder="Enter Your Username"
							/>


							{errors.username && (
								<p role="alert" className="text-red-400 text-sm">
									{errors.username.message}
								</p>
							)}

							{/* {errors.username?.type !== "required" && errors.username && (
								<p role="alert" className="text-red-400 text-sm">
									Username should be between 4 and 20 characters
								</p>
							)} */}

						</div>

						{/* Email */}
						<div className="w-full flex flex-col items-start gap-2">

							<label htmlFor="email">
								Email
							</label>

							<input
								id="email"
								{...register("email", {
									required: "email is required",
									minLength: {
										value: 8,
										message: "email must be at least 8 characters",
									},

									maxLength: {
										value: 20,
										message: "email must not exceed 20 characters",
									},

									pattern: {
										value: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/i,
										message: "Please enter a valid email address"
									}
								})}
								type="email"
								className="w-full h-14 border border-gray-500 rounded-md px-4 placeholder:text-gray-400"
								placeholder="Enter Your Email"
							/>

							{errors.email && (
								<p role="alert" className="text-red-400 text-sm">
									{errors.email.message}
								</p>
							)}

						</div>

						{/* Password */}
						<div className="w-full flex flex-col items-start gap-2">

							<label htmlFor="password">
								Password
							</label>

							<input
								id="password"
								{...register("password", {
									required: "password is required",
									minLength: {
										value: 8,
										message: "password must be at least 8 characters",
									},

									maxLength: {
										value: 20,
										message: "password must not exceed 20 characters",
									},
								})}
								aria-invalid={errors.password ? "true" : "false"}
								type="password"
								className="w-full h-14 border border-gray-500 rounded-md px-4 placeholder:text-gray-400"
								placeholder="Enter Your Password"
							/>

							{errors.password && (
								<p role="alert" className="text-red-400 text-sm">
									{errors.password.message}
								</p>
							)}


						</div>

						{/* Submit */}
						<input
							type="submit"
							className="w-full h-14 bg-orange-400 text-white font-bold rounded-md cursor-pointer"
							value="Sign Up"
						/>

					</form>

					{/* Login + Terms */}
					<div className="w-full flex flex-col items-start gap-4">

						<p className="text-gray-500 text-sm sm:text-base">
							Already Have An Account?{" "}
							<Link
								className="text-orange-400"
								to="/signin"
							>
								Sign In
							</Link>
						</p>

						<p className="text-gray-500 text-sm sm:text-base leading-relaxed">
							By clicking 'Sign Up', you acknowledge that you have read and
							accept the{" "}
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