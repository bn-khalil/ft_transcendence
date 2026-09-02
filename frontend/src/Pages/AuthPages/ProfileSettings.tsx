import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
// import { Link } from "react-router";
import useDataStore from "./store";
import { getAuthProfile, updateUserRole } from "../../network/lib/auth";
import { getUserProfile, updateUser, uploadUserPhoto } from "../../network/lib/user";
import { Link } from "react-router-dom";

export default function ProfileSettings() {
	// const username = useDataStore((state) => state.username)
	// const email = useDataStore((state) => state.email)
	const id = useDataStore((state) => state.id)
	const role = useDataStore((state) => state.role)
	const [userRole, setUserRole] = useState(role)
	// const gauth = useDataStore((state) => state.gauth)
	const firstname = useDataStore((state) => state.firstname)
	const lastname = useDataStore((state) => state.lastname)
	const gender = useDataStore((state) => state.gender)
	const date = useDataStore((state) => state.date)
	const number = useDataStore((state) => state.number)
	const image = useDataStore((state) => state.image)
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
	const { register, formState: { errors }, handleSubmit } = useForm()

	useEffect(() => {
		getUserProfile()
			.then((response) => {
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

		getAuthProfile()
			.then((response) => {
				updateId(response.data.id)
				updateUsername(response.data.username)
				updateEmail(response.data.email)
				updateRole(response.data.role)
				setUserRole(response.data.role)
				updateGauth(response.data.gauth)
			})
			.catch((error) => {
				console.error(error);
			})
			.finally(() => {
				console.log("Request completed");
			});
	}, []);

	const onSubmit = (data: any) => {
		const formData = new FormData();
		formData.append('file', data.file[0]);
		uploadUserPhoto(formData)
			.then((response) => {
			})
			.catch((error) => {
				console.error(error);
			})
			.finally(() => {
				console.log("Request completed");
			});

		updateUser({
			firstname: data.firstname,
			lastname: data.lastname,
			number: data.number,
			date: data.date,
			gender: data.gender,
		})

		updateUserRole({ role: userRole })
			.then((response) => {
				localStorage.setItem("token", response.data.token);
			})
			.catch((error) => {
				console.error(error);
			})
			.finally(() => {
				console.log("Request completed");
			});

		getUserProfile()
			.then((response) => {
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

		getAuthProfile()
			.then((response) => {
				updateUsername(response.data.username)
				updateEmail(response.data.email)
				updateRole(response.data.role)
				setUserRole(response.data.role)
				updateGauth(response.data.gauth)
			})
			.catch((error) => {
				console.error(error);
			})
			.finally(() => {
				console.log("Request completed");
			});
	}

	return (
		// <div className="h-screen w-screen flex text-black">

		// 	<div className="lg:w-1/6 bg-stone-900 h-full">

		// 	</div>

		// 	<div className="w-full h-full flex flex-col items-start justify-start">

		// 		<div className="flex items-center justify-between w-full px-8 h-1/10 bg-gray-50 ">

		// 			<h1 className=" text-4xl font-bold">Settings</h1>

		// 			<button className="text-orange-400 font-bold border border-gray-500 w-70 h-14">Back To Home Page</button>

		// 		</div>

		// 		<div className="w-full h-px bg-gray-500"></div>

		// 		<div className="flex flex-col h-full p-8 bg-gray-50 w-full gap-2">

		// 			<div className="flex items-center gap-8 font-bold">
		// 				<p className="text-orange-400">My Profile</p>
		// 				<Link className="text-gray-500" to="/LoginSettings">Login Details</Link>
		// 			</div>

		// 			<div className="w-full h-px bg-gray-500"></div>

		// 			<div className="flex flex-col justify-center gap-2 h-1/10">
		// 				<p className="font-bold">Basic Information</p>
		// 				<p className="text-gray-500">This is your personal information that you can update anytime.</p>
		// 			</div>

		// 			<div className="w-full h-px bg-gray-500"></div>

		// 			<div className="flex lg:flex-row flex-col lg:items-center justify-between w-full h-1/4">
		// 				<div className="w-100  h-40">
		// 					<p className="font-bold pb-4">Profile Photo</p>
		// 					<p className="text-gray-500">This image will be shown publicly</p>
		// 					<p className="text-gray-500">as your profile picture,</p>
		// 					<p className="text-gray-500">it will help recruiters recognize you!</p>
		// 				</div>


		// 				<div className="flex items-center gap-10 w-1/2">

		// 					<div className="avatar">
		// 						<div className="ring-orange-400 ring-offset-base-100 w-30 rounded-full ring-2 ring-offset-2">
		// 							<img src={image.includes("http") ? image : `http://127.0.0.1:3000/public/${image}`} />
		// 						</div>
		// 					</div>

		// 					<div className="w-100 h-40 border-2 border-orange-400 rounded-2xl flex flex-col items-center justify-center">

		// 						<div className="w-100">
		// 							<label htmlFor="file-upload" className="flex flex-col items-center justify-center">
		// 								<p><span className=" text-orange-400"> Click to replace</span> or drag and drop</p>
		// 								<p>SVG, PNG, JPG or GIF (max. 400 x 400px)</p>
		// 							</label>
		// 							<input {...register("file", { required: true })} aria-invalid={errors.file ? "true" : "false"} type="file" id="file-upload" className="hidden" />
		// 						</div>
		// 						{errors.file?.type === "required" && (<p role="alert" className="text-red-400">file is required</p>)}
		// 					</div>
		// 				</div>
		// 			</div>

		// 			<div className="w-full h-px bg-gray-500"></div>

		// 			<div className="flex items-center justify-center w-full h-1/2">

		// 				<div className="flex lg:flex-row flex-col items-start justify-between w-full">
		// 					<p className="font-bold">Personal Details</p>

		// 					<div className="w-1/2 flex flex-col gap-8 h-1/3">

		// 						<div className="flex flex-col items-start gap-2">
		// 							<label htmlFor="">firstname</label>
		// 							<input defaultValue={firstname} {...register("firstname", { required: true })} aria-invalid={errors.firstname ? "true" : "false"} type="text" className="w-144 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder={firstname ? firstname : "Enter Your First Name"} />
		// 							{errors.firstname?.type === "required" && (<p role="alert" className="text-red-400">firstname is required</p>)}
		// 						</div>

		// 						<div className="flex flex-col items-start gap-2">
		// 							<label htmlFor="">lastname</label>
		// 							<input defaultValue={lastname}  {...register("lastname", { required: true })} aria-invalid={errors.lastname ? "true" : "false"} type="text" className="w-144 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder={lastname ? lastname : "Enter Your Last Name"} />
		// 							{errors.lastname?.type === "required" && (<p role="alert" className="text-red-400">lastname is required</p>)}
		// 						</div>

		// 						<div className="flex flex-col items-start gap-2">
		// 							<label htmlFor="">Phone Number</label>
		// 							<input defaultValue={number} {...register("number", { required: true, minLength: 10, maxLength: 20 })} aria-invalid={errors.number ? "true" : "false"} type="text" className="w-144 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder={number ? number : "Enter Your Phone Number"} />
		// 							{errors.number?.type === "required" && (<p role="alert" className="text-red-400">number is required</p>)}
		// 						</div>

		// 						<div className="flex items-center gap-4">

		// 							<div className="flex flex-col items-start gap-2">
		// 								<label htmlFor="">Date of Birth</label>
		// 								<input defaultValue={date?.split("T")[0]} {...register("date", { required: true })} aria-invalid={errors.date ? "true" : "false"} type="date" className="w-70 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder={date ? date : "Enter Your Date of Birth"} />
		// 								{errors.date?.type === "required" && (<p role="alert" className="text-red-400">date is required</p>)}
		// 							</div>

		// 							<div className="flex flex-col items-start gap-2">
		// 								<label htmlFor="">Gender</label>
		// 								<select defaultValue={gender} {...register("gender", { required: true })} aria-invalid={errors.gender ? "true" : "false"} className="w-70 h-14 border border-gray-500 pl-4 placeholder:text-gray-400">
		// 									<option value="male">male</option>
		// 									<option value="female">female</option>
		// 								</select>
		// 								{errors.date?.type === "required" && (<p role="alert" className="text-white">date is required</p>)}
		// 								{errors.gender?.type === "required" && (<p role="alert" className="text-red-400">gender is required</p>)}
		// 							</div>
		// 						</div>

		// 					</div>

		// 				</div>

		// 			</div>

		// 			<div className="w-full h-px bg-gray-500"></div>

		// 			<div className="flex items-center justify-center h-1/6">
		// 				<div className="flex lg:flex-row flex-col items-start justify-between w-full">
		// 					<div className="">
		// 						<p className="font-bold">Account Type</p>
		// 						<p className="text-gray-500">You can update your account type</p>
		// 					</div>


		// 					<div className="flex flex-col gap-8 w-1/2">

		// 						<div className="flex items-start gap-4">
		// 							<input type="radio" name="radio-8" className="radio radio-warning" value="Job Seeker" checked={role === 'Job Seeker'} onChange={(e) => updateRole(e.target.value)} />
		// 							<div>
		// 								<p>Job Seeker</p>
		// 								<p className="text-gray-500">Looking for a job</p>
		// 							</div>
		// 						</div>

		// 						<div className="flex items-start gap-4">
		// 							<input type="radio" name="radio-8" className="radio radio-warning" value="Company" checked={role === 'Company'} onChange={(e) => updateRole(e.target.value)} />
		// 							<div>
		// 								<p>Company</p>
		// 								<p className="text-gray-500">Hiring, sourcing candidates, or posting a jobs</p>
		// 							</div>
		// 						</div>

		// 					</div>
		// 				</div>
		// 			</div>

		// 			<div className="w-full h-px bg-gray-500"></div>

		// 			<div className="flex items-center justify-end w-full h-1/10">
		// 				<button onClick={handleSubmit(onSubmit)} className="bg-orange-400 text-white font-bold w-50 h-14">Save Profile</button>
		// 			</div>

		// 		</div>

		// 	</div>

		// </div>
		<div className="min-h-screen w-full flex text-black bg-gray-50">

			{/* Sidebar */}
			<div className="hidden lg:block lg:w-1/6 bg-stone-900 min-h-screen shrink-0">
			</div>

			{/* Main content */}
			<div className="w-full lg:w-5/6 min-h-screen">

				{/* Header */}
				{/* <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full px-4 sm:px-6 lg:px-8 py-5 bg-gray-50">

					<h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold">
						Settings
					</h1>

					<button
						className="text-orange-400 font-bold border border-gray-500 w-full sm:w-auto px-6 h-12 sm:h-14 rounded-md"
					>
						Back To Home Page
					</button>

				</div> */}

				<div className="w-full h-px bg-gray-500"></div>

				{/* Settings content */}
				<div className="w-full p-4 sm:p-6 lg:p-8 bg-gray-50">

					{/* Tabs */}
					<div className="flex items-center gap-6 sm:gap-8 font-bold mb-4">

						<p className="text-orange-400">
							My Profile
						</p>

						<Link
							className="text-gray-500"
							to="/LoginSettings"
						>
							Login Details
						</Link>

					</div>

					<div className="w-full h-px bg-gray-500"></div>


					{/* Basic Information */}
					<div className="py-6">

						<p className="font-bold text-lg">
							Basic Information
						</p>

						<p className="text-gray-500 mt-1">
							This is your personal information that you can update anytime.
						</p>

					</div>

					<div className="w-full h-px bg-gray-500"></div>


					{/* Profile Photo */}
					<div className="py-6">

						<div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">

							{/* Description */}
							<div className="w-full lg:w-1/3">

								<p className="font-bold pb-3">
									Profile Photo
								</p>

								<p className="text-gray-500">
									This image will be shown publicly
								</p>

								<p className="text-gray-500">
									as your profile picture,
								</p>

								<p className="text-gray-500">
									it will help recruiters recognize you!
								</p>

							</div>


							{/* Image + Upload */}
							<div className="w-full lg:w-2/3 flex flex-col sm:flex-row items-center gap-6 lg:gap-10">

								{/* Avatar */}
								<div className="avatar shrink-0">

									<div className="ring-orange-400 ring-offset-base-100 w-28 sm:w-30 rounded-full ring-2 ring-offset-2">

										<img
											src={
												image.includes("http")
													? image
													: `http://127.0.0.1:3000/public/${image}`
											}
											alt="Profile"
										/>

									</div>

								</div>


								{/* Upload box */}
								<div className="w-full md:max-w-120 min-h-40 border-2 border-orange-400 rounded-2xl flex flex-col items-center justify-center p-5">

									<label
										htmlFor="file-upload"
										className="w-full flex flex-col items-center justify-center text-center cursor-pointer"
									>

										<p>
											<span className="text-orange-400">
												Click to replace
											</span>{" "}
											or drag and drop
										</p>

										<p className="text-sm text-gray-500 mt-2">
											SVG, PNG, JPG or GIF (max. 400 x 400px)
										</p>

									</label>

									<input
										{...register("file", { required: "image is required" })}
										type="file"
										id="file-upload"
										className="hidden"
									/>

									{errors.file && (
										<p role="alert" className="text-red-400 mt-2">
											{/* {{ errors.file.message }} */}
											image is required
										</p>
									)}

								</div>

							</div>

						</div>

					</div>


					<div className="w-full h-px bg-gray-500"></div>


					{/* Personal Details */}
					<div className="py-6">

						<div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">

							{/* Section title */}
							<div className="w-full lg:w-1/3">

								<p className="font-bold text-lg">
									Personal Details
								</p>

							</div>


							{/* Form */}
							<div className="w-full lg:w-2/3 flex flex-col gap-6">

								{/* First name */}
								<div className="flex flex-col items-start gap-2 w-full">

									<label htmlFor="firstname">
										First Name
									</label>

									<input
										id="firstname"
										defaultValue={firstname}
										{...register("firstname", {
											required: "firstname is required",
											minLength: {
												value: 4,
												message: "firstname must be at least 4 characters",
											},

											maxLength: {
												value: 20,
												message: "firstname must not exceed 20 characters",
											}
										})}
										type="text"
										className="w-full md:max-w-160 h-14 border border-gray-500 rounded-md px-4 placeholder:text-gray-400"
										placeholder={
											firstname
												? firstname
												: "Enter Your First Name"
										}
									/>

									{errors.firstname && (
										<p role="alert" className="text-red-400 text-sm">
											{errors.firstname.message}
										</p>
									)}

								</div>


								{/* Last name */}
								<div className="flex flex-col items-start gap-2 w-full">

									<label htmlFor="lastname">
										Last Name
									</label>

									<input
										id="lastname"
										defaultValue={lastname}
										{...register("lastname", {
											required: "lastname is required",
											minLength: {
												value: 4,
												message: "lastname must be at least 4 characters",
											},

											maxLength: {
												value: 20,
												message: "lastname must not exceed 20 characters",
											}
										})}
										type="text"
										className="w-full md:max-w-160 h-14 border border-gray-500 rounded-md px-4 placeholder:text-gray-400"
										placeholder={
											lastname
												? lastname
												: "Enter Your Last Name"
										}
									/>

									{errors.lastname && (
										<p role="alert" className="text-red-400 text-sm">
											{errors.lastname.message}
										</p>
									)}

								</div>


								{/* Phone */}
								<div className="flex flex-col items-start gap-2 w-full">

									<label htmlFor="number">
										Phone Number
									</label>

									<input
										id="number"
										defaultValue={number}
										{...register("number", {
											required: "number is required",
											pattern: {
												value: /^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s\./0-9]*$/,
												message: "Phone number must contain only numbers",
											},
										})}
										type="text"
										className="w-full h-14 border md:max-w-160 border-gray-500 rounded-md px-4 placeholder:text-gray-400"
										placeholder={
											number
												? number
												: "Enter Your Phone Number"
										}
									/>

									{errors.number && (
										<p role="alert" className="text-red-400 text-sm">
											{errors.number.message}
										</p>
									)}

								</div>


								{/* Date + Gender */}
								<div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:max-w-160">

									{/* Date */}
									<div className="flex flex-col items-start gap-2">

										<label htmlFor="date">
											Date of Birth
										</label>

										<input
											id="date"
											defaultValue={date?.split("T")[0]}
											{...register("date", {
												required: "date is required",
											})}
											type="date"
											className="w-full h-14 border border-gray-500 rounded-md px-4"
										/>
										{errors.date && (
											<p role="alert" className="text-red-400 text-sm">
												{errors.date.message}
											</p>
										)}

									</div>


									{/* Gender */}
									<div className="flex flex-col items-start gap-2">

										<label htmlFor="gender">
											Gender
										</label>

										<select
											id="gender"
											defaultValue={gender}
											{...register("gender", {
												required: "gender is required",
											})}
											className="w-full h-14 border border-gray-500 rounded-md px-4"
										>

											<option value="male">
												Male
											</option>

											<option value="female">
												Female
											</option>

										</select>

										{errors.gender && (
											<p role="alert" className="text-red-400 text-sm">
												{errors.gender.message}
											</p>
										)}

									</div>

								</div>

							</div>

						</div>

					</div>


					<div className="w-full h-px bg-gray-500"></div>


					{/* Account Type */}
					<div className="py-6">

						<div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">

							{/* Description */}
							<div className="w-full lg:w-1/3">

								<p className="font-bold text-lg">
									Account Type
								</p>

								<p className="text-gray-500">
									You can update your account type
								</p>

							</div>


							{/* Radio buttons */}
							<div className="w-full lg:w-2/3 flex flex-col gap-6">

								{/* Job Seeker */}
								<div className="flex items-start gap-4">

									<input
										type="radio"
										name="radio-8"
										className="radio radio-warning mt-1"
										value="USER"
										checked={userRole === "USER"}
										onChange={(e) =>
											// updateRole(e.target.value)
											setUserRole(e.target.value)
										}
									/>

									<div>

										<p className="font-medium">
											Job Seeker
										</p>

										<p className="text-gray-500">
											Looking for a job
										</p>

									</div>

								</div>


								{/* Company */}
								<div className="flex items-start gap-4">

									<input
										type="radio"
										name="radio-8"
										className="radio radio-warning mt-1"
										value="COMPANY"
										checked={userRole === "COMPANY"}
										onChange={(e) =>
											// updateRole(e.target.value)
											setUserRole(e.target.value)
										}
									/>

									<div>

										<p className="font-medium">
											Company
										</p>

										<p className="text-gray-500">
											Hiring, sourcing candidates, or posting jobs
										</p>

									</div>

								</div>

							</div>

						</div>

					</div>


					<div className="w-full h-px bg-gray-500"></div>


					{/* Save */}
					<div className="flex items-center justify-end w-full py-6">

						<button
							onClick={handleSubmit(onSubmit)}
							className="bg-orange-400 text-white font-bold w-full sm:w-50 h-14 rounded-md"
						>
							Save Profile
						</button>

					</div>

				</div>

			</div>

		</div>
	)
}