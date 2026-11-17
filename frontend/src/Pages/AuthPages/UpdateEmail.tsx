import { useForm } from "react-hook-form";
import { getAuthProfile, updateUserEmail } from "../../network/lib/auth";
import { useEffect } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useUserStore from "./userStore";

const schema = z.object({
  email: z.string().trim().email("Invalid email").min(6, "Minimum 6 characters").max(30, "Max 30 char"),
});

export default function UpdateEmail() {
  const setUserValue = useUserStore((state) => state.setUserValue)
  const user = useUserStore((state) => state.user)
  const { register, formState: { errors }, handleSubmit, setError } = useForm({ resolver: zodResolver(schema), })

  useEffect(() => {
    getAuthProfile()
      .then((response) => {
        setUserValue('email', response.data.email)
      })
      .catch(() => {
      })
  }, []);

  const onSubmit = (data: any) => {
    updateUserEmail({ email: data.email })
      .then((response) => {
        setUserValue('email', response.data.email)
      })
      .catch((error) => {
        setError("email", { message: error.response.data.message });
      })
  }
  console.clear()


  return (

    <div className="border-b border-gray-200 py-5">

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">

        <div>
          <h2 className="text-sm font-semibold text-[#27324a]">
            Update Email
          </h2>

          <p className="mt-1 text-xs leading-5 text-[#68748b]">
            Update your email address to make sure it is safe
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full max-w-90 space-y-3"
        >

          <div>
            <label className="mb-2 block text-xs font-semibold">
              Update Email
            </label>

            <input
              defaultValue={user.email}
              {...register("email")}
              placeholder="Enter your new email"
              className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400 placeholder:text-gray-400"
            />

            {errors.email && (
              <p className="mt-1 text-xs text-red-400">
                {errors.email.message}
              </p>
            )}
          </div>

          <input
            type="submit"
            value="Update Email"
            className="h-9 bg-orange-400 px-4 text-xs font-semibold text-white hover:bg-orange-500 transition cursor-pointer"
          />

        </form>

      </div>

    </div>
  )
}
