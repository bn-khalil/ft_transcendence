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

    <div className="py-6 border-b border-slate-200 font-medium w-full">

      <div className="w-full flex flex-col lg:flex-row lg:items-start justify-between gap-8">

        <div className="w-full lg:w-1/3">
          <p className="text-xl text-slate-900 font-bold tracking-tight px-8"> Update Email</p>
          <p className="tracking-widest mt-2 px-8">Update your email address</p>
          <p className="tracking-widest mt-2 px-8">to make sure it is safe</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}className="w-full lg:w-2/3 flex flex-col gap-6">
          <div className="w-full flex flex-col items-start gap-2">

            <label className="text-lg font-bold tracking-tight"> Update Email</label>

            <input
              defaultValue={email}
              {...register("email", {
                required: "email is required",
                minLength: {value: 8, message: "email must be at least 8 characters"},
                maxLength: { value: 20, message: "email must not exceed 20 characters"},
                pattern: { value: /^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/i,  message: "Please enter a valid email address"}
              })}
              type="email"
              className="w-full md:max-w-160 h-14 border border-gray-500 px-4 placeholder:text-gray-400 text-lg tracking-tight"
              placeholder="Enter Your New Email"
            />
            {errors.email && ( <p role="alert" className="text-red-400 text-sm">{errors.email.message}</p>)}

          </div>

          <input type="submit" className="bg-orange-400 text-white font-bold w-full sm:w-50 h-14 cursor-pointer text-lg font-bold tracking-tight" value="Update Email"/>

        </form>

      </div>

    </div>
  )
}
