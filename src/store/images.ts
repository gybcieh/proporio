import type { Image } from "$lib/helpers/image";
import axios from "axios";
import { writable } from "svelte/store";

export type ImageStore = {
    images: Image[];
    currentPage: number;
    totalPages: number;
    total_images: number;
}

export const imageStore = writable<ImageStore>({
    images: [],
    currentPage: 1,
    totalPages: 1,
    total_images: 0
});

export function setImages(images: Image[], page: number, totalPages:number, total_images:number) {
    imageStore.update(store => ({
        ...store,
        images,
        currentPage: page,
        totalPages,
        total_images,
    }));
}

export const fetchImages = async (search: string, page: number) => {
    const api_url = import.meta.env.VITE_API_URL;
    try {
        const response = await axios.get(`${api_url}/api/images`, {
            params: {
                search,
                page
            }
        });

        if (response.status === 200) {
            const data = response.data.data;
            const totalPages = response.data.total_pages;
            const total_images = response.data.total;
            setImages(data, page, totalPages, total_images);
            console.log("Fetched images:", data);
        }
    } catch (error) {
        console.error("Error fetching images:", error);
        throw error;
    }
};

export const gotoPage = async (page: number, search: string) => {
    return await fetchImages(search, page);
}

export const uploadImage = async(file: File, altText: string) => {
    const formData = new FormData();
    formData.append('image', file);
    formData.append('alt_text', altText);

    const response = await axios.post(`${import.meta.env.VITE_API_URL}/api/images`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });

    if (response.status === 200) {
        const data = response.data.data;
        setImages(data, 1, 1, data.length);
    }
};
