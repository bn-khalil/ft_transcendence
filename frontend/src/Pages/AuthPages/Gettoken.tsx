import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useDataStore from "./store";
import { getAuthProfile } from "../../network/lib/auth";
import { getUserProfile } from "../../network/lib/user";
import useUserStore from "./store";

export default function Gettoken() {
	let navigate = useNavigate();
	// const updateId = useDataStore((state) => state.updateId)
	// const updateUsername = useDataStore((state) => state.updateUsername)
	// const updateEmail = useDataStore((state) => state.updateEmail)
	// const updateRole = useDataStore((state) => state.updateRole)
	// const updateGauth = useDataStore((state) => state.updateGauth)
	// const updateFirstname = useDataStore((state) => state.updateFirstname)
	// const updateLastname = useDataStore((state) => state.updateLastname)
	// const updateGender = useDataStore((state) => state.updateGender)
	// const updateDate = useDataStore((state) => state.updateDate)
	// const updateNumber = useDataStore((state) => state.updateNumber)
	// const updateImage = useDataStore((state) => state.updateImage)
	// const updateIsComplete = useDataStore((state) => state.updateIsComplete)
	const setUserValue = useUserStore((state) => state.setUserValue)
	useEffect(() => {
		const queryString = window.location.search;
		const urlParams = new URLSearchParams(queryString);
		const token = urlParams.get('token');
		if (!token) {
			return;
		}
		localStorage.setItem('token', token);
		// console.log("google token = " + token)
		getAuthProfile()
			.then((response) => {
				// updateId(response.data.id)
				// updateUsername(response.data.username)
				// updateEmail(response.data.email)
				// updateRole(response.data.role)
				// updateGauth(response.data.gAuth)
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
				// updateIsComplete(response.data.isComplete)
				// updateFirstname(response.data.firstname)
				// updateLastname(response.data.lastname)
				// updateGender(response.data.gender)
				// updateDate(response.data.date)
				// updateNumber(response.data.number)
				// updateImage(response.data.image)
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
