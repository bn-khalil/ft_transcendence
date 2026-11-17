import { useForm } from "react-hook-form";
import { getAuthProfile, signin } from "../../network/lib/auth";
import { Link, useNavigate } from "react-router-dom";
import { getUserProfile } from "../../network/lib/user";
import { FcGoogle } from "react-icons/fc";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { getCompanyProfile } from "../../network/lib/company";
import { BACK_URL } from "./global";
import authPersonImage from "../../assets/auth-person.png";
import useUserStore from "./userStore";
import useCompanyStore from "./Companystore";

const schema = z.object({
  email: z.string().email("Invalid email").trim(),
  password: z
    .string()
    .min(8, "Minimum 8 characters")
    .max(20, "Max 20 char")
    .trim(),
});

export default function Signin() {
  const {
    register,
    formState: { errors },
    handleSubmit,
    setError,
  } = useForm({ resolver: zodResolver(schema) });
  let navigate = useNavigate();
  const setUserValue = useUserStore((state) => state.setUserValue);
  const setCompanyValue = useCompanyStore((state) => state.setCompanyValue);

  const onSubmit = (data: any) => {
    signin({ email: data.email, password: data.password })
      .then((response) => {
        localStorage.setItem("token", response.data.token);
        getAuthProfile()
          .then((response) => {
            setUserValue('role', response.data.role)
            setUserValue('email', response.data.email)
            setUserValue('username', response.data.username)
            response.data.role == "USER"
              ? getUserProfile()
                .then((response) => {
                  setUserValue('isComplete', response.data.isComplete)
                  setUserValue('id', response.data.id)
                  if (response.data.isComplete == false)
                    navigate("/form")
                  else
                    navigate("/home")
                })
                .catch(() => {
                })
              : getCompanyProfile()
                .then((response) => {
                  setUserValue('isComplete', response.data.isComplete)
                  setUserValue('id', response.data.id)
                  setCompanyValue('isComplete', response.data.isComplete)
                  setCompanyValue('id', response.data.id)
                  setCompanyValue('logoUrl', response.data.logoUrl)
                  setCompanyValue('name', response.data.name)
                  if (response.data.isComplete == false)
                    navigate("/company/onboarding")
                  else
                    navigate("/company/dashboard")
                })
                .catch(() => {
                })
          })
          .catch(() => {
          })
      })
      .catch((error) => {
        const message = error?.response?.data?.message || "Invalid credentials";
        setError("password", { message });
      })
  }

  const handleClick = async () => {
    window.location.href = `${BACK_URL}/auth/google`;
  }

  console.clear()

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[44%_56%]">

      <div className="hidden lg:flex relative min-h-screen bg-[#ff8f29] items-center justify-center overflow-hidden">
        <img src={authPersonImage} alt="" className="absolute inset-0 h-full w-full object-contain" />
      </div>

      <div className="min-h-screen flex items-center justify-center px-6 py-10 sm:px-10">
        <div className="w-full max-w-102">

          <h1 className="text-center text-3xl font-bold tracking-tight text-gray-800 mb-7">
            Welcome Back, Dude
          </h1>

          <button
            onClick={handleClick}
            className="cursor-pointer w-full h-12 border border-[#d8d8ef] text-orange-400 font-semibold flex items-center justify-center gap-3 hover:bg-orange-50 transition"
          >
            <FcGoogle />
            Login with Google
          </button>

          <div className="flex items-center gap-6 my-7">
            <div className="flex-1 h-px bg-[#d8d8ef]" />
            <span className="text-sm text-gray-400 whitespace-nowrap">
              Or login with email
            </span>
            <div className="flex-1 h-px bg-[#d8d8ef]" />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

            <div>
              <label className="block mb-2 text-sm font-semibold text-[#4f5b75]">
                Email Address
              </label>

              <input
                {...register("email")}
                type="text"
                placeholder="Enter email address"
                className="w-full h-12 border border-[#d8d8ef] px-4 text-sm outline-none focus:border-orange-400 placeholder:text-gray-400"
              />

              {errors.email && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-[#4f5b75]">
                Password
              </label>

              <input
                {...register("password")}
                type="password"
                placeholder="Enter password"
                className="w-full h-12 border border-[#d8d8ef] px-4 text-sm outline-none focus:border-orange-400 placeholder:text-gray-400"
              />

              {errors.password && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            <input
              type="submit"
              value="Login"
              className="w-full h-12 bg-orange-400 text-white font-bold hover:bg-orange-500 transition cursor-pointer"
            />

          </form>

          <p className="mt-6 text-sm text-gray-500">
            Don’t have an account?{" "}
            <Link
              to="/accounts/register"
              className="text-orange-400 font-medium"
            >
              Sign Up
            </Link>
          </p>

        </div>
      </div>

    </div>
  )
}
