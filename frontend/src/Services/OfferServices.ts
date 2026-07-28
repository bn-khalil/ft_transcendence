import { apiClient } from "./api"
import type { searchQueries } from "./Types";


export const offersList = async (searchObject: searchQueries ) => {
    try {
        console.log(searchObject)
        const response = await apiClient.get("/offers",{params:{
            page: searchObject?.page,
            search: searchObject?.searchKey || undefined,
            categories: searchObject?.categories,
            jobType: searchObject?.jobType,
            userLon: searchObject.userLon,
            userLat: searchObject.userLat,
        }});
        console.log(response)
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}