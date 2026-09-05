import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useDataStore from "./store";
import { getAuthProfile, updateUserRole } from "../../network/lib/auth";
import { getUserProfile, updateUser, uploadUserPhoto } from "../../network/lib/user";
import { Link } from "react-router-dom";

export default function ProfileSettings() {
	const role = useDataStore((state) => state.role)
	const id = useDataStore((state) => state.id)
	const [userRole, setUserRole] = useState(role)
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
		<div className="min-h-screen w-full flex bg-gray-50 bg-white">

			<div className="w-full min-h-screen bg-white">

				<div className="w-full p-4 sm:p-6 lg:p-8 bg-gray-50 bg-white">

					<nav className=" space-x-10 mt-8 border-b pb-3 px-8 border-gray-200">
						<span className="text-orange-400" >My Profile</span>
						<Link to="/LoginSettings"> Login Details </Link>
					</nav>

					<div className="py-6 border-b border-slate-200 font-medium w-full">
						<p className="text-xl text-slate-900 font-bold tracking-tight px-8"> Basic Information </p>
						<p className="tracking-widest mt-2 px-8"> This is your personal information that you can update anytime. </p>
					</div>


					<div className="py-6 border-b border-slate-200 font-medium w-full">

						<div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">

							<div className="w-full lg:w-1/3">
								<p className="text-xl text-slate-900 font-bold tracking-tight px-8"> Profile Photo </p>
								<p className="tracking-widest mt-2 px-8"> This image will be shown publicly </p>
								<p className="tracking-widest mt-2 px-8"> as your profile picture, </p>
								<p className="tracking-widest mt-2 px-8"> it will help recruiters recognize you! </p>
							</div>


							<div className="w-full lg:w-2/3 flex flex-col sm:flex-row items-center gap-6 lg:gap-10">
								<div className="avatar shrink-0">
									<div className="ring-orange-400 ring-offset-base-100 w-28 sm:w-30 rounded-full ring-2 ring-offset-2">
										<img className="ring-orange-400 ring-offset-base-100 w-28 sm:w-30 rounded-full ring-2 ring-offset-2"
											src={image.includes("http") ? image : `http://127.0.0.1:3000/public/${image}`} />
									</div>
								</div>
								<div className="w-full md:max-w-120 min-h-40 border-2 border-orange-400 rounded-2xl flex flex-col items-center justify-center p-5">
									<label htmlFor="file-upload" className="w-full flex flex-col items-center justify-center text-center cursor-pointer">
										<p><span className="text-orange-400">Click to replace</span>{" "}or drag and drop</p>
										<p className="text-sm text-gray-500 mt-2"> SVG, PNG, JPG or GIF (max. 400 x 400px) </p>
									</label>
									<input
										{...register("file", { required: "image is required" })}
										type="file"
										className="hidden"
									/>
									{errors.file && (<p role="alert" className="text-red-400 mt-2">image is required</p>)}
								</div>
							</div>

						</div>

					</div>

					<div className="py-6 border-b border-slate-200 font-medium w-full">

						<div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">

							<div className="w-full lg:w-1/3">
								<p className="text-xl text-slate-900 font-bold tracking-tight px-8"> Personal Details</p>
							</div>

							<div className="w-full lg:w-2/3 flex flex-col gap-6">

								<div className="flex flex-col items-start gap-2 w-full">
									<label className="text-lg font-bold tracking-tight"> First Name </label>
									<input
										id="firstname"
										defaultValue={firstname}
										{...register("firstname", {
											required: "firstname is required",
											minLength: { value: 4, message: "firstname must be at least 4 characters", },
											maxLength: { value: 20, message: "firstname must not exceed 20 characters", }
										})}
										type="text"
										className="w-full md:max-w-160 h-14 border border-gray-500 px-4 placeholder:text-gray-400 text-lg tracking-tight"
										placeholder={firstname ? firstname : "Enter Your First Name"}
									/>
									{errors.firstname && (<p role="alert" className="text-red-400 text-sm"> {errors.firstname.message} </p>)}
								</div>


								<div className="flex flex-col items-start gap-2 w-full">
									<label className="text-lg font-bold tracking-tight">Last Name</label>
									<input
										id="lastname"
										defaultValue={lastname}
										{...register("lastname", {
											required: "lastname is required",
											minLength: { value: 4, message: "lastname must be at least 4 characters", },
											maxLength: { value: 20, message: "lastname must not exceed 20 characters", }
										})}
										type="text"
										className="w-full md:max-w-160 h-14 border border-gray-500 px-4 placeholder:text-gray-400 text-lg tracking-tight"
										placeholder={lastname ? lastname : "Enter Your Last Name"}
									/>
									{errors.lastname && (<p role="alert" className="text-red-400 text-sm">{errors.lastname.message}</p>)}
								</div>


								<div className="flex flex-col items-start gap-2 w-full">
									<label className="text-lg font-bold tracking-tight">Phone Number</label>
									<input
										id="number"
										defaultValue={number}
										{...register("number", {
											required: "number is required",
											pattern: { value: /^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s\./0-9]*$/, message: "Phone number must contain only numbers", },
										})}
										type="text"
										className="w-full h-14 border md:max-w-160 border-gray-500 px-4 placeholder:text-gray-400 text-lg tracking-tight"
										placeholder={number ? number : "Enter Your Phone Number"}
									/>
									{errors.number && (<p role="alert" className="text-red-400 text-sm">{errors.number.message}</p>)}
								</div>


								<div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:max-w-160">
									<div className="flex flex-col items-start gap-2">

										<label className="text-lg font-bold tracking-tight">Date of Birth</label>
										<input
											id="date"
											defaultValue={date?.split("T")[0]}
											{...register("date", { required: "date is required", })}
											type="date"
											className="w-full h-14 border border-gray-500 px-4 text-lg tracking-tight"
										/>
										{errors.date && (<p role="alert" className="text-red-400 text-sm">{errors.date.message}</p>)}

									</div>

									<div className="flex flex-col items-start gap-2">
										<label className="text-lg font-bold tracking-tight">Gender</label>
										<select
											id="gender"
											defaultValue={gender}
											{...register("gender", { required: "gender is required", })}
											className="w-full h-14 border border-gray-500 px-4 text-lg tracking-tight"
										>
											<option value="male">Male</option>
											<option value="female">Female</option>
										</select>
										{errors.gender && (<p role="alert" className="text-red-400 text-sm">{errors.gender.message}</p>)}
									</div>

								</div>

							</div>

						</div>

					</div>

					<div className="py-6 border-b border-slate-200 font-medium w-full">

						<div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8">

							<div className="w-full lg:w-1/3">
								<p className="text-xl text-slate-900 font-bold tracking-tight px-8"> Account Type </p>
								<p className="tracking-widest mt-2 px-8"> You can update your account type </p>
							</div>


							<div className="w-full lg:w-2/3 flex flex-col gap-6">
								<div className="flex items-center gap-4">
									<input
										className="mb-7 appearance-none w-5 h-5 rounded-full border-2 border-gray-400 checked:border-orange-400 checked:bg-orange-400 checked:shadow-[inset_0_0_0_2px_white] cursor-pointer"
										type="radio"
										value="USER"
										checked={userRole === "USER"}
										onChange={(e) => setUserRole(e.target.value)}
									/>
									<div>
										<p className="text-lg font-bold tracking-tight">Job Seeker</p>
										<p className="text-lg tracking-tight">Looking for a job</p>
									</div>
								</div>


								<div className="flex items-center gap-4">
									<input
										className="mb-7 appearance-none w-5 h-5 rounded-full border-2 border-gray-400 checked:border-orange-400 checked:bg-orange-400 checked:shadow-[inset_0_0_0_2px_white] cursor-pointer"
										type="radio"
										value="COMPANY"
										checked={userRole === "COMPANY"}
										onChange={(e) => setUserRole(e.target.value)}
									/>
									<div>
										<p className="text-lg font-bold tracking-tight">Company</p>
										<p className="text-lg tracking-tight">Hiring, sourcing candidates, or posting jobs</p>
									</div>
								</div>

							</div>

						</div>

					</div>

					<div className="flex items-center justify-end w-full py-6">

						<button onClick={handleSubmit(onSubmit)} className="bg-orange-400 text-white w-full sm:w-50 h-14 text-lg font-bold tracking-tight">
							Save Profile
						</button>

					</div>

				</div>

			</div>

		</div>
	)
}