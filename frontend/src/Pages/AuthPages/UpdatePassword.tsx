import { useForm } from "react-hook-form";
import { updateUserPassword } from "../../network/lib/auth";

export default function UpdatePassword() {
  const { register, formState: { errors }, handleSubmit } = useForm()

  const onSubmit = (data: any) => {
    updateUserPassword({ oldPassword: data.oldPassword, newPassword: data.newPassword })
      .then((response) => {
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
          <p className="text-xl text-slate-900 font-bold tracking-tight px-8">New Password</p>
          <p className="tracking-widest mt-2 px-8">Manage your password to make </p>
          <p className="tracking-widest mt-2 px-8">sure it is safe</p>
        </div>


        <form onSubmit={handleSubmit(onSubmit)} className="w-full lg:w-2/3 flex flex-col gap-6">

          <div className="w-full flex flex-col items-start gap-2">

            <label className="text-lg font-bold tracking-tight" >Old Password</label>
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
              className="w-full md:max-w-160 h-14 border border-gray-500 px-4 placeholder:text-gray-400 text-lg tracking-tight"
              placeholder="Enter Your Old Password"
            />
            {errors.oldPassword && (
              <p role="alert" className="text-red-400 text-sm">
                {errors.oldPassword.message}
              </p>
            )}

          </div>

          <div className="w-full flex flex-col items-start gap-2">

            <label className="text-lg font-bold tracking-tight"> New Password</label>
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
              className="w-full h-14 md:max-w-160 border border-gray-500 px-4 placeholder:text-gray-400 text-lg tracking-tight"
              placeholder="Enter Your New Password"
            />
            {errors.newPassword && (
              <p role="alert" className="text-red-400 text-sm">
                {errors.newPassword.message}
              </p>
            )}

          </div>

          <input type="submit" className="bg-orange-400 text-white font-bold w-full sm:w-50 h-14 cursor-pointer text-lg font-bold tracking-tight" value="Change Password"/>

        </form>

      </div>

    </div>
  )
}
