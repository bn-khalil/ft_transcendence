import { useForm } from "react-hook-form"
import { getAuthProfile, signin } from "../../network/lib/auth";
import { Link, useNavigate } from "react-router-dom";
import useDataStore from "./store";
import { getUserProfile } from "../../network/lib/user";

export default function Signin() {

	const { register, formState: { errors }, handleSubmit } = useForm()
	let navigate = useNavigate();
	const updateId = useDataStore((state) => state.updateId)
	const updateUsername = useDataStore((state) => state.updateUsername)
	const updateEmail = useDataStore((state) => state.updateEmail)
	const updateRole = useDataStore((state) => state.updateRole)
	const updateGauth = useDataStore((state) => state.updateGauth)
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
						updateGauth(response.data.gauth)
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
						// updateFirstname(response.data.firstname)
						// updateLastname(response.data.lastname)
						// updateGender(response.data.gender)
						// updateDate(response.data.date)
						// updateNumber(response.data.number)
						// updateImage(response.data.image)
					})
					.catch((error) => {
						console.error(error);
					})
					.finally(() => {
						console.log("Request completed");
					});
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
		<div className="min-h-screen w-full flex">

			<div className="hidden lg:block lg:w-1/2 bg-black min-h-screen"> </div>

			<div className="w-full lg:w-1/2 min-h-screen bg-white flex flex-col items-center justify-center px-6 py-10">

				<div className="w-full max-w-[500px] flex flex-col items-center gap-8">

					<p className="text-2xl sm:text-3xl lg:text-4xl font-bold">Welcome Back</p>
					<button onClick={handleClick} className="w-full h-14 text-orange-400 font-bold border border-gray-500 text-lg font-bold tracking-tight">Sign In With Google</button>

					<div className="flex items-center justify-between w-full gap-4">
						<div className="flex-1 h-[0.5px] bg-black"></div>
						<p className="text-gray-400 text-sm sm:text-base whitespace-nowrap">Or Sign In With Email</p>
						<div className="flex-1 h-[0.5px] bg-black"></div>
					</div>

					<form onSubmit={handleSubmit(onSubmit)} className="w-full flex flex-col gap-6">

						<div className="w-full flex flex-col items-start gap-2">
							<label className="text-lg font-bold tracking-tight text-gray-600">Email</label>
							<input
								{...register("email", {
									required: "email is required",
									minLength: { value: 8, message: "email must be at least 8 characters", },
									maxLength: { value: 20, message: "email must not exceed 20 characters", },
									pattern: { value: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/i, message: "Please enter a valid email address" }
								})}
								type="text"
								className="w-full h-14 border border-gray-500 pl-4 pr-4 placeholder:text-gray-400 font-bold tracking-tight"
								placeholder="Enter Your Email"
							/>
							{errors.email && (<p role="alert" className="text-red-400 text-sm">{errors.email.message}</p>)}
						</div>

						<div className="w-full flex flex-col items-start gap-2">
							<label className="text-lg font-bold tracking-tight text-gray-600"> Password </label>
							<input
								id="password"
								{...register("password", {
									required: "password is required",
									minLength: { value: 8, message: "password must be at least 8 characters", },
									maxLength: { value: 20, message: "password must not exceed 20 characters", },
								})}
								type="password"
								className="w-full h-14 border border-gray-500 pl-4 pr-4 placeholder:text-gray-400 font-bold tracking-tight"
								placeholder="Enter Your Password"
							/>
							{errors.password && (<p role="alert" className="text-red-400 text-sm">{errors.password.message}</p>)}
						</div>

						<input
							type="submit"
							className="w-full h-14 bg-orange-400 text-white font-bold cursor-pointer text-lg font-bold tracking-tight"
							value="Sign In"
						/>

					</form>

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