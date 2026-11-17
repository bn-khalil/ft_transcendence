import { useForm } from "react-hook-form";
import { updateUserPassword } from "../../network/lib/auth";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const schema = z.object({
  newPassword: z.string().min(8, "Minimum 8 characters").max(20, "Max 20 char").trim(),
  oldPassword: z.string().min(8, "Minimum 8 characters").max(20, "Max 20 char").trim(),
});

export default function UpdatePassword() {
  const { register, formState: { errors }, handleSubmit, setError } = useForm({ resolver: zodResolver(schema), })

  const onSubmit = (data: any) => {
    updateUserPassword({ oldPassword: data.oldPassword, newPassword: data.newPassword })
      .then(() => {
      })
      .catch((error) => {
        setError("newPassword", { message: error.response.data.message });
      })
  }

  console.clear()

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
          className="w-full max-w-90 space-y-3"
        >

          <div>
            <label className="mb-2 block text-xs font-semibold">
              Old Password
            </label>

            <input
              {...register("oldPassword")}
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

          <div>
            <label className="mb-2 block text-xs font-semibold">
              New Password
            </label>

            <input
              {...register("newPassword")}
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
            className="h-9 bg-orange-400 px-4 text-xs font-semibold text-white hover:bg-orange-500 transition cursor-pointer"
          />

        </form>

      </div>

    </div>
  )
}
