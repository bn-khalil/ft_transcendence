// import { create } from 'zustand'
// import { persist } from 'zustand/middleware'

// const useUserStore = create(
// 	persist(
// 		(set) => ({
// 			user: {
// 				username: "",
// 				email: "",
// 				role: "",
// 				gAuth: "",
// 				firstname: "",
// 				lastname: "",
// 				gender: "",
// 				date: "",
// 				number: "",
// 				image: "",
// 				headline: "",
// 				location: "",
// 			},

// 			setUserValue: (key: any, value: any) =>
// 				set((state: { user: any }) => ({
// 					user: {
// 						...state.user,
// 						[key]: value,
// 					},
// 				})),
// 		}),
// 		{
// 			name: 'user-storage',
// 		}
// 	)
// )

// export default useUserStore

import { create } from "zustand";
import { persist } from "zustand/middleware";

type Role = "USER" | "COMPANY";

interface User {
  username: string;
  email: string;
  role: Role | "";
  gAuth: boolean;
  firstname: string;
  lastname: string;
  gender: string;
  date: string;
  number: string;
  image: string;
  headline: string;
  location: string;
  isComplete: boolean
}

interface UserStore {
  user: User;
  setUserValue: <K extends keyof User>(key: K, value: User[K]) => void;
}

const initialUser: User = {
  username: "",
  email: "",
  role: "",
  gAuth: false,
  firstname: "",
  lastname: "",
  gender: "",
  date: "",
  number: "",
  image: "",
  headline: "",
  location: "",
  isComplete: false
};

const useUserStore = create<UserStore>()(
  persist(
    (set) => ({
      user: initialUser,

      setUserValue: (key, value) =>
        set((state) => ({
          user: {
            ...state.user,
            [key]: value,
          },
        })),

    }),
    {
      name: "user-storage",
    }
  )
);

export default useUserStore;