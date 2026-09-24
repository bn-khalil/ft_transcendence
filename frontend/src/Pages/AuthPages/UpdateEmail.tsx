import { useForm } from "react-hook-form";
import useDataStore from "./store";
import { getAuthProfile, updateUserEmail } from "../../network/lib/auth";
import { useEffect } from "react";
import useUserStore from "./store";

export default function UpdateEmail() {
  // const email = useDataStore((state) => state.email)
  // const updateEmail = useDataStore((state) => state.updateEmail)
  const setUserValue = useUserStore((state) => state.setUserValue)
  const user = useUserStore((state) => state.user)
  const { register, formState: { errors }, handleSubmit } = useForm()

  useEffect(() => {
    getAuthProfile()
      .then((response) => {
        // updateEmail(response.data.email)
        setUserValue('email', response.data.email)
      })
      .catch((error) => {
      })
  }, []);

  const onSubmit = (data: any) => {
    updateUserEmail({ email: data.email })
      .then((response) => {
      })
      .catch((error) => {
      })

    getAuthProfile()
      .then((response) => {
        // updateEmail(response.data.email)
        setUserValue('email', response.data.email)
      })
      .catch((error) => {
      })
  }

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
          className="w-full max-w-[360px] space-y-3"
        >

          <div>
            <label className="mb-2 block text-xs font-semibold">
              Update Email
            </label>

            <input
              defaultValue={user.email}
              {...register("email", {
                required: "email is required",
                minLength: {
                  value: 8,
                  message: "email must be at least 8 characters",
                },
                maxLength: {
                  value: 20,
                  message: "email must not exceed 20 characters",
                },
                pattern: {
                  value: /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/i,
                  message: "Please enter a valid email address",
                },
              })}
              type="email"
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
            className="h-9 bg-orange-400 px-4 text-xs font-semibold text-white cursor-pointer hover:bg-orange-500 transition"
          />

        </form>

      </div>

    </div>
  )
}
