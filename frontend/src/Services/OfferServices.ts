import { apiClient } from "./api"
import type { searchQueries } from "./Types";


export const offersList = async (searchObject: searchQueries ) => {
    try {
        console.log(searchObject)
        const response = await apiClient.get("/offers",{params:{
            search: searchObject?.searchKey || undefined
        }});
        console.log(response)
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}