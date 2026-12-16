"use server"

import { APIEndpoint } from "@/lib/api/api-endpoints";
import { locations, validId } from "@/lib/api/news-data";
import { cache } from "react";
import { apiRequest, ApiInvalidResponseError, isApiNotFoundError } from "@/lib/api/client";

/** ============================================================================
 * Upazila APIs
 * ============================================================================*/

/** 
 * Fetch Upazilas by district id with included relations 
 * 
 * @param districtId - The id of the district to fetch
 * @returns The upazila data or an empty array in case of an error
 */
export const getUpazilasByDistrictIdAction = async (districtId: number) => {
    try {
        const apiResponse = await apiRequest({
            url: APIEndpoint.upazila.getAll(districtId),
            method: "GET",
        });

        return locations(apiResponse.data);

    } catch (err) {
        console.error("Error fetching upazilas by district id:", err);
        return [];
    }
};

/**
 * Fetch a upazila by district slug and upazila slug with included relations
 *
 * @param districtSlug - The slug of the district
 * @param upazilaSlug - The slug of the upazila to fetch
 * @param include - Optional comma-separated list of relations to include. e.g. 'district,division,contents'
 * @returns The upazila data or null in case of an error
 */
export const getUpazilaByDistrictAndUpazilaSlugAction = cache(async (districtSlug: string, upazilaSlug: string, include?: string) => {
    try {
        const apiResponse = await apiRequest({
            url: APIEndpoint.upazila.getByDistrictSlugAndUpazilaSlug(districtSlug, upazilaSlug, include),
            method: "GET",
        });

        const data = apiResponse.data;
        if (!validId(data?.id) || (include && (!validId(data.district?.id) || !data.division))) {
            throw new ApiInvalidResponseError();
        }
        return data;

    } catch (err) {
        if (isApiNotFoundError(err)) return null;
        throw err;
    }
});

/**
 * Fetch a upazila by upazila slug with included relations
 *
 * @param slug - The slug of the upazila to fetch
 * @param include - Optional comma-separated list of relations to include. e.g. 'district,division,contents'
 * @returns The upazila data or an empty array in case of an error
 */
export const getUpazilaBySlugAction = async (slug: string, include?: string) => {
    try {
        const apiResponse = await apiRequest({
            url: APIEndpoint.upazila.getBySlug(slug, include),
            method: "GET",
        });

        return apiResponse.data || null;

    } catch (err) {
        console.error("Error fetching upazila by slug:", err);
        return null;
    }
};