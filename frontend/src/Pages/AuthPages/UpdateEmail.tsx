import { useForm } from "react-hook-form";
import useDataStore from "./store";
import { getAuthProfile, updateUserEmail } from "../../network/lib/auth";
import { useEffect, useState } from "react";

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

    // <div className="flex items-center justify-center w-full h-1/3">

    // 	<div className="flex lg:flex-row flex-col items-start justify-between w-full">
    // 		<div className="w-100 lg:h-40">
    // 			<p className="font-bold pb-4">Update Email</p>
    // 			<p className="text-gray-500">Update your email address</p>
    // 			<p className="text-gray-500">to make sure it is safe</p>
    // 		</div>

    // 		<div className="w-1/2 flex flex-col lg:gap-8 gap-4 h-1/3">

    // 			<form onSubmit={handleSubmit(onSubmit)} className="w-1/2 flex flex-col gap-8 h-1/3">
    // 				<div className="flex flex-col items-start gap-2">
    // 					<label htmlFor="">Update Email</label>
    // 					<input defaultValue={email} {...register("email", { required: true, minLength: 8, maxLength: 20, pattern: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/i })} aria-invalid={errors.email ? "true" : "false"} type="text" className="w-144 h-14 border border-gray-500 pl-4 placeholder:text-gray-400" placeholder="Enter Your New Email" />
    // 					{errors.email?.type === "required" && (<p role="alert" className="text-red-400">email is required</p>)}
    // 					{errors.email?.type !== "required" && errors.email && (<p role="alert" className="text-red-400">Invalid Email format</p>)}
    // 				</div>

    // 				<input type="submit" className="bg-orange-400 text-white font-bold w-50 h-14" value={"Update Email"} />
    // 			</form>


    // 		</div>

    // 	</div>

    // </div>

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
