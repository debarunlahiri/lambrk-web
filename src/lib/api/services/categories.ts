import { API_BASE, fetchJson } from "../client";
import type { Category, PaginatedCategories } from "../types/category";

export async function listCategories(page = 0, size = 20): Promise<PaginatedCategories> {
  return fetchJson<PaginatedCategories>(
    `${API_BASE}/api/categories?page=${page}&size=${size}`
  );
}

export async function getCategoryById(id: string): Promise<Category> {
  return fetchJson<Category>(`${API_BASE}/api/categories/${id}`);
}

export async function getCategoryBySlug(slug: string): Promise<Category> {
  return fetchJson<Category>(`${API_BASE}/api/categories/slug/${slug}`);
}
