import { useForm } from "react-hook-form";
import axios from "axios";
import useDataStore from "./store";

export default function UpdateEmail() {
	const email = useDataStore((state) => state.email)
	const { register, formState: { errors }, handleSubmit } = useForm()

	const onSubmit = (data) => {
		const token = localStorage.getItem('token');
		axios.post(
			'http://127.0.0.1:3000/users/updateEmail',
			{
				email: data.email,
			},
			{
				headers: {
					Authorization: `Bearer ${token}`
				}
			}
		)
			.then((response) => {
				console.log(response.data);
			})
			.catch((error) => {
				console.error(error);
			})
			.finally(() => {
				console.log("Request completed");
			});
	}

	return (

		<div className="flex items-center justify-center w-full h-1/3">

			<div className="flex items-start justify-between w-full">
				<div className="w-100  h-40">
					<p className="font-bold pb-4">Update Email</p>
					<p className="text-gray-500">Update your email address</p>
					<p className="text-gray-500">to make sure it is safe</p>
				</div>

				<div className="w-1/2 flex flex-col gap-8 h-1/3">

					<div>
						<p>{email}</p>
						<p className="text-gray-500">Your email address is verified.</p>
					</div>

					<form onSubmit={handleSubmit(onSubmit)} className="w-1/2 flex flex-col gap-8 h-1/3">
						<div className="flex flex-col items-start gap-2">
							<label htmlFor="">Update Email</label>
							<input {...register("email", { required: true, minLength: 8, maxLength: 20, pattern: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/i })} aria-invalid={errors.email ? "true" : "false"} type="text" className="w-144 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder="Enter Your New Email" />
							{errors.email?.type === "required" && (<p role="alert" className="text-red-400">email is required</p>)}
							{errors.email?.type !== "required" && errors.email && (<p role="alert" className="text-red-400">Invalid Email format</p>)}
						</div>

						<input type="submit" className="bg-orange-400 text-white font-bold w-50 h-14" value={"Update Email"} />
					</form>


				</div>

			</div>

		</div>
	)
}
