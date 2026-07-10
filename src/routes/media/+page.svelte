<script lang="ts">
    import { onMount } from "svelte";
    import { 
        imageStore,
        gotoPage,
    } from "../../store/images";
    import Sidebar from "../../components/Sidebar.svelte";
    import Main from "../../components/Main.svelte";
    import ImageUploader from "../../components/Media/imageUploader.svelte";
    import {
        ImagePlus
    } from "@lucide/svelte";

    $: images = $imageStore.images;
    $: currentPage = $imageStore.currentPage;
    $: totalPages = $imageStore.totalPages;
    $: total_images = $imageStore.total_images;
    
    let api_url = import.meta.env.VITE_API_URL;

    let search = "";
    let debounceTimeout: ReturnType<typeof setTimeout>;

    let isImageUploaderOpen = false;
    let showToast = false;
    let toastMessage = '';
    let toastTimeout: ReturnType<typeof setTimeout>;

    $: {
        if (debounceTimeout) clearTimeout(debounceTimeout);
        debounceTimeout = setTimeout(() => {
            gotoPage(1, search);
        }, 400);
    }

    onMount(async () => {
        gotoPage(1, search);
    });
</script>

<Sidebar />
<Main>
    <div class="p-6">
        <h1 class="text-3xl font-bold mb-6">Media</h1>

        <!-- Search Bar -->
        <div class="flex flex-row justify-between items-center bg-white rounded-lg shadow-md p-6 mb-6">
                <div class="inline-flex flex-row items-center gap-2">
                    <label for="search" class="block text-sm font-medium text-gray-700 mb-1">Search</label>
                    <input
                        id="search"
                        type="text"
                        bind:value={search}
                        placeholder="Search photos..."
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
            <div>
                <button 
                    on:click={() => isImageUploaderOpen = true}
                    class="bg-green-700 text-white px-4 py-2 rounded-md hover:bg-green-500 hover:cursor-pointer">
                    <ImagePlus class="w-4 h-4 mr-1 inline-block" />
                    Upload Image
                </button>
            </div>
        </div>

        <!-- Results Count -->
        <div class="mb-4">
            <p class="text-gray-600">
                Showing <span class="font-medium">{(currentPage - 1) * totalPages + 1}</span> to <span class="font-medium">{images.length}</span> of{' '}
                <span class="font-medium">{total_images}</span> images
            </p>
        </div>

        <!-- Photo Cards -->
        <div class="bg-white rounded-lg shadow-md p-6 mb-6">
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {#each images as photo}
                    <div class="bg-gray-50 rounded-lg shadow flex flex-col items-center p-4 hover:shadow-lg transition-shadow duration-200">
                        <img src={`${api_url}/storage/${photo.path}`} alt={photo.alt_text} class="w-full h-40 object-contain rounded mb-2 border border-gray-200" />
                        <div class="font-medium text-center truncate w-full" title={photo.alt_text}>{photo.alt_text}</div>
                    </div>
                {/each}
                {#if images.length === 0}
                    <div class="col-span-full text-center py-12">
                        <div class="text-gray-500">
                            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.467-.881-6.077-2.33M3 13.024A7.979 7.979 0 003 10a8.002 8.002 0 0116 0c0 1.005-.195 1.964-.552 2.852"></path>
                            </svg>
                            <h3 class="mt-2 text-sm font-medium text-gray-900">No photos found</h3>
                            <p class="mt-1 text-sm text-gray-500">Try adjusting your search.</p>
                        </div>
                    </div>
                {/if}
            </div>
        </div>

        <!-- Pagination -->
        {#if totalPages > 1}
            <div class="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 mt-6 rounded-lg shadow-md">
                <div class="flex-1 flex justify-between sm:hidden">
                    <button
                        on:click={() => gotoPage(currentPage - 1, search)}
                        disabled={currentPage === 1}
                        class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Previous
                    </button>
                    <button
                        on:click={() => gotoPage(currentPage + 1, search)}
                        disabled={currentPage === totalPages}
                        class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next
                    </button>
                </div>
                <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                        <p class="text-sm text-gray-700">
                            Showing <span class="font-medium">{(currentPage - 1) * totalPages + 1}</span> to <span class="font-medium">{ images.length }</span> of{' '}
                            <span class="font-medium">{total_images}</span> images
                        </p>
                    </div>
                    <div>
                        <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                            <!-- Previous Button -->
                            <button
                                on:click={() => gotoPage(currentPage - 1, search)}
                                disabled={currentPage === 1}
                                class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span class="sr-only">Previous</span>
                                <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                    <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
                                </svg>
                            </button>

                            <!-- Page Numbers -->
                            {#each Array(totalPages).fill(0) as _, i}
                                {@const pageNum = i + 1}
                                {#if pageNum === 1 || pageNum === totalPages || (pageNum >= currentPage - 2 && pageNum <= currentPage + 2)}
                                    <button
                                        on:click={() => gotoPage(pageNum, search)}
                                        class="relative inline-flex items-center px-4 py-2 border text-sm font-medium
                                            {pageNum === currentPage 
                                                ? 'z-10 bg-blue-50 border-blue-500 text-blue-600' 
                                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'}"
                                    >
                                        {pageNum}
                                    </button>
                                {:else if pageNum === currentPage - 3 || pageNum === currentPage + 3}
                                    <span class="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                                        ...
                                    </span>
                                {/if}
                            {/each}

                            <!-- Next Button -->
                            <button
                                on:click={() => gotoPage(currentPage + 1, search)}
                                disabled={currentPage === totalPages}
                                class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span class="sr-only">Next</span>
                                <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                    <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
                                </svg>
                            </button>
                        </nav>
                    </div>
                </div>
            </div>
        {/if}
    </div>
    
    <ImageUploader
        isImageUploaderOpen={isImageUploaderOpen}
        on:close={() => isImageUploaderOpen = false}
        on:uploaded={() => {
            isImageUploaderOpen = false;
            toastMessage = 'Image uploaded successfully!';
            showToast = true;
            gotoPage(currentPage, search);
            if (toastTimeout) clearTimeout(toastTimeout);
            toastTimeout = setTimeout(() => showToast = false, 3000);
        }}
    />

    {#if showToast}
        <div class="fixed top-6 right-6 z-50 bg-green-600 text-white px-4 py-2 rounded shadow-lg animate-fade-in">
            {toastMessage}
        </div>
    {/if}
</Main>
