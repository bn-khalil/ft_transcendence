import { useForm } from "react-hook-form";
import { getAuthProfile, updateUserName } from "../../network/lib/auth";
import { useEffect } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useUserStore from "./userStore";

const schema = z.object({
  username: z.string().min(4, "Minimum 4 characters").max(20, "Max 20 char").trim(),
});

export default function UpdateUserName() {
  const setUserValue = useUserStore((state) => state.setUserValue)
  const user = useUserStore((state) => state.user)
  const { register, formState: { errors }, handleSubmit, setError } = useForm({ resolver: zodResolver(schema), })

  useEffect(() => {
    getAuthProfile()
      .then((response) => {
        setUserValue('username', response.data.username)
      })
      .catch(() => {
      })
  }, []);

  const onSubmit = (data: any) => {
    updateUserName({ username: data.username })
      .then((response) => {
        setUserValue('username', response.data.username)
      })
      .catch((error) => {
        setError("username", { message: error.response.data.message });
      })
  }

  console.clear()

  return (

    <div className="border-b border-gray-200 py-5">

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">

        <div>
          <h2 className="text-sm font-semibold text-[#27324a]">
            Update Username
          </h2>

          <p className="mt-1 text-xs leading-5 text-[#68748b]">
            Update your Username
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full max-w-90 space-y-3"
        >

          <div>
            <label className="mb-2 block text-xs font-semibold">
              Update Username
            </label>

            <input
              defaultValue={user.username}
              {...register("username")}
              placeholder="Enter your new username"
              className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400 placeholder:text-gray-400"
            />

            {errors.username && (
              <p className="mt-1 text-xs text-red-400">
                {errors.username.message}
              </p>
            )}
          </div>

          <input
            type="submit"
            value="Update Username"
            className="h-9 bg-orange-400 px-4 text-xs font-semibold text-white hover:bg-orange-500 transition cursor-pointer"
          />

        </form>

      </div>

    </div>
  )
}
