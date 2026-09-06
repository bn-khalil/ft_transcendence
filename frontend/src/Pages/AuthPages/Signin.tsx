import { useForm } from "react-hook-form"
import { signin } from "../../network/lib/auth";
import { Link, useNavigate } from "react-router-dom";

export default function Signin() {

	const { register, formState: { errors }, handleSubmit } = useForm()
	let navigate = useNavigate();

	const onSubmit = (data: any) => {
		signin({ email: data.email, password: data.password })
			.then((response) => {
				localStorage.setItem("token", response.data.token);
				console.log("token" + localStorage.getItem("token"));
				navigate("/settings");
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
		<div className="min-h-screen w-full flex text-black">

			{/* Left side - hidden on mobile */}
			<div className="hidden lg:block lg:w-1/2 bg-black min-h-screen"> </div>

			{/* Right side */}
			<div className="w-full lg:w-1/2 min-h-screen bg-white flex flex-col items-center justify-center px-6 py-10">

				<div className="w-full max-w-[500px] flex flex-col items-center gap-8">

					{/* Title */}
					<p className="text-2xl sm:text-3xl lg:text-4xl font-bold">Welcome Back</p>

					{/* Google button */}
					<button onClick={handleClick} className="w-full h-14 text-orange-400 font-bold border border-gray-500 rounded-md">
						Sign In With Google
					</button>

					{/* Divider */}
					<div className="flex items-center justify-between w-full gap-4">
						<div className="flex-1 h-[0.5px] bg-black"></div>

						<p className="text-gray-400 text-sm sm:text-base whitespace-nowrap">
							Or Sign In With Email
						</p>

						<div className="flex-1 h-[0.5px] bg-black"></div>
					</div>

					{/* Form */}
					<form onSubmit={handleSubmit(onSubmit)} className="w-full flex flex-col gap-6">

						{/* Email */}
						<div className="w-full flex flex-col items-start gap-2">

							<label htmlFor="email">Email</label>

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
								type="text"
								className="w-full h-14 border border-gray-500 rounded-md pl-4 pr-4 placeholder:text-gray-400"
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

							<label htmlFor="password"> Password </label>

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
								type="password"
								className="w-full h-14 border border-gray-500 rounded-md pl-4 pr-4 placeholder:text-gray-400"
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
							value="Sign In"
						/>

					</form>

					{/* Sign up */}
					<div className="w-full">
						<p className="text-gray-500 text-sm sm:text-base">
							Don't Have An Account?{" "}
							<Link className="text-orange-400" to="/accounts/register">
								Sign Up
							</Link>
						</p>
					</div>

				</div>

			</div>

		</div>
	)
}