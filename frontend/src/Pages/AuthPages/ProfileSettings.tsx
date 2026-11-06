import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { getUserProfile, updateUser, uploadUserPhoto } from "../../network/lib/user";
import { Link } from "react-router-dom";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { BACK_URL } from "./global";
import useUserStore from "./userStore";


const schema = z.object({
	firstname: z.string().min(4, "Minimum 4 characters").max(20, "Max 20 char").trim(),
	lastname: z.string().min(4, "Minimum 4 characters").max(20, "Max 20 char").trim(),
	headline: z.string().min(4, "Minimum 4 characters").max(20, "Max 20 char").trim(),
	location: z.string().min(4, "Minimum 4 characters").max(20, "Max 20 char").trim(),
	gender: z.enum(["male", "female"]),
	date: z.string().date().trim().refine((date) => {
		const age = new Date().getFullYear() - new Date(date).getFullYear();
		return age >= 18 && age <= 60;
	}, "Age must be between 18 and 60 years"),
	number: z.string().regex(/^\+[0-9]+$/, "Invalid phone number. Example: +212612345678").trim(),
	file: z
		.instanceof(FileList)
		.refine(
			(files) => {
				if (files.length === 0) return true;

				return ["image/jpeg", "image/png", "image/webp"].includes(
					files[0].type
				);
			},
			"Only JPG, PNG, and WebP are allowed"
		)
		.refine(
			(files) => {
				if (files.length === 0) return true;

				return files[0].size <= 5 * 1024 * 1024;
			},
			"Maximum size is 5MB"
		),
});

export default function ProfileSettings() {
	const user = useUserStore((state) => state.user)
	const setUserValue = useUserStore((state) => state.setUserValue)
	const { register, formState: { errors }, handleSubmit, setError } = useForm({ resolver: zodResolver(schema), })

	useEffect(() => {
		getUserProfile()
			.then((response) => {
				setUserValue('firstname', response.data.firstname)
				setUserValue('lastname', response.data.lastname)
				setUserValue('gender', response.data.gender)
				setUserValue('date', response.data.date)
				setUserValue('number', response.data.number)
				setUserValue('image', response.data.image)
				setUserValue('isComplete', response.data.isComplete)
				setUserValue('headline', response.data.headline)
				setUserValue('location', response.data.location)
			})
			.catch(() => {
			})
	}, []);

	const onSubmit = (data: any) => {
		const formData = new FormData();
		formData.append('file', data.file[0]);
		data.file[0] && uploadUserPhoto(formData)
			.then(() => {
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
			headline: data.headline,
			location: data.location,
		})
			.then((response) => {
				setUserValue('firstname', response.data.firstname)
				setUserValue('lastname', response.data.lastname)
				setUserValue('gender', response.data.gender)
				setUserValue('date', response.data.date)
				setUserValue('number', response.data.number)
				setUserValue('image', response.data.image)
				setUserValue('isComplete', response.data.isComplete)
				setUserValue('headline', response.data.headline)
				setUserValue('location', response.data.location)
			})
			.catch(() => {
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
											: `${BACK_URL}/public/${user.image}`
									}
									alt="Profile"
									className="h-20 w-20 rounded-full object-cover"
								/>
							</div>

							<label
								htmlFor="file-upload"
								className="flex h-24 w-full max-w-63.75 cursor-pointer flex-col items-center justify-center border border-dashed border-orange-400 text-center text-xs"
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
									{...register("file")}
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

						<div className="grid gap-5 sm:grid-cols-2 max-w-90">

							{/* Full Name */}
							<div className="sm:col-span-2">
								<label className="mb-2 block text-xs font-semibold">
									First Name <span className="text-orange-400">*</span>
								</label>

								<input
									{...register("firstname")}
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
									{...register("lastname")}
									defaultValue={user.lastname}
									type="text"
									placeholder="Enter your full name"
									className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400"
								/>

								{errors.lastname && (
									<p className="mt-1 text-xs text-red-400">
										{errors.lastname.message}
									</p>
								)}
							</div>


							<div className="sm:col-span-2">
								<label className="mb-2 block text-xs font-semibold">
									Headline <span className="text-orange-400">*</span>
								</label>

								<input
									{...register("headline")}
									defaultValue={user.headline}
									type="text"
									placeholder="Enter your headline"
									className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400"
								/>

								{errors.headline && (
									<p className="mt-1 text-xs text-red-400">
										{errors.headline.message}
									</p>
								)}
							</div>

							<div className="sm:col-span-2">
								<label className="mb-2 block text-xs font-semibold">
									Location <span className="text-orange-400">*</span>
								</label>

								<input
									{...register("location")}
									defaultValue={user.location}
									type="text"
									placeholder="Enter your location"
									className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400"
								/>

								{errors.location && (
									<p className="mt-1 text-xs text-red-400">
										{errors.location.message}
									</p>
								)}
							</div>

							<div className="sm:col-span-2">
								<label className="mb-2 block text-xs font-semibold">
									Phone Number <span className="text-orange-400">*</span>
								</label>

								<input
									{...register("number")}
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
									{...register("date")}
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
									{...register("gender")}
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

				{/* Save */}
				<div className="flex justify-end py-4">
					<button
						onClick={handleSubmit(onSubmit)}
						className="h-9 w-full bg-orange-400 px-6 text-xs font-semibold text-white sm:w-auto cursor-pointer"
					>
						Save Profile
					</button>
				</div>

			</div>
		</div>
	)
}