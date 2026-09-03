import { useForm } from "react-hook-form";
import useDataStore from "./store";
import { getAuthProfile, updateUserEmail } from "../../network/lib/auth";
import { useEffect } from "react";

export default function UpdateEmail() {
  const email = useDataStore((state) => state.email)
  const updateEmail = useDataStore((state) => state.updateEmail)
  const { register, formState: { errors }, handleSubmit } = useForm()

  useEffect(() => {
    getAuthProfile()
      .then((response) => {
        updateEmail(response.data.email)
      })
      .catch((error) => {
        console.error(error);
      })
      .finally(() => {
        console.log("Request completed");
      });
  }, []);

  const onSubmit = (data: any) => {
    updateUserEmail({ email: data.email })
      .then((response) => {
      })
      .catch((error) => {
        console.error(error);
      })
      .finally(() => {
        console.log("Request completed");
      });

    getAuthProfile()
      .then((response) => {
        updateEmail(response.data.email)
      })
      .catch((error) => {
        console.error(error);
      })
      .finally(() => {
        console.log("Request completed");
      });
  }

  return (

    <div className="w-full py-6">

      <div className="w-full flex flex-col lg:flex-row lg:items-start justify-between gap-8">

        {/* Description */}
        <div className="w-full lg:w-1/3">

          <p className="font-bold pb-3">
            Update Email
          </p>

          <p className="text-gray-500">
            Update your email address
          </p>

          <p className="text-gray-500">
            to make sure it is safe
          </p>

        </div>


        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="w-full lg:w-2/3 flex flex-col gap-6"
        >

          {/* Email */}
          <div className="w-full flex flex-col items-start gap-2">

            <label htmlFor="email">
              Update Email
            </label>

            <input
              id="email"
              defaultValue={email}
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
                  value: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/i,
                  message: "Please enter a valid email address"
                }
              })}
              type="email"
              className="w-full md:max-w-160 h-14 border border-gray-500 rounded-md px-4 placeholder:text-gray-400"
              placeholder="Enter Your New Email"
            />

            {errors.email && (
              <p role="alert" className="text-red-400 text-sm">
                {errors.email.message}
              </p>
            )}

          </div>


          {/* Submit */}
          <input
            type="submit"
            className="bg-orange-400 text-white font-bold w-full sm:w-50 h-14 rounded-md cursor-pointer"
            value="Update Email"
          />

        </form>

      </div>

    </div>
  )
}
