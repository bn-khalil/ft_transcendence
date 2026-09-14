import { useForm } from "react-hook-form"
import { getAuthProfile, signin } from "../../network/lib/auth";
import { Link, useNavigate } from "react-router-dom";
import useDataStore from "./store";
import { getUserProfile } from "../../network/lib/user";
import { FcGoogle } from "react-icons/fc";


export default function Signin() {

	const { register, formState: { errors }, handleSubmit } = useForm()
	let navigate = useNavigate();
	const updateId = useDataStore((state) => state.updateId)
	const updateUsername = useDataStore((state) => state.updateUsername)
	const updateEmail = useDataStore((state) => state.updateEmail)
	const updateRole = useDataStore((state) => state.updateRole)
	const updateGauth = useDataStore((state) => state.updateGauth)
	const updateFirstname = useDataStore((state) => state.updateFirstname)
	const updateLastname = useDataStore((state) => state.updateLastname)
	const updateGender = useDataStore((state) => state.updateGender)
	const updateDate = useDataStore((state) => state.updateDate)
	const updateNumber = useDataStore((state) => state.updateNumber)
	const updateImage = useDataStore((state) => state.updateImage)
	const updateIsComplete = useDataStore((state) => state.updateIsComplete)

	const onSubmit = (data: any) => {
		signin({ email: data.email, password: data.password })
			.then((response) => {
				localStorage.setItem("token", response.data.token);
				console.log("token" + localStorage.getItem("token"));
				getAuthProfile()
					.then((response) => {
						updateId(response.data.id)
						updateUsername(response.data.username)
						updateEmail(response.data.email)
						updateRole(response.data.role)
						updateGauth(response.data.gAuth)
					})
					.catch((error) => {
						console.error(error);
					})
					.finally(() => {
						console.log("Request completed");
					});
				getUserProfile()
					.then((response) => {
						console.log("++++++++++++++++++++++++++++++" + response.data.isComplete)
						updateIsComplete(response.data.isComplete)
						updateFirstname(response.data.firstname)
						updateLastname(response.data.lastname)
						updateGender(response.data.gender)
						updateDate(response.data.date)
						updateNumber(response.data.number)
						updateImage(response.data.image)
					})
					.catch((error) => {
						console.error(error);
					})
					.finally(() => {
						console.log("Request completed");
					});
				navigate("/dashboard");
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
				{/* 
				<img
					src="/images/login-hero.png"
					alt=""
					className="absolute bottom-0 left-1/2 w-[75%] max-w-[560px] -translate-x-1/2"
				/>

				<div className="absolute top-[20%] left-[11%] bg-white px-5 py-6 shadow-sm">
					<div className="flex gap-1 mb-5">
						<span className="w-2 h-5 bg-orange-200 rounded-full" />
						<span className="w-2 h-7 bg-orange-400 rounded-full" />
						<span className="w-2 h-5 bg-orange-200 rounded-full" />
						<span className="w-2 h-7 bg-orange-500 rounded-full" />
					</div>

					<p className="text-xl font-bold text-gray-800">100K+</p>
					<p className="text-sm text-gray-400">People got hired</p>
				</div>

				<div className="absolute bottom-[3%] right-[9%] w-64 bg-white p-5 shadow-sm">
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

					{/* <div className="flex justify-center mb-7">
						<div className="flex text-sm font-semibold">
							<span className="bg-orange-400 text-white px-3 py-2">
								Job Seeker
							</span>
							<span className="text-orange-400 px-3 py-2">
								Company
							</span>
						</div>
					</div> */}

					<h1 className="text-center text-3xl font-bold tracking-tight text-gray-800 mb-7">
						Welcome Back, Dude
					</h1>

					<button
						onClick={handleClick}
						className="w-full h-12 border border-[#d8d8ef] text-orange-400 font-semibold flex items-center justify-center gap-3 hover:bg-orange-50 transition"
					>
						{/* <span className="text-lg font-bold text-blue-500">G</span>
						 */}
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
										message: "Please enter a valid email address",
									},
								})}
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
		// <div className="min-h-screen w-full flex">

		// 	<div className="hidden lg:block lg:w-1/2 bg-black min-h-screen"> </div>

		// 	<div className="w-full lg:w-1/2 min-h-screen bg-white flex flex-col items-center justify-center px-6 py-10">

		// 		<div className="w-full max-w-[500px] flex flex-col items-center gap-8">

		// 			<p className="text-2xl sm:text-3xl lg:text-4xl font-bold">Welcome Back</p>
		// 			<button onClick={handleClick} className="w-full h-14 text-orange-400 font-bold border border-gray-500 text-lg font-bold tracking-tight">Sign In With Google</button>

		// 			<div className="flex items-center justify-between w-full gap-4">
		// 				<div className="flex-1 h-[0.5px] bg-black"></div>
		// 				<p className="text-gray-400 text-sm sm:text-base whitespace-nowrap">Or Sign In With Email</p>
		// 				<div className="flex-1 h-[0.5px] bg-black"></div>
		// 			</div>

		// 			<form onSubmit={handleSubmit(onSubmit)} className="w-full flex flex-col gap-6">

		// 				<div className="w-full flex flex-col items-start gap-2">
		// 					<label className="text-lg font-bold tracking-tight text-gray-600">Email</label>
		// 					<input
		// 						{...register("email", {
		// 							required: "email is required",
		// 							minLength: { value: 8, message: "email must be at least 8 characters", },
		// 							maxLength: { value: 20, message: "email must not exceed 20 characters", },
		// 							pattern: { value: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/i, message: "Please enter a valid email address" }
		// 						})}
		// 						type="text"
		// 						className="w-full h-14 border border-gray-500 pl-4 pr-4 placeholder:text-gray-400 font-bold tracking-tight"
		// 						placeholder="Enter Your Email"
		// 					/>
		// 					{errors.email && (<p role="alert" className="text-red-400 text-sm">{errors.email.message}</p>)}
		// 				</div>

		// 				<div className="w-full flex flex-col items-start gap-2">
		// 					<label className="text-lg font-bold tracking-tight text-gray-600"> Password </label>
		// 					<input
		// 						id="password"
		// 						{...register("password", {
		// 							required: "password is required",
		// 							minLength: { value: 8, message: "password must be at least 8 characters", },
		// 							maxLength: { value: 20, message: "password must not exceed 20 characters", },
		// 						})}
		// 						type="password"
		// 						className="w-full h-14 border border-gray-500 pl-4 pr-4 placeholder:text-gray-400 font-bold tracking-tight"
		// 						placeholder="Enter Your Password"
		// 					/>
		// 					{errors.password && (<p role="alert" className="text-red-400 text-sm">{errors.password.message}</p>)}
		// 				</div>

		// 				<input
		// 					type="submit"
		// 					className="w-full h-14 bg-orange-400 text-white font-bold cursor-pointer text-lg font-bold tracking-tight"
		// 					value="Sign In"
		// 				/>

		// 			</form>

		// 			<div className="w-full">
		// 				<p className="text-gray-500 text-sm sm:text-base">
		// 					Don't Have An Account?{" "}
		// 					<Link className="text-orange-400" to="/accounts/register">
		// 						Sign Up
		// 					</Link>
		// 				</p>
		// 			</div>

		// 		</div>

		// 	</div>

		// </div>
	)
}