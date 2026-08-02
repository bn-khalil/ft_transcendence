import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type State = {
	username: string
	email: string
	role: string
	gauth: string
	firstname: string
	lastname: string
	gender: string
	date: string
	number: string
	image: string
}

type Action = {
	updateUsername: (username: State['username']) => void
	updateEmail: (email: State['email']) => void
	updateRole: (role: State['role']) => void
	updateGauth: (gauth: State['gauth']) => void
	updateFirstname: (firstname: State['firstname']) => void
	updateLastname: (lastname: State['lastname']) => void
	updateGender: (gender: State['gender']) => void
	updateDate: (date: State['date']) => void
	updateNumber: (number: State['number']) => void
	updateImage: (image: State['image']) => void
}

const useDataStore = create<State & Action>()(persist((set) => ({
	username: '',
	email: '',
	role: '',
	gauth: '',
	firstname: '',
	lastname: '',
	gender: '',
	date: '',
	number: '',
	image: '',
	updateUsername: (username) => set(() => ({ username: username })),
	updateEmail: (email) => set(() => ({ email: email })),
	updateRole: (role) => set(() => ({ role: role })),
	updateGauth: (gauth) => set(() => ({ gauth: gauth })),
	updateFirstname: (firstname) => set(() => ({ firstname: firstname })),
	updateLastname: (lastname) => set(() => ({ lastname: lastname })),
	updateGender: (gender) => set(() => ({ gender: gender })),
	updateDate: (date) => set(() => ({ date: date })),
	updateNumber: (number) => set(() => ({ number: number })),
	updateImage: (image) => set(() => ({ image: image })),
}),
	{
		name: 'data-storage',
	},

))

export default useDataStore;