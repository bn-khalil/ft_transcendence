import axios from "axios"
import { useEffect } from "react"
import useDataStore from "./store";
import { useNavigate } from "react-router";

export default function Profile()
{
	// const updateEmail = useDataStore((state) => state.updateEmail)
	// const updateImage = useDataStore((state) => state.updateImage)
	let navigate = useNavigate();

	useEffect(() => {
		const token = localStorage.getItem("token");
		axios.get(
			'http://127.0.0.1:3000/users/profile',
			{headers: {Authorization: `Bearer ${token}`}},
		)
		.then((response) => {
			console.log(response.data);
			// updateEmail(response.data.email)
			// updateImage(response.data.image)
		  })
		  .catch((error) => {
			console.error(error);
		  })
		  .finally(() => {
			console.log("Request completed");
		  });
		//   navigate("/settings");
	}, [])

	return (
		<div>
			hello
		</div>
	)
}