<script lang="ts">
    import { createEventDispatcher, onMount } from "svelte";
    import { imageStore, gotoPage } from "../../store/images";
    import type { Question } from "$lib/helpers/question";
    import type { Answer } from "$lib/helpers/answer";
    import { updateQuestion } from "../../store/question";

    export let isUpdateQuestionModalOpen: boolean;
    export let selectedQuestion: Question | null = null;

    let question_text = '';
    let question_content = '';
    let difficulty = 'easy';
    let image_id = 0;
    let solution_image_id = 0;

    // Loading state for update
    let isUpdating = false;

    // Answer management state
    let answers: Answer[] = [];

    // Image selector state
    let showQuestionImageSelector = false;
    let showSolutionImageSelector = false;
    let selectedQuestionImage: any = null;
    let selectedSolutionImage: any = null;
    let loadingImages = false;
    let imageLoadErrors = new Set();

    $: images = $imageStore.images;
    $: currentPage = $imageStore.currentPage;
    $: totalPages = $imageStore.totalPages;
    $: total_images = $imageStore.total_images;

    $: question_text = selectedQuestion ? selectedQuestion.question_text : '';
    $: question_content = selectedQuestion ? selectedQuestion.question_content : '';
    $: difficulty = selectedQuestion ? selectedQuestion.difficulty : 'easy';
    $: image_id = selectedQuestion ? (selectedQuestion.image?.id || 0) : 0;
    $: solution_image_id = selectedQuestion ? (selectedQuestion.solution_image?.id || 0) : 0;
    $: answers = selectedQuestion ? selectedQuestion.answers || [] : [];

    $: console.log('selectedQuestion', selectedQuestion);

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
        question_text = selectedQuestion ? selectedQuestion.question_text : '';
        question_content = selectedQuestion ? selectedQuestion.question_content : '';
        difficulty = selectedQuestion ? selectedQuestion.difficulty : 'easy';
        image_id = selectedQuestion ? (selectedQuestion.image?.id || 0) : 0;
        solution_image_id = selectedQuestion ? (selectedQuestion.solution_image?.id || 0) : 0;
        answers = selectedQuestion ? selectedQuestion.answers || [] : [];

        // Set the selected images for display
        if (selectedQuestion?.image) {
            selectedQuestionImage = selectedQuestion.image;
        }
        if (selectedQuestion?.solution_image) {
            selectedSolutionImage = selectedQuestion.solution_image;
        }

        if (isUpdateQuestionModalOpen) {
            loadingImages = true;
            try {
                await gotoPage(1, '');
            } finally {
                loadingImages = false;
            }
        }
    });

    // Watch for modal state changes and reload images
    $: if (isUpdateQuestionModalOpen && images.length === 0) {
        loadingImages = true;
        gotoPage(1, '').finally(() => {
            loadingImages = false;
        });
    }

    function selectQuestionImage(image: any) {
        selectedQuestionImage = image;
        image_id = image.id;
        showQuestionImageSelector = false;
    }

    function selectSolutionImage(image: any) {
        selectedSolutionImage = image;
        solution_image_id = image.id;
        showSolutionImageSelector = false;
    }

    // Answer management functions
    function updateAnswerText(index: number, text: string) {
        answers[index].answer_text = text;
        answers = answers; // Trigger reactivity
    }

    function toggleAnswerCorrect(index: number) {
        answers[index].is_correct = answers[index].is_correct === 1 ? 0 : 1;
        answers = answers; // Trigger reactivity
    }

    async function updateQuestionHandler() {
        if (!selectedQuestion) {
            console.error('No question selected for update');
            dispatch('questionUpdated', {
                message: 'No question selected for update',
                type: 'error'
            });
            return;
        }

        // Validate required fields
        if (!question_text.trim()) {
            dispatch('questionUpdated', {
                message: 'Question text is required',
                type: 'error'
            });
            return;
        }

        if (!question_content.trim()) {
            dispatch('questionUpdated', {
                message: 'Question content is required',
                type: 'error'
            });
            return;
        }

        isUpdating = true;
        
        try {
            const updatePayload = {
                ...selectedQuestion,
                question_text: question_text.trim(),
                question_content: question_content.trim(),
                difficulty,
                image_id: image_id || null,
                solution_image_id: solution_image_id || null,
                answers: answers
            };

            console.log('Updating question with payload:', updatePayload);
            
            const response = await updateQuestion(updatePayload);
            
            console.log('Question updated successfully:', response);
            
            // Close modal after successful update
            setTimeout(() => {
                closeModal();
                // Emit refresh event to parent component with success message
                dispatch('questionUpdated', {
                    message: 'Question updated successfully!',
                    type: 'success'
                });
            }, 500);

        } catch (error) {
            console.error('Error updating question:', {
                error,
                questionId: selectedQuestion.id,
                payload: {
                    questionText,
                    question_content,
                    difficulty,
                    image_id,
                    solution_image_id,
                    answers
                },
                timestamp: new Date().toISOString()
            });

            // Show user-friendly error message
            let errorMessage = 'Failed to update question. Please try again.';
            
            if (error instanceof Error) {
                errorMessage = error.message;
            } else if (typeof error === 'object' && error !== null && 'response' in error) {
                const axiosError = error as any;
                if (axiosError.response?.data?.message) {
                    errorMessage = axiosError.response.data.message;
                }
            }
            
            // Emit error event to parent component
            dispatch('questionUpdated', {
                message: errorMessage,
                type: 'error'
            });
        } finally {
            isUpdating = false;
        }
    }
</script>

{#if isUpdateQuestionModalOpen}
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-white rounded-lg shadow-lg w-11/12 md:w-3/4 lg:w-2/3 xl:w-1/2 p-6 relative max-h-[90vh] overflow-y-auto">
            <button class="absolute top-2 right-2 text-gray-600 hover:text-gray-800" on:click={closeModal} aria-label="Close modal">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
            <h2 class="text-xl font-semibold mb-4">Update Question</h2>
            <form class="space-y-4" on:submit|preventDefault={() => { updateQuestionHandler(); }}>
                <div class="mb-4">
                    <label class="block text-gray-700 mb-2" for="questionText">Question Text</label>
                    <textarea id="questionText" bind:value={question_text} class="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600" rows="4"></textarea>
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

                <!-- Answers Section -->
                <div class="mb-4">
                    <div class="mb-3">
                        <label class="block text-gray-700 font-medium">Answers</label>
                    </div>
                    
                    {#if answers.length === 0}
                        <div class="text-gray-500 text-center py-4 border-2 border-dashed border-gray-300 rounded-lg">
                            No answers available for this question.
                        </div>
                    {:else}
                        <div class="space-y-3">
                            {#each answers as answer, index}
                                <div class="flex items-center space-x-3 p-3 border rounded-lg {answer.is_correct === 1 ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}">
                                    <!-- Correct Answer Checkbox -->
                                    <div class="flex items-center">
                                        <input 
                                            type="checkbox" 
                                            checked={answer.is_correct === 1}
                                            on:change={() => toggleAnswerCorrect(index)}
                                            class="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                        />
                                        <label class="ml-2 text-sm text-gray-700">Correct</label>
                                    </div>
                                    
                                    <!-- Answer Text Input -->
                                    <div class="flex-1">
                                        <input 
                                            type="text" 
                                            bind:value={answer.answer_text}
                                            on:input={(e) => updateAnswerText(index, (e.target as HTMLInputElement).value)}
                                            placeholder="Enter answer text..."
                                            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent"
                                        />
                                    </div>
                                </div>
                            {/each}
                        </div>
                        
                        <!-- Answer Summary -->
                        <div class="mt-2 text-sm text-gray-600">
                            Total answers: {answers.length} | 
                            Correct answers: {answers.filter(a => a.is_correct === 1).length}
                        </div>
                    {/if}
                </div>

                <div class="flex justify-end space-x-3">
                    <button 
                        type="button" 
                        on:click={closeModal}
                        class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500"
                        disabled={isUpdating}
                    >
                        Cancel
                    </button>
                    <button 
                        type="submit" 
                        class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                        disabled={isUpdating}
                    >
                        {#if isUpdating}
                            <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Updating...
                        {:else}
                            Update Question
                        {/if}
                    </button>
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