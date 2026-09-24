// import { create } from 'zustand'
// import { persist } from 'zustand/middleware'

// type State = {
// 	id: string
// 	username: string
// 	email: string
// 	role: string
// 	gauth: string
// 	firstname: string
// 	lastname: string
// 	gender: string
// 	date: string
// 	number: string
// 	image: string
// 	isComplete: boolean
// }

// type Action = {
// 	updateId: (id: State['id']) => void
// 	updateUsername: (username: State['username']) => void
// 	updateEmail: (email: State['email']) => void
// 	updateRole: (role: State['role']) => void
// 	updateGauth: (gauth: State['gauth']) => void
// 	updateFirstname: (firstname: State['firstname']) => void
// 	updateLastname: (lastname: State['lastname']) => void
// 	updateGender: (gender: State['gender']) => void
// 	updateDate: (date: State['date']) => void
// 	updateNumber: (number: State['number']) => void
// 	updateImage: (image: State['image']) => void
// 	updateIsComplete: (isComplete: State['isComplete']) => void
// }

// const useDataStore = create<State & Action>()(persist((set) => ({
// 	id: '',
// 	username: '',
// 	email: '',
// 	role: '',
// 	gauth: '',
// 	firstname: '',
// 	lastname: '',
// 	gender: '',
// 	date: '',
// 	number: '',
// 	image: '',
// 	isComplete: false,
// 	updateId: (id) => set(() => ({ id: id })),
// 	updateUsername: (username) => set(() => ({ username: username })),
// 	updateEmail: (email) => set(() => ({ email: email })),
// 	updateRole: (role) => set(() => ({ role: role })),
// 	updateGauth: (gauth) => set(() => ({ gauth: gauth })),
// 	updateFirstname: (firstname) => set(() => ({ firstname: firstname })),
// 	updateLastname: (lastname) => set(() => ({ lastname: lastname })),
// 	updateGender: (gender) => set(() => ({ gender: gender })),
// 	updateDate: (date) => set(() => ({ date: date })),
// 	updateNumber: (number) => set(() => ({ number: number })),
// 	updateImage: (image) => set(() => ({ image: image })),
// 	updateIsComplete: (isComplete) => set(() => ({ isComplete: isComplete })),
// }),
// 	{
// 		name: 'data-storage',
// 	},

// ))

// export default useDataStore;

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const useUserStore = create(
	persist(
		(set) => ({
			user: {
				id: '',
				username: '',
				email: '',
				role: '',
				gauth: false,
				firstname: '',
				lastname: '',
				gender: '',
				date: '',
				number: '',
				image: '',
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