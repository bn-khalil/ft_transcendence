import axios from "axios";
import { useForm } from "react-hook-form";

export default function UpdatePassword() {
	const { register, formState: { errors }, handleSubmit } = useForm()

	const onSubmit = (data) => {
		const token = localStorage.getItem('token');
		axios.post(
			'http://127.0.0.1:3000/users/updatePassword',
			{
				oldPass: data.oldPass,
				newPass: data.newPass,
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
					<p className="font-bold pb-4">New Password</p>
					<p className="text-gray-500">Manage your password to make</p>
					<p className="text-gray-500">sure it is safe</p>
				</div>

				<form onSubmit={handleSubmit(onSubmit)} className="w-1/2 flex flex-col gap-8 h-1/3">

					<div className="flex flex-col items-start gap-2">
						<label htmlFor="">Old Password</label>
						<input {...register("oldPass", { required: true, minLength: 8, maxLength: 20 })} aria-invalid={errors.oldPass ? "true" : "false"} type="text" className="w-144 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder="Enter Your Old Password" />
						{errors.oldPass?.type === "required" && (<p role="alert" className="text-red-400">full name is required</p>)}
						{errors.oldPass?.type !== "required" && errors.fullName && (<p role="alert" className="text-red-400">full name should be between 4 and 20 char</p>)}
					</div>

					<div className="flex flex-col items-start gap-2">
						<label htmlFor="">New Password</label>
						<input {...register("newPass", { required: true, minLength: 8, maxLength: 20 })} aria-invalid={errors.newPass ? "true" : "false"} type="text" className="w-144 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder="Enter Your New Password" />
						{errors.newPass?.type === "required" && (<p role="alert" className="text-red-400">full name is required</p>)}
						{errors.newPass?.type !== "required" && errors.fullName && (<p role="alert" className="text-red-400">full name should be between 4 and 20 char</p>)}
					</div>

					<input type="submit" className="bg-orange-400 text-white font-bold w-50 h-14" value={"Change Password"} />

				</form>

			</div>

		</div>
	)
}
