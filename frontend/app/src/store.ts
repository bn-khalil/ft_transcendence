import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'


// date
// email
// firstName
// fullName
// gender
// id
// image
// lastName
// number
// password
// role

type State = {
	email: string
	image: string
}

type Action = {
	updateEmail: (email: State['email']) => void
	updateImage: (image: State['image']) => void
}

// Create your store, which includes both state and (optionally) actions
const useDataStore = create<State & Action>()(persist((set) => ({
	email: '',
	image: '',
	updateEmail: (email) => set(() => ({ email: email })),
	updateImage: (image) => set(() => ({ image: image })),
}),
	{
		name: 'data-storage', // name of the item in the storage (must be unique)
		// storage: createJSONStorage(() => sessionStorage), // (optional) by default, 'localStorage' is used
	},

))

export default useDataStore;