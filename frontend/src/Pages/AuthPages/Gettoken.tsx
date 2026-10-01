import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAuthProfile } from "../../network/lib/auth";
import { getUserProfile } from "../../network/lib/user";
import useUserStore from "./store";

export default function Gettoken() {
	let navigate = useNavigate();
	const setUserValue = useUserStore((state) => state.setUserValue)
	useEffect(() => {
		const queryString = window.location.search;
		const urlParams = new URLSearchParams(queryString);
		const token = urlParams.get('token');
		if (!token) {
			return;
		}
		localStorage.setItem('token', token);
		getAuthProfile()
			.then((response) => {
				setUserValue('id', response.data.id)
				setUserValue('username', response.data.username)
				setUserValue('email', response.data.email)
				setUserValue('role', response.data.role)
				setUserValue('gAuth', response.data.gAuth)
			})
			.catch((error) => {
			})
		getUserProfile()
			.then((response) => {
				setUserValue('isComplete', response.data.isComplete)
				setUserValue('firstname', response.data.firstname)
				setUserValue('lastname', response.data.lastname)
				setUserValue('gender', response.data.gender)
				setUserValue('date', response.data.date)
				setUserValue('number', response.data.number)
				setUserValue('image', response.data.image)
			})
			.catch((error) => {
			})
		navigate("/settings");
	}, []);
	return (
		<></>
	)
}
