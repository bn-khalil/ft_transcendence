import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import useDataStore from "./store";
import { getAuthProfile, updateUserRole } from "../../network/lib/auth";
import { getUserProfile, updateUser, uploadUserPhoto } from "../../network/lib/user";
import { Link } from "react-router-dom";
import useUserStore from "./store";

export default function ProfileSettings() {
	// const role = useDataStore((state) => state.role)
	const user = useUserStore((state) => state.user)
	const [userRole, setUserRole] = useState(user.role)
	// const firstname = useDataStore((state) => state.firstname)
	// const lastname = useDataStore((state) => state.lastname)
	// const gender = useDataStore((state) => state.gender)
	// const date = useDataStore((state) => state.date)
	// const number = useDataStore((state) => state.number)
	// const image = useDataStore((state) => state.image)
	// const updateRole = useDataStore((state) => state.updateRole)
	// const updateFirstname = useDataStore((state) => state.updateFirstname)
	// const updateLastname = useDataStore((state) => state.updateLastname)
	// const updateGender = useDataStore((state) => state.updateGender)
	// const updateDate = useDataStore((state) => state.updateDate)
	// const updateNumber = useDataStore((state) => state.updateNumber)
	// const updateImage = useDataStore((state) => state.updateImage)
	// const updateIsComplete = useDataStore((state) => state.updateIsComplete)
	// const user = useUserStore((state) => state.user)
	const setUserValue = useUserStore((state) => state.setUserValue)
	const { register, formState: { errors }, handleSubmit, setError } = useForm()

	useEffect(() => {
		getUserProfile()
			.then((response) => {
				// updateFirstname(response.data.firstname)
				// updateLastname(response.data.lastname)
				// updateGender(response.data.gender)
				// updateDate(response.data.date)
				// updateNumber(response.data.number)
				// updateImage(response.data.image)
				// updateIsComplete(response.data.isComplete)
				setUserValue('firstname', response.data.firstname)
				setUserValue('lastname', response.data.lastname)
				setUserValue('gender', response.data.gender)
				setUserValue('date', response.data.date)
				setUserValue('number', response.data.number)
				setUserValue('image', response.data.image)
				setUserValue('isComplete', response.data.isComplete)
			})
			.catch((error) => {
			})

		getAuthProfile()
			.then((response) => {
				// updateRole(response.data.role)
				setUserValue('role', response.data.role)
				setUserRole(response.data.role)
			})
			.catch((error) => {
			})
	}, []);

	const onSubmit = (data: any) => {
		const formData = new FormData();
		formData.append('file', data.file[0]);
		data.file[0] && uploadUserPhoto(formData)
			.then((response) => {
			})
			.catch((error) => {
				setError("file", { message: error.response.data.message });
			})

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
				setError("role", { message: error.response.data.message });
			})

		getUserProfile()
			.then((response) => {
				// updateFirstname(response.data.firstname)
				// updateLastname(response.data.lastname)
				// updateGender(response.data.gender)
				// updateDate(response.data.date)
				// updateNumber(response.data.number)
				// updateImage(response.data.image)
				// updateIsComplete(response.data.isComplete)
				setUserValue('firstname', response.data.firstname)
				setUserValue('lastname', response.data.lastname)
				setUserValue('gender', response.data.gender)
				setUserValue('date', response.data.date)
				setUserValue('number', response.data.number)
				setUserValue('image', response.data.image)
				setUserValue('isComplete', response.data.isComplete)
			})
			.catch((error) => {
			})

		getAuthProfile()
			.then((response) => {
				// updateRole(response.data.role)
				setUserValue('role', response.data.role)
				setUserRole(response.data.role)
			})
			.catch((error) => {
			})
	}

	return (
		<div className="min-h-screen bg-white text-[#4f5b75]">

			<div className="px-4 sm:px-6 lg:px-8">

				{/* Tabs */}
				<nav className="flex gap-8 border-b border-gray-200 pt-6">
					<span className="relative pb-3 text-sm font-semibold text-[#27324a]">
						My Profile
						<span className="absolute bottom-0 left-0 h-0.5 w-full bg-orange-400" />
					</span>

					<Link
						to="/LoginSettings"
						className="pb-3 text-sm text-gray-400"
					>
						Login Details
					</Link>
				</nav>

				{/* Basic Information */}
				<section className="border-b border-gray-200 py-5">
					<h2 className="text-sm font-semibold text-[#27324a]">
						Basic Information
					</h2>

					<p className="mt-1 text-xs text-[#68748b]">
						This is your personal information that you can update anytime.
					</p>
				</section>

				{/* Profile Photo */}
				<section className="border-b border-gray-200 py-5">
					<div className="grid gap-6 lg:grid-cols-[220px_1fr] lg:items-center">

						<div>
							<h2 className="text-sm font-semibold text-[#27324a]">
								Profile Photo
							</h2>

							<p className="mt-1 text-xs leading-5 text-[#68748b]">
								This image will be shown publicly as your profile picture, it will help recruiters recognize you!
							</p>
						</div>

						<div className="flex flex-col items-center gap-5 sm:flex-row">

							<div className="shrink-0">
								<img
									src={
										user.image.includes("http")
											? user.image
											: `http://127.0.0.1:3000/public/${user.image}`
									}
									alt="Profile"
									className="h-20 w-20 rounded-full object-cover"
								/>
							</div>

							<label
								htmlFor="file-upload"
								className="flex h-24 w-full max-w-[255px] cursor-pointer flex-col items-center justify-center border border-dashed border-orange-400 text-center text-xs"
							>
								<span className="text-lg text-orange-400">▧</span>

								<p className="mt-1">
									<span className="text-orange-400">
										Click to replace
									</span>{" "}
									or drag and drop
								</p>

								<p className="mt-2 text-[11px] text-gray-400">
									SVG, PNG, JPG or GIF (max. 400 x 400px)
								</p>

								<input
									id="file-upload"
									{...register("file", {
									})}
									type="file"
									className="hidden"
								/>
							</label>

						</div>
					</div>

					{errors.file && (
						<p className="mt-2 text-xs text-red-400">
							{errors.file.message}
						</p>
					)}
				</section>

				{/* Personal Details */}
				<section className="border-b border-gray-200 py-5">
					<div className="grid gap-6 lg:grid-cols-[220px_1fr]">

						<h2 className="text-sm font-semibold text-[#27324a]">
							Personal Details
						</h2>

						<div className="grid gap-5 sm:grid-cols-2 max-w-[360px]">

							{/* Full Name */}
							<div className="sm:col-span-2">
								<label className="mb-2 block text-xs font-semibold">
									First Name <span className="text-orange-400">*</span>
								</label>

								<input
									{...register("firstname", {
										required: "firstname is required",
										minLength: {
											value: 4,
											message: "firstname must be at least 4 characters",
										},
										maxLength: {
											value: 20,
											message: "firstname must not exceed 20 characters",
										},
									})}
									defaultValue={user.firstname}
									type="text"
									placeholder="Enter your full name"
									className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400"
								/>

								{errors.firstname && (
									<p className="mt-1 text-xs text-red-400">
										{errors.firstname.message}
									</p>
								)}
							</div>

							<div className="sm:col-span-2">
								<label className="mb-2 block text-xs font-semibold">
									Last Name <span className="text-orange-400">*</span>
								</label>

								<input
									{...register("lastname", {
										required: "lastname is required",
										minLength: {
											value: 4,
											message: "lastname must be at least 4 characters",
										},
										maxLength: {
											value: 20,
											message: "lastname must not exceed 20 characters",
										},
									})}
									defaultValue={user.lastname}
									type="text"
									placeholder="Enter your full name"
									className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400"
								/>

								{errors.firstname && (
									<p className="mt-1 text-xs text-red-400">
										{errors.firstname.message}
									</p>
								)}
							</div>

							<div className="sm:col-span-2">
								<label className="mb-2 block text-xs font-semibold">
									Phone Number <span className="text-orange-400">*</span>
								</label>

								<input
									{...register("number", {
										required: "number is required",
										pattern: {
											value: /^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s./0-9]*$/,
											message: "Phone number must contain only numbers",
										},
									})}
									defaultValue={user.number}
									type="text"
									placeholder="Enter phone number"
									className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400"
								/>

								{errors.number && (
									<p className="mt-1 text-xs text-red-400">
										{errors.number.message}
									</p>
								)}
							</div>

							{/* Date */}
							<div>
								<label className="mb-2 block text-xs font-semibold">
									Date of Birth <span className="text-orange-400">*</span>
								</label>

								<input
									{...register("date", {
										required: "date is required",
									})}
									defaultValue={user.date?.split("T")[0]}
									type="date"
									className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400"
								/>

								{errors.date && (
									<p className="mt-1 text-xs text-red-400">
										{errors.date.message}
									</p>
								)}
							</div>

							{/* Gender */}
							<div>
								<label className="mb-2 block text-xs font-semibold">
									Gender <span className="text-orange-400">*</span>
								</label>

								<select
									{...register("gender", {
										required: "gender is required",
									})}
									defaultValue={user.gender}
									className="h-9 w-full border border-[#d8deea] bg-white px-3 text-xs outline-none focus:border-orange-400"
								>
									<option value="male">Male</option>
									<option value="female">Female</option>
								</select>

								{errors.gender && (
									<p className="mt-1 text-xs text-red-400">
										{errors.gender.message}
									</p>
								)}
							</div>

						</div>
					</div>
				</section>

				{/* Account Type */}
				<section className="border-b border-gray-200 py-5">
					<div className="grid gap-6 lg:grid-cols-[220px_1fr]">

						<div>
							<h2 className="text-sm font-semibold text-[#27324a]">
								Account Type
							</h2>

							<p className="mt-1 text-xs text-[#68748b]">
								You can update your account type
							</p>
						</div>

						<div className="space-y-5">

							<label className="flex cursor-pointer items-start gap-3">
								<input
									type="radio"
									value="USER"
									checked={userRole === "USER"}
									onChange={(e) => setUserRole(e.target.value)}
									className="mt-0.5 h-4 w-4 accent-orange-400"
								/>

								<div>
									<p className="text-xs font-semibold text-[#27324a]">
										Job Seeker
									</p>
									<p className="mt-0.5 text-xs text-gray-500">
										Looking for a job
									</p>
								</div>
							</label>

							<label className="flex cursor-pointer items-start gap-3">
								<input
									type="radio"
									value="COMPANY"
									checked={userRole === "COMPANY"}
									onChange={(e) => setUserRole(e.target.value)}
									className="mt-0.5 h-4 w-4 accent-orange-400"
								/>

								<div>
									<p className="text-xs font-semibold text-[#27324a]">
										Employer
									</p>
									<p className="mt-0.5 text-xs text-gray-500">
										Hiring, sourcing candidates, or posting jobs
									</p>
								</div>
							</label>

						</div>
					</div>
				</section>

				{/* Save */}
				<div className="flex justify-end py-4">
					<button
						onClick={handleSubmit(onSubmit)}
						className="h-9 w-full bg-orange-400 px-6 text-xs font-semibold text-white sm:w-auto"
					>
						Save Profile
					</button>
				</div>

			</div>
		</div>
	)
}