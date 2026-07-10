<script lang="ts">
    import { createEventDispatcher, onMount } from "svelte";
    import { imageStore, gotoPage } from "../../store/images";

    export let isAddQuestionModalOpen: boolean;

    let questionText = '';
    let question_content = '';
    let difficulty = 'easy';
    let image_id = 0;
    let solution_image_id = 0;

    // Image selector state
    let showQuestionImageSelector = false;
    let showSolutionImageSelector = false;
    let selectedQuestionImage = null;
    let selectedSolutionImage = null;
    let loadingImages = false;
    let imageLoadErrors = new Set();

    $: images = $imageStore.images;
    $: currentPage = $imageStore.currentPage;
    $: totalPages = $imageStore.totalPages;
    $: total_images = $imageStore.total_images;

    const api_url = `${import.meta.env.VITE_API_URL}`;

    // Handle image load errors
    function handleImageError(imageId: number) {
        imageLoadErrors.add(imageId);
        imageLoadErrors = imageLoadErrors; // Trigger reactivity
    }

    function handleImageLoad(imageId: number) {
        imageLoadErrors.delete(imageId);
        imageLoadErrors = imageLoadErrors; // Trigger reactivity
    }

    const dispatch = createEventDispatcher();
    const closeModal = () => {
        dispatch('close');
    };

    onMount(async () => {
        if (isAddQuestionModalOpen) {
            loadingImages = true;
            try {
                await gotoPage(1, '');
            } finally {
                loadingImages = false;
            }
        }
    });

    // Watch for modal state changes and reload images
    $: if (isAddQuestionModalOpen && images.length === 0) {
        loadingImages = true;
        gotoPage(1, '').finally(() => {
            loadingImages = false;
        });
    }

    function selectQuestionImage(image) {
        selectedQuestionImage = image;
        image_id = image.id;
        showQuestionImageSelector = false;
    }

    function selectSolutionImage(image) {
        selectedSolutionImage = image;
        solution_image_id = image.id;
        showSolutionImageSelector = false;
    }

    async function addQuestion() {
        // Implement the logic to add the question
        // You can use fetch or any other method to send the data to your backend
        console.log({
            questionText,
            question_content,
            difficulty,
            image_id,
            solution_image_id
        });
    }
</script>

{#if isAddQuestionModalOpen}
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-lg shadow-lg w-11/12 md:w-3/4 lg:w-2/3 xl:w-1/2 p-6 relative max-h-[90vh] overflow-y-auto">
            <button class="absolute top-2 right-2 text-gray-600 hover:text-gray-800" on:click={closeModal}>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
            <h2 class="text-xl font-semibold mb-4">Add New Question</h2>
            <form class="space-y-4" on:submit|preventDefault={() => { addQuestion(); }}>
                <div class="mb-4">
                    <label class="block text-gray-700 mb-2" for="questionText">Question Text</label>
                    <textarea id="questionText" bind:value={questionText} class="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600" rows="4"></textarea>
                </div>
                <div class="mb-4">
                    <label class="block text-gray-700 mb-2" for="questionText">Question Content</label>
                    <input type="text" id="question_content" bind:value={question_content} class="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600" />
                </div>
                <div class="mb-4"> 
                    <label class="block text-gray-700 mb-2" for="difficulty">Difficulty</label>
                    <select id="difficulty" bind:value={difficulty} class="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600">
                        <option value="easy">Easy</option>
                        <option value="medium">Medium</option>
                        <option value="hard">Hard</option>
                    </select>   
                </div>

                <!-- Question Image Selector -->
                <div class="mb-4">
                    <label class="block text-gray-700 mb-2">Question Image</label>
                    <div class="border-2 border-dashed border-gray-300 rounded-lg p-4">
                        {#if selectedQuestionImage}
                            <div class="flex items-center space-x-4">
                                {#if imageLoadErrors.has(selectedQuestionImage.id)}
                                    <div class="w-20 h-20 bg-gray-200 rounded flex items-center justify-center">
                                        <svg class="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.232 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                        </svg>
                                    </div>
                                {:else}
                                    <img 
                                        src={`${api_url}/storage/${selectedQuestionImage.path}`} 
                                        alt={selectedQuestionImage.alt_text} 
                                        class="w-20 h-20 object-cover rounded"
                                        on:error={() => handleImageError(selectedQuestionImage.id)}
                                        on:load={() => handleImageLoad(selectedQuestionImage.id)}
                                    />
                                {/if}
                                <div>
                                    <p class="text-sm font-medium">{selectedQuestionImage.alt_text}</p>
                                    <button type="button" on:click={() => showQuestionImageSelector = true} class="text-blue-600 hover:text-blue-800 text-sm">Change Image</button>
                                </div>
                            </div>
                        {:else}
                            <button type="button" on:click={() => showQuestionImageSelector = true} class="w-full text-center text-gray-500 hover:text-gray-700">
                                <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <p class="mt-1 text-sm">Click to select question image</p>
                            </button>
                        {/if}
                    </div>
                </div>

                <!-- Solution Image Selector -->
                <div class="mb-4">
                    <label class="block text-gray-700 mb-2">Solution Image</label>
                    <div class="border-2 border-dashed border-gray-300 rounded-lg p-4">
                        {#if selectedSolutionImage}
                            <div class="flex items-center space-x-4">
                                {#if imageLoadErrors.has(selectedSolutionImage.id)}
                                    <div class="w-20 h-20 bg-gray-200 rounded flex items-center justify-center">
                                        <svg class="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.232 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                        </svg>
                                    </div>
                                {:else}
                                    <img 
                                        src={`${api_url}/storage/${selectedSolutionImage.path}`} 
                                        alt={selectedSolutionImage.alt_text} 
                                        class="w-20 h-20 object-cover rounded"
                                        on:error={() => handleImageError(selectedSolutionImage.id)}
                                        on:load={() => handleImageLoad(selectedSolutionImage.id)}
                                    />
                                {/if}
                                <div>
                                    <p class="text-sm font-medium">{selectedSolutionImage.alt_text}</p>
                                    <button type="button" on:click={() => showSolutionImageSelector = true} class="text-blue-600 hover:text-blue-800 text-sm">Change Image</button>
                                </div>
                            </div>
                        {:else}
                            <button type="button" on:click={() => showSolutionImageSelector = true} class="w-full text-center text-gray-500 hover:text-gray-700">
                                <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                                <p class="mt-1 text-sm">Click to select solution image</p>
                            </button>
                        {/if}
                    </div>
                </div>

                <div class="flex justify-end">
                    <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">Add Question</button>
                </div>
            </form>
        </div>  
    </div>

    <!-- Question Image Selector Modal -->
    {#if showQuestionImageSelector}
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
            <div class="bg-white rounded-lg shadow-lg w-11/12 md:w-3/4 lg:w-2/3 xl:w-1/2 p-6 relative max-h-[80vh] overflow-y-auto">
                <button class="absolute top-2 right-2 text-gray-600 hover:text-gray-800" on:click={() => showQuestionImageSelector = false}>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                <h3 class="text-lg font-semibold mb-4">Select Question Image</h3>
                
                <!-- Loading state -->
                {#if loadingImages}
                    <div class="flex justify-center items-center py-8">
                        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <span class="ml-2 text-gray-600">Loading images...</span>
                    </div>
                {:else}
                    <!-- Image Grid -->
                    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-4">
                        {#each images as image}
                            <div class="cursor-pointer hover:shadow-lg transition-shadow" on:click={() => selectQuestionImage(image)}>
                                {#if imageLoadErrors.has(image.id)}
                                    <!-- Error state -->
                                    <div class="w-full h-24 bg-gray-200 rounded border flex items-center justify-center">
                                        <div class="text-center">
                                            <svg class="mx-auto h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.232 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                            </svg>
                                            <p class="text-xs text-gray-500 mt-1">Failed to load</p>
                                        </div>
                                    </div>
                                {:else}
                                    <!-- Loading placeholder -->
                                    <div class="relative">
                                        <img 
                                            src={`${api_url}/storage/${image.path}`} 
                                            alt={image.alt_text} 
                                            class="w-full h-24 object-cover rounded border"
                                            on:error={() => handleImageError(image.id)}
                                            on:load={() => handleImageLoad(image.id)}
                                            loading="lazy"
                                        />
                                    </div>
                                {/if}
                                <p class="text-xs text-center mt-1 truncate">{image.alt_text}</p>
                            </div>
                        {/each}
                    </div>
                {/if}

                <!-- Pagination -->
                {#if totalPages > 1}
                    <div class="flex items-center justify-between border-t pt-4">
                        <div>
                            <p class="text-sm text-gray-700">
                                Showing <span class="font-medium">{(currentPage - 1) * 20 + 1}</span> to 
                                <span class="font-medium">{Math.min(currentPage * 20, total_images)}</span> of{' '}
                                <span class="font-medium">{total_images}</span> images
                            </p>
                        </div>
                        <div>
                            <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                <!-- Previous Button -->
                                <button
                                    on:click={() => {
                                        loadingImages = true;
                                        imageLoadErrors.clear();
                                        gotoPage(currentPage - 1, '').finally(() => {
                                            loadingImages = false;
                                        });
                                    }}
                                    disabled={currentPage === 1 || loadingImages}
                                    class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
                                    </svg>
                                </button>

                                <!-- Page Numbers -->
                                {#each Array(Math.min(5, totalPages)).fill(0) as _, i}
                                    {@const pageNum = Math.max(1, currentPage - 2) + i}
                                    {#if pageNum <= totalPages}
                                        <button
                                            on:click={() => {
                                                loadingImages = true;
                                                imageLoadErrors.clear();
                                                gotoPage(pageNum, '').finally(() => {
                                                    loadingImages = false;
                                                });
                                            }}
                                            disabled={loadingImages}
                                            class="relative inline-flex items-center px-4 py-2 border text-sm font-medium
                                                {pageNum === currentPage 
                                                    ? 'z-10 bg-blue-50 border-blue-500 text-blue-600' 
                                                    : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'}"
                                        >
                                            {pageNum}
                                        </button>
                                    {/if}
                                {/each}

                                <!-- Next Button -->
                                <button
                                    on:click={() => {
                                        loadingImages = true;
                                        imageLoadErrors.clear();
                                        gotoPage(currentPage + 1, '').finally(() => {
                                            loadingImages = false;
                                        });
                                    }}
                                    disabled={currentPage === totalPages || loadingImages}
                                    class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
                                    </svg>
                                </button>
                            </nav>
                        </div>
                    </div>
                {/if}
            </div>
        </div>
    {/if}

    <!-- Solution Image Selector Modal -->
    {#if showSolutionImageSelector}
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
            <div class="bg-white rounded-lg shadow-lg w-11/12 md:w-3/4 lg:w-2/3 xl:w-1/2 p-6 relative max-h-[80vh] overflow-y-auto">
                <button class="absolute top-2 right-2 text-gray-600 hover:text-gray-800" on:click={() => showSolutionImageSelector = false}>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
                <h3 class="text-lg font-semibold mb-4">Select Solution Image</h3>
                
                <!-- Loading state -->
                {#if loadingImages}
                    <div class="flex justify-center items-center py-8">
                        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        <span class="ml-2 text-gray-600">Loading images...</span>
                    </div>
                {:else}
                    <!-- Image Grid -->
                    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 mb-4">
                        {#each images as image}
                            <div class="cursor-pointer hover:shadow-lg transition-shadow" on:click={() => selectSolutionImage(image)}>
                                {#if imageLoadErrors.has(image.id)}
                                    <!-- Error state -->
                                    <div class="w-full h-24 bg-gray-200 rounded border flex items-center justify-center">
                                        <div class="text-center">
                                            <svg class="mx-auto h-6 w-6 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.232 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                            </svg>
                                            <p class="text-xs text-gray-500 mt-1">Failed to load</p>
                                        </div>
                                    </div>
                                {:else}
                                    <!-- Loading placeholder -->
                                    <div class="relative">
                                        <img 
                                            src={`${api_url}/storage/${image.path}`} 
                                            alt={image.alt_text} 
                                            class="w-full h-24 object-cover rounded border"
                                            on:error={() => handleImageError(image.id)}
                                            on:load={() => handleImageLoad(image.id)}
                                            loading="lazy"
                                        />
                                    </div>
                                {/if}
                                <p class="text-xs text-center mt-1 truncate">{image.alt_text}</p>
                            </div>
                        {/each}
                    </div>
                {/if}

                <!-- Pagination -->
                {#if totalPages > 1}
                    <div class="flex items-center justify-between border-t pt-4">
                        <div>
                            <p class="text-sm text-gray-700">
                                Showing <span class="font-medium">{(currentPage - 1) * 20 + 1}</span> to 
                                <span class="font-medium">{Math.min(currentPage * 20, total_images)}</span> of{' '}
                                <span class="font-medium">{total_images}</span> images
                            </p>
                        </div>
                        <div>
                            <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                                <!-- Previous Button -->
                                <button
                                    on:click={() => {
                                        loadingImages = true;
                                        imageLoadErrors.clear();
                                        gotoPage(currentPage - 1, '').finally(() => {
                                            loadingImages = false;
                                        });
                                    }}
                                    disabled={currentPage === 1 || loadingImages}
                                    class="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fill-rule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clip-rule="evenodd" />
                                    </svg>
                                </button>

                                <!-- Page Numbers -->
                                {#each Array(Math.min(5, totalPages)).fill(0) as _, i}
                                    {@const pageNum = Math.max(1, currentPage - 2) + i}
                                    {#if pageNum <= totalPages}
                                        <button
                                            on:click={() => {
                                                loadingImages = true;
                                                imageLoadErrors.clear();
                                                gotoPage(pageNum, '').finally(() => {
                                                    loadingImages = false;
                                                });
                                            }}
                                            disabled={loadingImages}
                                            class="relative inline-flex items-center px-4 py-2 border text-sm font-medium
                                                {pageNum === currentPage 
                                                    ? 'z-10 bg-blue-50 border-blue-500 text-blue-600' 
                                                    : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'}"
                                        >
                                            {pageNum}
                                        </button>
                                    {/if}
                                {/each}

                                <!-- Next Button -->
                                <button
                                    on:click={() => {
                                        loadingImages = true;
                                        imageLoadErrors.clear();
                                        gotoPage(currentPage + 1, '').finally(() => {
                                            loadingImages = false;
                                        });
                                    }}
                                    disabled={currentPage === totalPages || loadingImages}
                                    class="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                                        <path fill-rule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clip-rule="evenodd" />
                                    </svg>
                                </button>
                            </nav>
                        </div>
                    </div>
                {/if}
            </div>
        </div>
    {/if}
{/if}