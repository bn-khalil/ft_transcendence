import { create } from "zustand";
import { persist } from "zustand/middleware";

type Role = "USER" | "COMPANY";

interface User {
  id: string;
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
  logo: string
  name: string
}

interface UserStore {
  user: User;
  setUserValue: <K extends keyof User>(key: K, value: User[K]) => void;
}

const initialUser: User = {
  id: "",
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
  isComplete: false,
  logo: "",
  name: "",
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