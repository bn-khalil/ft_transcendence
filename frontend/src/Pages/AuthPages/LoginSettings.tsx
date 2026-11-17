import { Link } from "react-router-dom";
import UpdateEmail from "./UpdateEmail";
import UpdatePassword from "./UpdatePassword";
import { deleteUser } from "../../network/lib/auth";
import { useState } from "react";
import UpdateUserName from "./UpdateUserName";
import ConfirmationDialog from "../../Components/Common/ConfirmationDialog";


export default function LoginSettings() {

  const [show, setShow] = useState(false);

  function removeUser() {
    setShow(false);
    deleteUser()
      .then(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user-storage");
        window.location.href = `/accounts/login`;

      })
      .catch(() => {
      })
  }


  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user-storage");
    window.location.href = `/accounts/login`;
  }

  return (
    <div className="min-h-screen bg-white text-[#4f5b75] relative">

      <div className="px-4 sm:px-6 lg:px-8">

        <nav className="flex gap-8 border-b border-gray-200 pt-6">
          <Link
            to="/settings"
            className="pb-3 text-sm text-gray-400"
          >
            My Profile
          </Link>

          <span className="relative pb-3 text-sm font-semibold text-[#27324a]">
            Login Details
            <span className="absolute bottom-0 left-0 h-0.5 w-full bg-orange-400" />
          </span>
        </nav>

        <section className="border-b border-gray-200 py-5">
          <h2 className="text-sm font-semibold text-[#27324a]">
            Basic Information
          </h2>

          <p className="mt-1 text-xs text-[#68748b]">
            This is login information that you can update anytime.
          </p>
        </section>

        <UpdateUserName />

        <UpdateEmail />

        <UpdatePassword />

        <div className="mt-8 flex flex-col gap-6 border-t border-gray-200 pt-6 sm:flex-row sm:justify-end sm:items-center">
          <div className="flex gap-4">
            <button type="button" onClick={() => setShow(true)} className="bg-rose-600 hover:bg-rose-700 px-6 py-3 text-white cursor-pointer font-medium">
              Delete Account
            </button>
            <button type="button" onClick={logout} className="bg-gray-600 hover:bg-gray-700 px-6 py-3 text-white cursor-pointer font-medium">
              Logout
            </button>
          </div>
        </div>
        {show && (
          <ConfirmationDialog
            title="Delete account"
            message="Are you sure you want to delete your account? This action cannot be undone."
            onConfirm={removeUser}
            onCancel={() => setShow(false)}
          />
        )}
      </div>
    </div>
  )
}
