import { createBrowserRouter } from "react-router";
import Signin from "./Signin";
import Signup from "./Signup";
import Gettoken from "./Gettoken";
import Profile from "./Profile";
import ProfileSettings from "./ProfileSettings";
import LoginSettings from "./LoginSettings";

export const router = createBrowserRouter([
	{
		path: "/",
		children: [
			{ path: "profile", Component: Profile },
			{ path: "ProfileSettings", Component: ProfileSettings },
			{ path: "LoginSettings", Component: LoginSettings },
			{ path: "Settings", Component: ProfileSettings },
			{
				path: "/",
				children: [
					{ path: "signin", Component: Signin },
					{ path: "signup", Component: Signup },
					{ path: "gettoken", Component: Gettoken },
				],
			},
		],
	},
]);
