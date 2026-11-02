import { useState } from 'react'
import { getAuthProfile, updateUserRole } from '../../network/lib/auth';
import { useNavigate } from 'react-router-dom';
import { getCompanyProfile } from '../../network/lib/company';
import { getUserProfile } from '../../network/lib/user';
import useUserStore from './userStore';


export default function Role() {
	const [role, setRole] = useState('USER')
	const setUserValue = useUserStore((state) => state.setUserValue)
	let navigate = useNavigate();

	const handleSubmit = () => {
		updateUserRole({ role: role })
			.then((response) => {
				localStorage.setItem("token", response.data.token);
				getAuthProfile()
					.then((response) => {
						setUserValue('role', response.data.role)
						response.data.role == "USER"
							? getUserProfile()
								.then((response) => {
									setUserValue('isComplete', response.data.isComplete)
									console.log(response.data.isComplete);
									if (response.data.isComplete == false)
										navigate("/form")
									else
										navigate("/dashboard")
								})
								.catch(() => {
								})
							: getCompanyProfile()
								.then((response) => {
									setUserValue('isComplete', response.data.isComplete)
									if (response.data.isComplete == false)
										navigate("/company/onboarding")
									else
										navigate("/company/dashboard")
								})
					})
					.catch(() => {
					})
			})
			.catch(() => {
			})
	}

	return (
		<div className='w-screen h-screen flex items-center justify-center flex-col gap-4'>
			<div className="flex text-sm font-semibold gap-8">
				<button
					type="button"
					value="USER"
					onClick={(e: React.MouseEvent<HTMLButtonElement>) => setRole(e.currentTarget.value)}
					className={`cursor-pointer px-6 py-4 ${role === "USER"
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
					className={`cursor-pointer px-6 py-4 ${role === "COMPANY"
						? "bg-orange-400 text-white"
						: "text-orange-400"
						}`}
				>
					Company
				</button>
			</div>
			<div className="flex justify-end py-4">
				<button
					onClick={() => handleSubmit()}
					className="h-9 w-full bg-orange-400 px-6 text-xs font-semibold text-white sm:w-auto cursor-pointer"
				>
					Save
				</button>
			</div>
		</div>
	)
}
