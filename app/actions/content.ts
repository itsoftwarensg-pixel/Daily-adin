"use server";

import { article, contentPage, restoreCategory, sections, validId } from "@/lib/api/news-data";
import { getCategoryByIdAction, getCategoryBySlugAction } from "./category";

import { APIEndpoint } from "@/lib/api/api-endpoints";
import { isApiNotFoundError, apiRequest } from "@/lib/api/client";
import { cache } from "react";

/** ============================================================================
 * Contents APIs
 * ============================================================================*/

/**
 * Fetch All Contents
 *
 * @param page - Optional page number for pagination
 * @param limit - Optional limit of items per page
 * @returns The all contents data
 */
export const getAllContentsAction = async (
  page?: number,
  limit?: number
) => {
  const apiResponse = await apiRequest({
    url: APIEndpoint.content.getAll(page, limit),
    method: "GET",
    tags: ["news:latest"],
  });

  return contentPage(apiResponse.data);
};

/**
 * Search contents by heading.
 *
 * @param heading - The search term to match against content headings
 * @param page - Optional page number for pagination
 * @param limit - Optional limit of items per page
 * @returns The paginated search data or null in case of an error
 */
export const searchContentsAction = async (
  heading: string,
  page?: number,
  limit?: number
) => {
  if (!heading.trim()) {
    return null;
  }

  const apiResponse = await apiRequest({
    url: APIEndpoint.content.search(heading, page, limit),
    method: "GET",
  });

  return apiResponse.data || null;
};

/**
 * Fetch Content details by content id with included relations
 *
 * @param id - The id of the content to fetch
 * @returns Validated article or null for an invalid ID or confirmed API 404.
 */
export const getContentByIdAction = cache(async (id: number, include?: string) => {
  if (!validId(id)) return null;
  try {
    const apiResponse = await apiRequest({
      url: `${APIEndpoint.content.getById(id, include)}&count_view=0`,
      method: "GET",
      tags: [`news:article:${id}`],
    });

    const content = await restoreCategory(
      apiResponse.data, id, getCategoryByIdAction, getCategoryBySlugAction
    );
    return article(content, id);
  } catch (err) {
    if (isApiNotFoundError(err)) return null;
    throw err;
  }
});

/**
 * Fetch Contents by category id with included relations
 *
 * @param id - The id of the category to fetch
 * @param page - Optional page number for pagination
 * @param limit - Optional limit of items per page
 * @returns The category data
 */
export const getContentsByCategoryIdAction = async (
  id: number,
  page?: number,
  limit?: number
) => {
  const apiResponse = await apiRequest({
    url: APIEndpoint.content.getByCategoryId(id, page, limit),
    tags: ["news:lists"],
    method: "GET",
  });

  return contentPage(apiResponse.data);
};

/**
 * Fetch Contents by sub-category id with included relations
 *
 * @param id - The id of the sub-category to fetch
 * @param page - Optional page number for pagination
 * @param limit - Optional limit of items per page
 * @returns The category data
 */
export const getContentsBySubCategoryIdAction = async (
  id: number,
  page?: number,
  limit?: number
) => {
  const apiResponse = await apiRequest({
    url: APIEndpoint.content.getBySubCategoryId(id, page, limit),
    tags: ["news:lists"],
    method: "GET",
  });

  return contentPage(apiResponse.data);
};

/**
 * Fetch Contents by division id with included relations
 *
 * @param id - The id of the division to fetch
 * @param page - Optional page number for pagination
 * @param limit - Optional limit of items per page
 * @returns The division data
 */
export const getContentsByDivisionIdAction = async (
  id: number,
  page?: number,
  limit?: number
) => {
  const apiResponse = await apiRequest({
    url: APIEndpoint.content.getByDivisionId(id, page, limit),
    tags: ["news:lists"],
    method: "GET",
  });

  return contentPage(apiResponse.data);
};

/**
 * Fetch Contents by district id with included relations
 *
 * @param id - The id of the district to fetch
 * @param page - Optional page number for pagination
 * @param limit - Optional limit of items per page
 * @returns The district data
 */
export const getContentsByDistrictIdAction = async (
  id: number,
  page?: number,
  limit?: number
) => {
  const apiResponse = await apiRequest({
    url: APIEndpoint.content.getByDistrictId(id, page, limit),
    tags: ["news:lists"],
    method: "GET",
  });

  return contentPage(apiResponse.data);
};

/**
 * Fetch Contents by upazila id with included relations
 *
 * @param id - The id of the upazila to fetch
 * @param page - Optional page number for pagination
 * @param limit - Optional limit of items per page
 * @returns The upazila data
 */
export const getContentsByUpazilaIdAction = async (
  id: number,
  page?: number,
  limit?: number
) => {
  const apiResponse = await apiRequest({
    url: APIEndpoint.content.getByUpazilaId(id, page, limit),
    tags: ["news:lists"],
    method: "GET",
  });

  return contentPage(apiResponse.data);
};

/**
 * Fetch Contents by topic/tag id
 *
 * @param id - The id of the topic to fetch
 * @param page - Optional page number for pagination
 * @param limit - Optional limit of items per page
 * @returns The topic content data
 */
export const getContentsByTopicIdAction = async (
  id: number,
  page?: number,
  limit?: number
) => {
  const apiResponse = await apiRequest({
    url: APIEndpoint.content.getByTopicId(id, page, limit),
    tags: ["news:lists"],
    method: "GET",
  });

  return contentPage(apiResponse.data);
};

/**
 * Fetch Contents by writer id
 *
 * @param id - The id of the writer to fetch
 * @param page - Optional page number for pagination
 * @param limit - Optional limit of items per page
 * @returns The writer content data
 */
export const getContentsByWriterIdAction = async (
  id: number,
  page?: number,
  limit?: number
) => {
  const apiResponse = await apiRequest({
    url: APIEndpoint.content.getByWriterId(id, page, limit),
    tags: ["news:lists"],
    method: "GET",
  });

  return contentPage(apiResponse.data);
};

/**
 * Fetch latest popular data
 *
 * @returns The content data
 */
export const getLastestPopularDataAction = async () => {
  try {
    const apiResponse = await apiRequest({
      url: APIEndpoint.content.getLatestPopular(),
      timeoutMs: 5000,
      tags: ["news:lists"],
      method: "GET",
    });

    return sections(apiResponse.data);
  } catch (err) {
    console.error("Error fetching latest popular data:", err);
    return [];
  }
};
