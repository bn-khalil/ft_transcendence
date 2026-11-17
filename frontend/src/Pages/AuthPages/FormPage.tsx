import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { getUserProfile, updateUser } from "../../network/lib/user";
import { Link, useNavigate } from "react-router-dom";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import useUserStore from "./userStore";
import Imageupload from "./Imageupload";


const schema = z.object({
  firstname: z.string().min(4, "Minimum 4 characters").max(20, "Max 20 char").trim(),
  lastname: z.string().min(4, "Minimum 4 characters").max(20, "Max 20 char").trim(),
  headline: z.string().min(4, "Minimum 4 characters").max(20, "Max 20 char").trim(),
  location: z.string().min(4, "Minimum 4 characters").max(20, "Max 20 char").trim(),
  gender: z.enum(["male", "female"]),
  date: z.string().trim().min(1, "Date of birth is required").date("Invalid date").refine((date) => {
    const age = new Date().getFullYear() - new Date(date).getFullYear();
    return age >= 18 && age <= 60;
  }, "Age must be between 18 and 60 years"),
  number: z.string().regex(/^\+[0-9]+$/, "Invalid phone number. Example: +212612345678").trim(),
});

export default function FormPage() {
  let navigate = useNavigate();
  const user = useUserStore((state) => state.user)
  const setUserValue = useUserStore((state) => state.setUserValue)
  const { register, formState: { errors }, handleSubmit } = useForm({ resolver: zodResolver(schema), })

  useEffect(() => {
    getUserProfile()
      .then((response) => {
        setUserValue('firstname', response.data.firstname)
        setUserValue('lastname', response.data.lastname)
        setUserValue('gender', response.data.gender)
        setUserValue('date', response.data.date)
        setUserValue('number', response.data.number)
        setUserValue('image', response.data.image)
        setUserValue('isComplete', response.data.isComplete)
        setUserValue('headline', response.data.headline)
        setUserValue('location', response.data.location)
      })
      .catch(() => {
      })
  }, []);

  const onSubmit = (data: any) => {

    updateUser({
      firstname: data.firstname,
      lastname: data.lastname,
      number: data.number,
      date: data.date,
      gender: data.gender,
      headline: data.headline,
      location: data.location,
    })
      .then((response) => {
        setUserValue('firstname', response.data.firstname)
        setUserValue('lastname', response.data.lastname)
        setUserValue('gender', response.data.gender)
        setUserValue('date', response.data.date)
        setUserValue('number', response.data.number)
        setUserValue('image', response.data.image)
        setUserValue('isComplete', response.data.isComplete)
        setUserValue('headline', response.data.headline)
        setUserValue('location', response.data.location)
        navigate("/settings");
      })
      .catch(() => {
      })
  }

  return (
    <div className="min-h-screen bg-white text-[#4f5b75]">

      <div className="px-4 sm:px-6 lg:px-8">

        {
          user.isComplete &&
          <nav className="flex gap-8 border-b border-gray-200 pt-6">
            <span className="relative pb-3 text-sm font-semibold text-[#27324a]">
              My Profile
              <span className="absolute bottom-0 left-0 h-0.5 w-full bg-orange-400" />
            </span>

            <Link
              to="/LoginSettings"
              className="pb-3 text-sm text-gray-400"
            >
              Login Details
            </Link>
          </nav>
        }

        <section className="border-b border-gray-200 py-5">
          <h2 className="text-sm font-semibold text-[#27324a]">
            Basic Information
          </h2>

          <p className="mt-1 text-xs text-[#68748b]">
            This is your personal information that you can update anytime.
          </p>
        </section>

        <Imageupload />

        <section className="border-b border-gray-200 py-5">
          <div className="grid gap-6 lg:grid-cols-[220px_1fr]">

            <h2 className="text-sm font-semibold text-[#27324a]">
              Personal Details
            </h2>

            <div className="grid gap-5 sm:grid-cols-2 max-w-90">

              <div className="sm:col-span-2">
                <label className="mb-2 block text-xs font-semibold">
                  First Name <span className="text-orange-400">*</span>
                </label>

                <input
                  {...register("firstname")}
                  defaultValue={user.firstname}
                  type="text"
                  placeholder="Enter your full name"
                  className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400"
                />

                {errors.firstname && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.firstname.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-xs font-semibold">
                  Last Name <span className="text-orange-400">*</span>
                </label>

                <input
                  {...register("lastname")}
                  defaultValue={user.lastname}
                  type="text"
                  placeholder="Enter your full name"
                  className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400"
                />

                {errors.lastname && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.lastname.message}
                  </p>
                )}
              </div>


              <div className="sm:col-span-2">
                <label className="mb-2 block text-xs font-semibold">
                  Headline <span className="text-orange-400">*</span>
                </label>

                <input
                  {...register("headline")}
                  defaultValue={user.headline}
                  type="text"
                  placeholder="Enter your headline"
                  className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400"
                />

                {errors.headline && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.headline.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-xs font-semibold">
                  Location <span className="text-orange-400">*</span>
                </label>

                <input
                  {...register("location")}
                  defaultValue={user.location}
                  type="text"
                  placeholder="Enter your location"
                  className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400"
                />

                {errors.location && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.location.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-xs font-semibold">
                  Phone Number <span className="text-orange-400">*</span>
                </label>

                <input
                  {...register("number")}
                  defaultValue={user.number}
                  type="text"
                  placeholder="Enter phone number"
                  className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400"
                />

                {errors.number && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.number.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Date of Birth <span className="text-orange-400">*</span>
                </label>

                <input
                  {...register("date")}
                  defaultValue={user.date?.split("T")[0]}
                  type="date"
                  className="h-9 w-full border border-[#d8deea] px-3 text-xs outline-none focus:border-orange-400"
                />

                {errors.date && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.date.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold">
                  Gender <span className="text-orange-400">*</span>
                </label>

                <select
                  {...register("gender")}
                  defaultValue={user.gender}
                  className="h-9 w-full border border-[#d8deea] bg-white px-3 text-xs outline-none focus:border-orange-400"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>

                {errors.gender && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.gender.message}
                  </p>
                )}
              </div>

            </div>
          </div>
        </section>

        <div className="flex justify-end py-4">
          <button
            onClick={handleSubmit(onSubmit)}
            className="h-9 w-full bg-orange-400 px-6 text-xs font-semibold text-white sm:w-auto cursor-pointer"
          >
            Save
          </button>
        </div>

      </div>
    </div>
  )
}