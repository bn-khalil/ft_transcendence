import { useForm } from "react-hook-form";
import { updateUserPassword } from "../../network/lib/auth";
import { useState } from "react";

export default function UpdatePassword() {
	const { register, formState: { errors }, handleSubmit, setError } = useForm()

	const onSubmit = (data: any) => {
		updateUserPassword({ oldPassword: data.oldPassword, newPassword: data.newPassword })
			.then((response) => {
			})
			.catch((error) => {
				setError("newPassword", {message: error.response.data.message});
			})
			.finally(() => {
			});
	}

	return (
		<div className="border-b border-gray-200 py-5">

			<div className="grid gap-6 lg:grid-cols-[220px_1fr]">

				<div>
					<h2 className="text-sm font-semibold text-[#27324a]">
						New Password
					</h2>

					<p className="mt-1 text-xs leading-5 text-[#68748b]">
						Manage your password to make sure it is safe
					</p>
				</div>

				<form
					onSubmit={handleSubmit(onSubmit)}
					className="w-full max-w-[360px] space-y-3"
				>

					{/* Old Password */}
					<div>
						<label className="mb-2 block text-xs font-semibold">
							Old Password
						</label>

						<input
							{...register("oldPassword", {
								required: "old password is required",
								minLength: {
									value: 8,
									message: "old password must be at least 8 characters",
								},
								maxLength: {
									value: 20,
									message: "old password must not exceed 20 characters",
								},
							})}
							type="password"
							placeholder="Enter your old password"
							className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400 placeholder:text-gray-400"
						/>

						<p className="mt-1 text-[11px] text-gray-400">
							Minimum 8 characters
						</p>

						{errors.oldPassword && (
							<p className="mt-1 text-xs text-red-400">
								{errors.oldPassword.message}
							</p>
						)}
					</div>

					{/* New Password */}
					<div>
						<label className="mb-2 block text-xs font-semibold">
							New Password
						</label>

						<input
							{...register("newPassword", {
								required: "new password is required",
								minLength: {
									value: 8,
									message: "new password must be at least 8 characters",
								},
								maxLength: {
									value: 20,
									message: "new password must not exceed 20 characters",
								},
							})}
							type="password"
							placeholder="Enter your new password"
							className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400 placeholder:text-gray-400"
						/>

						<p className="mt-1 text-[11px] text-gray-400">
							Minimum 8 characters
						</p>

						{errors.newPassword && (
							<p className="mt-1 text-xs text-red-400">
								{errors.newPassword.message}
							</p>
						)}
		
					</div>

					<input
						type="submit"
						value="Change Password"
						className="h-9 bg-orange-400 px-4 text-xs font-semibold text-white cursor-pointer hover:bg-orange-500 transition"
					/>

				</form>

			</div>

		</div>
	)
}
