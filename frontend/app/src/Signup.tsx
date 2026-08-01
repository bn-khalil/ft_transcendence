import axios from "axios";
import { useState } from "react";
import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router";

export default function Signup() {

	const { register, formState: { errors }, handleSubmit } = useForm()
	const [role, setRole] = useState('Job Seeker')

	let navigate = useNavigate();

	const onSubmit = (data) => {
		axios.post(
			'http://127.0.0.1:3000/auth/signup',
			{
				username: data.username,
				email: data.email,
				password: data.password,
				role: role,
			}
		)
		.then((response) => {
			console.log(response.data);
			navigate("/signin");
		})
		.catch((error) => {
			console.error(error);
		})
		.finally(() => {
			console.log("Request completed");
		});
	}

	const handleClick = async () =>
	{
		window.location.href = 'http://127.0.0.1:3000/auth/google';
	}

	return (
		<div className="h-screen w-screen flex text-black">

			<div className="w-1/2 bg-yellow-50 h-full">

			</div>

			<div className="w-1/2 bg-white h-full flex flex-col items-center justify-center gap-8">

				<div className="flex items-center justify-center">
					<button className={role === "Job Seeker" ? "w-30 h-10 bg-orange-400 text-white" : "w-30 h-10 bg-white text-orange-400"} value="Job Seeker" onClick={(e) => setRole(e.target.value)} >Job Seeker</button>
					<button className={role === "Company" ? "w-30 h-10 bg-orange-400 text-white" : "w-30 h-10 bg-white text-orange-400"} value="Company" onClick={(e) => setRole(e.target.value)}>Company</button>
				</div>

				<p className="text-black text-4xl font-bold">Get More Opportunities</p>

				<button onClick={handleClick} className="text-orange-400 font-bold border border-gray-500 w-125 h-14 ">Sign Up With Google</button>

				<div className="flex items-center justify-between w-125">
					<div className="w-30 h-[0.5px] bg-black"></div>
					<p className="text-gray-400">Or Sign Up With Email</p>
					<div className="w-30 h-[0.5px] bg-black"></div>
				</div>

				<form onSubmit={handleSubmit(onSubmit)} className="bg-white flex flex-col items-center justify-center gap-8">

					<div className="flex flex-col items-start gap-2">
						<label htmlFor="">Username</label>
						<input {...register("username", { required: true, minLength:4, maxLength: 20,})} aria-invalid={errors.username ? "true" : "false"} type="text" className="w-125 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder="Enter Your Username" />
						{errors.username?.type === "required" && (<p role="alert" className="text-red-400">username is required</p>)}
						{errors.username?.type !== "required" && errors.username && (<p role="alert" className="text-red-400">full name should be between 4 and 20 char</p>)}
					</div>

					<div className="flex flex-col items-start gap-2">
						<label htmlFor="">Email</label>
						<input {...register("email", { required: true, minLength:8, maxLength: 20, pattern: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/i })} aria-invalid={errors.email ? "true" : "false"} type="text" className="w-125 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder="Enter Your Email" />
						{errors.email?.type === "required" && (<p role="alert" className="text-red-400">email is required</p>)}
						{errors.email?.type !== "required" && errors.email && (<p role="alert" className="text-red-400">Invalid Email format</p>)}
					</div>

					<div className="flex flex-col items-start gap-2">
						<label htmlFor="">Password</label>
						<input {...register("password", { required: true ,minLength:8,  maxLength: 20})} aria-invalid={errors.password ? "true" : "false"} type="password" className="w-125 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder="Enter Your Password" />
						{errors.password?.type === "required" && (<p role="alert" className="text-red-400">password is required</p>)}
						{errors.password?.type !== "required" && errors.password && (<p role="alert" className="text-red-400">password should be between 8 and 20 char</p>)}
					</div>

					<input type="submit" className="bg-orange-400 text-white font-bold w-125 h-14" value={"Sing Up"}/>

				</form>

				<div className="flex flex-col items-start w-125">
					<p className="text-gray-500">Already Have An Account? <Link className="text-orange-400" to="/signin">Sign In</Link></p>
					<br />
					<p className="text-gray-500">By clicking 'Sign Up', you acknowledge that you have read and accept the <span className="text-orange-400">Terms of Service</span> and <span className="text-orange-400">Privacy Policy</span>.</p>
				</div>

			</div>

		</div>
	)
}