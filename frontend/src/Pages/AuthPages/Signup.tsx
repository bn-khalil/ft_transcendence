import { useState } from "react";
import { useForm } from "react-hook-form"
import { signup } from "../../network/lib/auth";
import { Link, useNavigate } from "react-router-dom";
import { FcGoogle } from "react-icons/fc";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { BACK_URL } from "./global";
import authPersonImage from "../../assets/auth-person.png";


const schema = z.object({
  username: z.string().min(4, "Minimum 4 characters").max(20, "Max 20 char").trim(),
  email: z.string().email("Invalid email").trim(),
  password: z.string().min(8, "Minimum 8 characters").max(20, "Max 20 char").trim(),
});


export default function Signup() {
  const { register, formState: { errors }, handleSubmit, setError } = useForm({ resolver: zodResolver(schema), })
  const [role, setRole] = useState('USER')
  let navigate = useNavigate();

  const onSubmit = (data: any) => {
    signup({
      username: data.username,
      email: data.email,
      password: data.password,
      role: role,
    })
      .then(() => {
        navigate("/accounts/login");
      })
      .catch((error) => {
        const message = error?.response?.data?.message || "Sign up failed";
        if (message.toLowerCase().includes("email")) {
          setError("email", { message });
        } else if (message.toLowerCase().includes("username")) {
          setError("username", { message });
        } else {
          setError("password", { message });
        }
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

          <div className="flex justify-center mb-7">
            <div className="flex text-sm font-semibold">
              <button
                type="button"
                value="USER"
                onClick={(e: React.MouseEvent<HTMLButtonElement>) => setRole(e.currentTarget.value)}
                className={`px-3 py-2 ${role === "USER"
                  ? "bg-orange-400 text-white"
                  : "text-orange-400"
                  }`}
              >
                Job Seeker
              </button>

              <button
                type="button"
                value="COMPANY"
                onClick={(e: React.MouseEvent<HTMLButtonElement>) => setRole(e.currentTarget.value)}
                className={`px-3 py-2 ${role === "COMPANY"
                  ? "bg-orange-400 text-white"
                  : "text-orange-400"
                  }`}
              >
                Company
              </button>
            </div>
          </div>

          <h1 className="text-center text-3xl font-bold tracking-tight text-gray-800 mb-7">
            Get more opportunities
          </h1>

          <button
            onClick={handleClick}
            className="cursor-pointer w-full h-12 border border-[#d8d8ef] text-orange-400 font-semibold flex items-center justify-center gap-3"
          >
            <FcGoogle />
            Sign Up with Google
          </button>

          <div className="flex items-center gap-4 my-7">
            <div className="flex-1 h-px bg-[#d8d8ef]" />
            <span className="text-sm text-gray-400 whitespace-nowrap">
              Or sign up with email
            </span>
            <div className="flex-1 h-px bg-[#d8d8ef]" />
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="w-full space-y-5"
          >

            <div>
              <label className="block mb-2 text-sm font-semibold text-[#4f5b75]">
                {role == 'USER' ? 'Username' : 'Company Name'}
              </label>

              <input
                id="username"
                {...register("username")}
                type="text"
                placeholder="Enter your full name"
                className="w-full h-12 border border-[#d8d8ef] px-4 text-sm outline-none focus:border-orange-400 placeholder:text-gray-400"
              />

              {errors.username && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.username.message}
                </p>
              )}
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-[#4f5b75]">
                Email Address
              </label>

              <input
                id="email"
                {...register("email")}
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
                id="password"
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
              value="Continue"
              className="w-full h-12 bg-orange-400 text-white font-bold  hover:bg-orange-500 transition cursor-pointer"
            />

          </form>

          <div className="mt-6 space-y-6">
            <p className="text-sm text-gray-500">
              Already have an account?{" "}
              <Link
                to="/accounts/login"
                className="text-orange-400"
              >
                Login
              </Link>
            </p>

            <p className="text-sm text-gray-500 leading-5">
              By clicking 'Continue', you acknowledge that you have read
              and accept the{" "}
              <a href="/terms-of-service" target="_blank" rel="noopener noreferrer" className="text-orange-400 cursor-pointer">Terms of Service</a>{" "}
              and{" "}
              <a href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-orange-400 cursor-pointer">Privacy Policy</a>
              .
            </p>
          </div>

        </div>
      </div>

    </div>
  )
}
