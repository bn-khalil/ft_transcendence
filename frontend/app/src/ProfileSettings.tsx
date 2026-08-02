import axios from "axios";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router";
import useDataStore from "./store";


export default function ProfileSettings() {
	const username = useDataStore((state) => state.username)
	const email = useDataStore((state) => state.email)
	const role = useDataStore((state) => state.role)
	const gauth = useDataStore((state) => state.gauth)
	const firstname = useDataStore((state) => state.firstname)
	const lastname = useDataStore((state) => state.lastname)
	const gender = useDataStore((state) => state.gender)
	const date = useDataStore((state) => state.date)
	const number = useDataStore((state) => state.number)
	const image = useDataStore((state) => state.image)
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
	const { register, formState: { errors }, handleSubmit } = useForm()

	useEffect(() => {
		const token = localStorage.getItem("token");
		axios.get(
			'http://127.0.0.1:3000/users/profile',
			{ headers: { Authorization: `Bearer ${token}` } },
		)
			.then((response) => {
				console.log(response.data)
				updateFirstname(response.data.firstname)
				updateLastname(response.data.lastname)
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

		axios.get(
			'http://127.0.0.1:3000/auth/profile',
			{ headers: { Authorization: `Bearer ${token}` } },
		)
			.then((response) => {
				console.log(response.data)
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
	}, [])

	const onSubmit = (data) => {
		const formData = new FormData();
		formData.append('file', data.file[0]);
		const token = localStorage.getItem('token');
		axios.post(
			'http://127.0.0.1:3000/users/upload', formData,
			{
				headers: {

					Authorization: `Bearer ${token}`
				}
			},
		)
			.then((response) => {
				console.log(response.data);
				// axios.get(
				// 	'http://127.0.0.1:3000/users/profile',
				// 	{ headers: { Authorization: `Bearer ${token}` } },
				// )
				// 	.then((response) => {
				// 		updateImage(response.data.image)
				// 	})
			})
			.catch((error) => {
				console.error(error);
			})
			.finally(() => {
				console.log("Request completed");
			});

		axios.patch(
			'http://127.0.0.1:3000/users',
			{
				firstname: data.firstname,
				lastname: data.lastname,
				number: data.number,
				date: data.date,
				gender: data.gender,
			},
			{
				headers: {
					Authorization: `Bearer ${token}`
				}
			},
		)

		axios.post(
			'http://127.0.0.1:3000/auth/updaterole',
			{
				role: role,
			},
			{
				headers: {
					Authorization: `Bearer ${token}`
				}
			},
		)
	}

	return (
		<div className="h-screen w-screen flex text-black">

			<div className="w-1/6 bg-stone-900 h-full">

			</div>

			<div className="w-full h-full flex flex-col items-start justify-start">

				<div className="flex items-center justify-between w-full px-8 h-1/10">

					<h1 className=" text-4xl font-bold">Settings</h1>

					<button className="text-orange-400 font-bold border border-gray-500 w-70 h-14">Back To Home Page</button>

				</div>

				<div className="w-full h-px bg-gray-500"></div>

				<div className="flex flex-col h-full p-8 bg-gray-50 w-full gap-2">

					<div className="flex items-center gap-8 font-bold">
						<p className="text-orange-400">My Profile</p>
						<Link className="text-gray-500" to="/LoginSettings">Login Details</Link>
					</div>

					<div className="w-full h-px bg-gray-500"></div>

					<div className="flex flex-col justify-center gap-2 h-1/10">
						<p className="font-bold">Basic Information</p>
						<p className="text-gray-500">This is your personal information that you can update anytime.</p>
					</div>

					<div className="w-full h-px bg-gray-500"></div>

					<div className="flex items-center justify-between w-full h-1/4">
						<div className="w-100  h-40">
							<p className="font-bold pb-4">Profile Photo</p>
							<p className="text-gray-500">This image will be shown publicly</p>
							<p className="text-gray-500">as your profile picture,</p>
							<p className="text-gray-500">it will help recruiters recognize you!</p>
						</div>


						<div className="flex items-center gap-10 w-1/2">

							<div className="avatar">
								<div className="ring-orange-400 ring-offset-base-100 w-30 rounded-full ring-2 ring-offset-2">
									<img src={image.includes("http") ? image : `http://127.0.0.1:3000/public/${image}`} />
								</div>
							</div>

							<div className="w-100 h-40 border-2 border-orange-400 rounded-2xl flex flex-col items-center justify-center">

								<div className="w-100">
									<label htmlFor="file-upload" className="flex flex-col items-center justify-center">
										<p><span className=" text-orange-400"> Click to replace</span> or drag and drop</p>
										<p>SVG, PNG, JPG or GIF (max. 400 x 400px)</p>
									</label>
									<input {...register("file", { required: true })} aria-invalid={errors.file ? "true" : "false"} type="file" id="file-upload" className="hidden" />
								</div>
								{errors.file?.type === "required" && (<p role="alert" className="text-red-400">file is required</p>)}
							</div>
						</div>
					</div>

					<div className="w-full h-px bg-gray-500"></div>

					<div className="flex items-center justify-center w-full h-1/2">

						<div className="flex items-start justify-between w-full">
							<p className="font-bold">Personal Details</p>

							<div className="w-1/2 flex flex-col gap-8 h-1/3">

								<div className="flex flex-col items-start gap-2">
									<label htmlFor="">firstname</label>
									<input defaultValue={firstname} {...register("firstname", { required: true })} aria-invalid={errors.firstname ? "true" : "false"} type="text" className="w-144 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder={firstname ? firstname : "Enter Your First Name"} />
									{errors.firstname?.type === "required" && (<p role="alert" className="text-red-400">firstname is required</p>)}
								</div>

								<div className="flex flex-col items-start gap-2">
									<label htmlFor="">lastname</label>
									<input defaultValue={lastname}  {...register("lastname", { required: true })} aria-invalid={errors.lastname ? "true" : "false"} type="text" className="w-144 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder={lastname ? lastname : "Enter Your Last Name"} />
									{errors.lastname?.type === "required" && (<p role="alert" className="text-red-400">lastname is required</p>)}
								</div>

								<div className="flex flex-col items-start gap-2">
									<label htmlFor="">Phone Number</label>
									<input defaultValue={number} {...register("number", { required: true, minLength: 10, maxLength: 20 })} aria-invalid={errors.number ? "true" : "false"} type="text" className="w-144 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder={number ? number : "Enter Your Phone Number"}/>
									{errors.number?.type === "required" && (<p role="alert" className="text-red-400">number is required</p>)}
								</div>

								<div className="flex items-center gap-4">

									<div className="flex flex-col items-start gap-2">
										<label htmlFor="">Date of Birth</label>
										<input defaultValue={date} {...register("date", { required: true })} aria-invalid={errors.date ? "true" : "false"} type="date" className="w-70 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder={date ? date : "Enter Your Date of Birth"}/>
										{errors.date?.type === "required" && (<p role="alert" className="text-red-400">date is required</p>)}
									</div>

									<div className="flex flex-col items-start gap-2">
										<label htmlFor="">Gender</label>
										<select defaultValue={gender} {...register("gender", { required: true })} aria-invalid={errors.gender ? "true" : "false"} className="w-70 h-14 border border-gray-500 pl-4 placeholder:text-gray-400">
											<option value="male">male</option>
											<option  value="female">female</option>
										</select>
										{errors.date?.type === "required" && (<p role="alert" className="text-white">date is required</p>)}
										{errors.gender?.type === "required" && (<p role="alert" className="text-red-400">gender is required</p>)}
									</div>
								</div>

							</div>

						</div>

					</div>

					<div className="w-full h-px bg-gray-500"></div>

					<div className="flex items-center justify-center h-1/6">
						<div className="flex items-start justify-between w-full">
							<div className="">
								<p className="font-bold">Account Type</p>
								<p className="text-gray-500">You can update your account type</p>
							</div>


							<div className="flex flex-col gap-8 w-1/2">

								<div className="flex items-start gap-4">
									{/* <input type="radio" className="mt-1" value="Job Seeker" checked={role === 'Job Seeker'} onChange={(e) => setRole(e.target.value)} /> */}
									<input type="radio" name="radio-8" className="radio radio-warning" value="Job Seeker" checked={role === 'Job Seeker'} onChange={(e) => updateRole(e.target.value)} />
									<div>
										<p>Job Seeker</p>
										<p className="text-gray-500">Looking for a job</p>
									</div>
								</div>

								<div className="flex items-start gap-4">
									{/* <input type="radio" className="mt-1" value="Employer" checked={role === 'Employer'} onChange={(e) => setRole(e.target.value)} /> */}
									<input type="radio" name="radio-8" className="radio radio-warning" value="Company" checked={role === 'Company'} onChange={(e) => updateRole(e.target.value)} />
									<div>
										<p>Company</p>
										<p className="text-gray-500">Hiring, sourcing candidates, or posting a jobs</p>
									</div>
								</div>

							</div>
						</div>
					</div>

					<div className="w-full h-px bg-gray-500"></div>

					<div className="flex items-center justify-end w-full h-1/10">
						<button onClick={handleSubmit(onSubmit)} className="bg-orange-400 text-white font-bold w-50 h-14">Save Profile</button>
					</div>

				</div>

			</div>

		</div>
	)
}