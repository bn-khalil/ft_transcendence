import { apiClient } from "./api"
import type { searchQueries } from "./Types";


export const offersList = async (searchObject: searchQueries ) => {
    console.log(searchObject);
    try {
        const response = await apiClient.get("/offers",{params:{
            page: searchObject?.page,
            search: searchObject?.searchKey || undefined,
            categories: searchObject?.categories,
            jobtypes: searchObject?.jobTypes,
            userLon: searchObject.userLon,
            userLat: searchObject.userLat,
        }});
        return response;
    } catch (error: any) {
        throw error.response?.data || "Internal Server Error"
    }
}