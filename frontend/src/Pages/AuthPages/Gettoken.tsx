import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useDataStore from "./store";
import { getAuthProfile } from "../../network/lib/auth";
import { getUserProfile } from "../../network/lib/user";

export default function Gettoken() {
	let navigate = useNavigate();
	const updateId = useDataStore((state) => state.updateId)
	const updateUsername = useDataStore((state) => state.updateUsername)
	const updateEmail = useDataStore((state) => state.updateEmail)
	const updateRole = useDataStore((state) => state.updateRole)
	const updateGauth = useDataStore((state) => state.updateGauth)
	const updateFirstname = useDataStore((state) => state.updateFirstname)
	const updateLastname = useDataStore((state) => state.updateLastname)
	const updateGender = useDataStore((state) => state.updateGender)
	const updateDate = useDataStore((state) => state.updateDate)
	const updateNumber = useDataStore((state) => state.updateNumber)
	const updateImage = useDataStore((state) => state.updateImage)
	const updateIsComplete = useDataStore((state) => state.updateIsComplete)
	useEffect(() => {
		const queryString = window.location.search;
		const urlParams = new URLSearchParams(queryString);
		const token = urlParams.get('token');
		if (!token) {
			console.log("No token found");
			return;
		}
		localStorage.setItem('token', token);
		console.log("google token = " + token)
		getAuthProfile()
			.then((response) => {
				updateId(response.data.id)
				updateUsername(response.data.username)
				updateEmail(response.data.email)
				updateRole(response.data.role)
				updateGauth(response.data.gAuth)
			})
			.catch((error) => {
				console.error(error);
			})
			.finally(() => {
				console.log("Request completed");
			});
		getUserProfile()
			.then((response) => {
				console.log("++++++++++++++++++++++++++++++" + response.data.isComplete)
				updateIsComplete(response.data.isComplete)
				updateFirstname(response.data.firstname)
				updateLastname(response.data.lastname)
				updateGender(response.data.gender)
				updateDate(response.data.date)
				updateNumber(response.data.number)
				updateImage(response.data.image)
			})
			.catch((error) => {
				console.error(error);
			})
			.finally(() => {
				console.log("Request completed");
			});
		navigate("/settings");
	}, []);
	return (
		<></>
	)
}
