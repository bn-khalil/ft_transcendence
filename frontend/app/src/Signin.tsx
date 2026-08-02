import axios from "axios";
import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router";

export default function Signin() {

	const { register, formState: { errors }, handleSubmit } = useForm()
	let navigate = useNavigate();

	const onSubmit = (data) => {
		axios.post(
			'http://127.0.0.1:3000/auth/signin',
			{
				email: data.email,
				password: data.password,
			}
		)
		.then((response) => {
			console.log(response.data.token);
			localStorage.setItem("token", response.data.token);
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
		<div className="h-screen w-screen flex text-black">

			<div className="w-1/2 bg-yellow-50 h-full">

			</div>

			<div className="w-1/2 bg-white h-full flex flex-col items-center justify-center gap-8">

				{/* <div className="flex items-center justify-center">
					<button className="w-30 h-10 bg-orange-400 text-white">Job Seeker</button>
					<button className="w-30 h-10 bg-white text-orange-400">Company</button>
				</div> */}

				<p className="text-black text-4xl font-bold">Welcome Back</p>

				<button onClick={handleClick} className="text-orange-400 font-bold border border-gray-500 w-125 h-14 ">Sign In With Google</button>

				<div className="flex items-center justify-between w-125">
					<div className="w-30 h-[0.5px] bg-black"></div>
					<p className="text-gray-400">Or Sign In With Email</p>
					<div className="w-30 h-[0.5px] bg-black"></div>
				</div>

				<form onSubmit={handleSubmit(onSubmit)} className="bg-white flex flex-col items-center justify-center gap-8">

					<div className="flex flex-col items-start gap-2">
						<label htmlFor="">Email</label>
						<input {...register("email", { required: true, minLength:8, maxLength: 20, pattern: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/i })} aria-invalid={errors.email ? "true" : "false"} type="text" className="w-125 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder="Enter Your Email" />
						{errors.email?.type === "required" && (<p role="alert" className="text-red-400">email is required</p>)}
						{errors.email?.type !== "required" && errors.email && (<p role="alert" className="text-red-400">Invalid Email format</p>)}
					</div>

					<div className="flex flex-col items-start gap-2">
						<label htmlFor="">Password</label>
						<input {...register("password", { required: true, minLength:8, maxLength: 20 })} aria-invalid={errors.password ? "true" : "false"} type="password" className="w-125 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder="Enter Your Password" />
						{errors.password?.type === "required" && (<p role="alert" className="text-red-400">password is required</p>)}
						{errors.password?.type !== "required" && errors.password && (<p role="alert" className="text-red-400">password should be between 8 and 20 char</p>)}
					</div>

					<input type="submit" className="bg-orange-400 text-white font-bold w-125 h-14" value={"Sign In"} />

				</form>


				<div className="flex flex-col items-start w-125">
					<p className="text-gray-500">Dont Have An Account? <Link className="text-orange-400" to="/signup">Sign Up</Link></p>
				</div>

			</div>

		</div>
	)
}