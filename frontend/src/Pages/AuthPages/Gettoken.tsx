import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function Gettoken() {
	let navigate = useNavigate();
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
		navigate("/settings");
	}, []);
	return (
		<></>
	)
}
