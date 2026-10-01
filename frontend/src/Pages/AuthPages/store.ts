import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useUserStore = create(
	persist(
		(set) => ({
			user: {
				// id: "",
				username: "",
				email: "",
				role: "",
				gAuth: "",
				firstname: "",
				lastname: "",
				gender: "",
				date: "",
				number: "",
				image: "",
				headline: "",
				location: "",
			},

			setUser: (user) => set({ user }),

			setUserValue: (key, value) =>
				set((state) => ({
					user: {
						...state.user,
						[key]: value,
					},
				})),
		}),
		{
			name: 'user-storage',
		}
	)
)

export default useUserStore