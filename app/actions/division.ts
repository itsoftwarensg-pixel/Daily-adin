"use server";

import { APIEndpoint } from "@/lib/api/api-endpoints";
import { locations, validId } from "@/lib/api/news-data";
import { apiRequest, ApiInvalidResponseError, isApiNotFoundError } from "@/lib/api/client";
import { cache } from "react";

/** ============================================================================
 * Division APIs
 * ============================================================================*/

/**
 * Fetch all divisions
 *
 * @returns The divisions data or an empty array in case of an error
 */
export const getAllDivisionsAction = async () => {
  try {
    const apiResponse = await apiRequest({
      url: APIEndpoint.division.getAll(),
      method: "GET",
      revalidate: 3600,
    });

    return locations(apiResponse.data);
  } catch (err) {
    console.error("Error fetching divisions:", err);
    return [];
  }
};

/**
 * Fetch a division by division slug with included relations
 *
 * @param slug - The slug of the division to fetch
 * @param include - Optional comma-separated list of relations to include. e.g. 'contents,disctricts'
 * @returns The division data or null in case of an error
 */
export const getDivisionBySlugAction = cache(
  async (slug: string, include?: string) => {
    try {
      const apiResponse = await apiRequest({
        url: APIEndpoint.division.getBySlug(slug, include),
        method: "GET",
      });

      const data = apiResponse.data;
      if (!validId(data?.id)) throw new ApiInvalidResponseError();
      return { ...data, districts: locations(data.districts) };
    } catch (err) {
      if (isApiNotFoundError(err)) return null;
      throw err;
    }
  }
);

/**
 * Fetches all districts that belong to a specific division.
 *
 * @param divisionId - The unique ID of the division for which districts will be retrieved
 * @returns A promise that resolves to an array of districts.
 *          Returns an empty array if the request fails.
 */
export const getDistrictByDivisionIdAction = async (divisionId: number) => {
  try {
    const apiResponse = await apiRequest({
      url: APIEndpoint.division.getDistrictByDivisionId(divisionId),
      method: "GET",
    });

    return locations(apiResponse.data);
  } catch (err) {
    console.error("Error fetching district by division id:", err);
    return [];
  }
};
