import { useEffect } from "react";
import { useNavigate } from "react-router";

export default function Gettoken() {
	let navigate = useNavigate();
	useEffect(() => {
		const queryString = window.location.search;
		const urlParams = new URLSearchParams(queryString);
		const token = urlParams.get('token');
		localStorage.setItem('token', token);
		console.log(token)
		// navigate("/profile");
	}, []);
	return (
		<>
		dsadasdas
		</>
	)
}
