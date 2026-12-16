"use server";

import type { CategoryType } from "@/lib/types/category.page";
import { categoryData, rows, validId } from "@/lib/api/news-data";

import { isApiNotFoundError, apiRequest } from "@/lib/api/client";
import { APIEndpoint } from "@/lib/api/api-endpoints";

import { cache } from "react";

/** ============================================================================
 * Category related APIs
 * ============================================================================*/

/**
 * Fetch all categories
 *
 * @returns The categories data or an empty array in case of an error
 */
export const getAllCategoriesAction = async () => {
  try {
    const apiResponse = await apiRequest({
      url: APIEndpoint.category.getAll(),
      method: "GET",
    });

    return rows(apiResponse.data).filter((item): item is typeof item & CategoryType =>
      validId(item.id) && typeof item.name === "string"
    );
  } catch (err) {
    console.error("Error fetching categories:", err);
    return [];
  }
};

/**
 * Fetch a category by category id with included relations
 *
 * @param id - The id of the category to fetch
 * @param include - Optional comma-separated list of relations to include. e.g. 'position_contents,subcategories'
 * @returns The category data or null in case of an error
 */
export const getCategoryByIdAction = cache(
  async (id: number, include?: string) => {
    try {
      const apiResponse = await apiRequest({
        url: APIEndpoint.category.getById(id, include),
        timeoutMs: 4000,
        tags: ["news:lists"],
        method: "GET",
      });

      return categoryData(apiResponse.data);
    } catch (err) {
      if (isApiNotFoundError(err)) return null;
      throw err;
    }
  }
);

/**
 * Fetch a category by category slug with included relations
 *
 * @param slug - The slug of the category to fetch
 * @param include - Optional comma-separated list of relations to include. e.g. 'position_contents,subcategories'
 * @returns The category data or null in case of an error
 */
export const getCategoryBySlugAction = cache(
  async (slug: string, include?: string) => {
    try {
      const apiResponse = await apiRequest({
        url: APIEndpoint.category.getBySlug(slug, include),
        method: "GET",
        revalidate: 30,
        tags: ["news:lists"],
      });

      return categoryData(apiResponse.data);
    } catch (err) {
      // Only a confirmed 404 is a missing category. A timeout, 403, 429, or
      // 5xx must reach the error boundary rather than becoming a false 404.
      if (isApiNotFoundError(err)) return null;
      throw err;
    }
  }
);
