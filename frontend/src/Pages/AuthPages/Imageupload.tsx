import UploadProgressRing from "../../Components/Common/UploadProgressRing";
import { showUploadComplete } from "../../Components/Common/uploadProgress";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { getUserProfile, uploadUserPhoto } from "../../network/lib/user";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { BACK_URL } from "./global";
import useUserStore from "./userStore";

const schema = z.object({
	file: z
		.instanceof(FileList)
		.refine(
			(files) => {
				if (files.length === 0) return true;

				return ["image/jpeg", "image/png"].includes(files[0].type);
			},
			"Only JPG and PNG are allowed"
		)
		.refine(
			(files) => {
				if (files.length === 0) return true;

				return files[0].size <= 5 * 1024 * 1024;
			},
			"Maximum size is 5MB"
		),
});

export default function Imageupload() {
	const user = useUserStore((state) => state.user)
	const setUserValue = useUserStore((state) => state.setUserValue)
	const [uploadProgress, setUploadProgress] = useState<number>();
	const { register, formState: { errors, isSubmitting }, handleSubmit, setError } = useForm({ resolver: zodResolver(schema), })


	useEffect(() => {
		getUserProfile()
			.then((response) => {
				setUserValue('image', response.data.image)
			})
			.catch(() => {
			})
	}, []);

	const onUpload = (data: any) => {
		if (!data.file[0]) return;
		setUploadProgress(undefined);
		const formData = new FormData();
		formData.append('file', data.file[0]);
		return uploadUserPhoto(formData, ({ progress }) => setUploadProgress(progress))
			.then(async () => {
				await showUploadComplete(setUploadProgress);
				getUserProfile()
					.then((response) => {
						setUserValue('image', response.data.image)
					})
					.catch(() => {
					})
			})
			.catch((error) => {
				setError("file", { message: error.response?.data?.message ?? "Could not upload the profile photo." });
			})
	}
	return (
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

					<div className="relative size-20 shrink-0 overflow-hidden rounded-full">
						<img
							src={!user.image ? '../public/profile.jpeg' : `${BACK_URL}/public/${user.image}`}
							alt="Profile"
							className="size-full object-cover"
						/>
						{isSubmitting && (
							<UploadProgressRing label="Uploading profile photo" progress={uploadProgress} />
						)}
					</div>

					<label
						htmlFor="file-upload"
						className="flex h-24 w-full max-w-63.75 cursor-pointer flex-col items-center justify-center border border-dashed border-orange-400 text-center text-xs"
					>

						<p className="mt-1">
							<span className="text-orange-400">
								Click to replace
							</span>{" "}
						</p>

						<p className="mt-2 text-[11px] text-gray-400">
							JPG or PNG (max. 5MB)
						</p>

						<input
							id="file-upload"
							{...register("file")}
							type="file"
							disabled={isSubmitting}
							className="hidden"
							onChange={(e) => {
								register("file").onChange(e);
								handleSubmit(onUpload)();
							}}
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
	)

}