import { useForm } from "react-hook-form"
import { getAuthProfile, signin } from "../../network/lib/auth";
import { Link, useNavigate } from "react-router-dom";
import useDataStore from "./store";
import { getUserProfile } from "../../network/lib/user";
import { FcGoogle } from "react-icons/fc";
import useUserStore from "./store";


export default function Signin() {
	const { register, formState: { errors }, handleSubmit, setError } = useForm()
	let navigate = useNavigate();
	// const updateId = useDataStore((state) => state.updateId)
	// const updateUsername = useDataStore((state) => state.updateUsername)
	// const updateEmail = useDataStore((state) => state.updateEmail)
	// const updateRole = useDataStore((state) => state.updateRole)
	// const updateGauth = useDataStore((state) => state.updateGauth)
	// const updateFirstname = useDataStore((state) => state.updateFirstname)
	// const updateLastname = useDataStore((state) => state.updateLastname)
	// const updateGender = useDataStore((state) => state.updateGender)
	// const updateDate = useDataStore((state) => state.updateDate)
	// const updateNumber = useDataStore((state) => state.updateNumber)
	// const updateImage = useDataStore((state) => state.updateImage)
	// const updateIsComplete = useDataStore((state) => state.updateIsComplete)
	const setUserValue = useUserStore((state) => state.setUserValue)

	const onSubmit = (data: any) => {
		signin({ email: data.email, password: data.password })
			.then((response) => {
				localStorage.setItem("token", response.data.token);
				getAuthProfile()
					.then((response) => {
						// updateId(response.data.id)
						// updateUsername(response.data.username)
						// updateEmail(response.data.email)
						// updateRole(response.data.role)
						// updateGauth(response.data.gAuth)
						setUserValue('id', response.data.id)
						setUserValue('username', response.data.username)
						setUserValue('email', response.data.email)
						setUserValue('role', response.data.role)
						setUserValue('gAuth', response.data.gAuth)
					})
					.catch((error) => {
					})
				getUserProfile()
					.then((response) => {
						// updateIsComplete(response.data.isComplete)
						// updateFirstname(response.data.firstname)
						// updateLastname(response.data.lastname)
						// updateGender(response.data.gender)
						// updateDate(response.data.date)
						// updateNumber(response.data.number)
						// updateImage(response.data.image)
						setUserValue('isComplete', response.data.isComplete)
						setUserValue('firstname', response.data.firstname)
						setUserValue('lastname', response.data.lastname)
						setUserValue('gender', response.data.gender)
						setUserValue('date', response.data.date)
						setUserValue('number', response.data.number)
						setUserValue('image', response.data.image)
					})
					.catch((error) => {
					})
				navigate("/dashboard");
			})
			.catch((error) => {
				setError("password", {message: error.response.data.message});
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
	)
}