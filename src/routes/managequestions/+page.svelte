<script lang="ts">
    import Main from "../../components/Main.svelte";
    import Sidebar from "../../components/Sidebar.svelte";
    import { onMount } from "svelte";
    import { allQuestionsStore, fetchAllQuestions } from "../../store/question";
    import type { Question } from "../../lib/helpers/question";
    import type { Answer } from "../../lib/helpers/answer";
    import AddQuestionModal from "../../components/questions/addQuestionModal.svelte";
    import AddAnswerModal from "../../components/questions/addAnswerModal.svelte";
    import UpdateQuestionModal from "../../components/questions/updateQuestionModal.svelte";

    let allQuestions: Question[] = [];
    let answers: Answer[] = [];
    let totalPages = 1;
    let totalQuestions = 0;
    let currentPage = 1;
    let isAnswerModalOpen = false;
    let isAddQuestionModalOpen = false;
    let isAddAnswerModalOpen = false;
    let isUpdateQuestionModalOpen = false;
    let selectedQuestion: Question | null = null;

    // Toast notification state
    let showToast = false;
    let toastMessage = '';
    let toastType: 'success' | 'error' = 'success';
    let toastTimeout: ReturnType<typeof setTimeout>;

    $: allQuestions = $allQuestionsStore.questions;
    $: totalPages = $allQuestionsStore.totalPages;
    $: totalQuestions = $allQuestionsStore.totalQuestions;
    $: isLoading = $allQuestionsStore.isLoading;

    // Add debugging to see when store updates
    $: console.log('Store updated:', { 
        questionsCount: allQuestions?.length, 
        currentPage, 
        totalPages, 
        totalQuestions,
        storeQuestions: $allQuestionsStore.questions?.length 
    });

    // Filter and pagination state
    let itemsPerPage = 5;
    let searchTerm = '';
    let selectedDifficulty = 'all';
    let selectedType = 'all';
    let searchTimeout: number;

    async function goToPage(page: number) {
        console.log('Going to page:', page);
        currentPage = page;
        try {
            await fetchAllQuestions(
                searchTerm,
                selectedDifficulty,
                selectedType,
                page,
            );
            console.log('Fetch completed, new data:', $allQuestionsStore.questions?.length);
        } catch (error) {
            console.error('Error fetching questions:', error);
        }
    }

    async function handleSearch() {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(async () => {
            currentPage = 1;
            try {
                await fetchAllQuestions(searchTerm, selectedDifficulty, selectedType, currentPage);
            } catch (error) {
                console.error('Error in search:', error);
            }
        }, 300);
    }

    async function handleFilterChange() {
        currentPage = 1;
        try {
            await fetchAllQuestions(searchTerm, selectedDifficulty, selectedType, currentPage);
        } catch (error) {
            console.error('Error in filter change:', error);
        }
    }

    function clearFilters() {
        searchTerm = '';
        selectedDifficulty = 'all';
        selectedType = 'all';
        currentPage = 1;
        fetchAllQuestions('', 'all', 'all', 1);
    }

    function showToastNotification(message: string, type: 'success' | 'error' = 'success') {
        toastMessage = message;
        toastType = type;
        showToast = true;
        
        if (toastTimeout) clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => showToast = false, 3000);
    }

    onMount(() => {
        fetchAllQuestions(
            searchTerm,
            selectedDifficulty,
            selectedType,
            currentPage,
        );
    });
</script>

<Sidebar />
<Main>
    <div class="p-6">
        <h1 class="text-3xl font-bold mb-6">Manage Questions</h1>
        
        <!-- Filters Section -->
        <div class="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 class="text-xl font-semibold mb-4">Filters</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <!-- Search Input -->
                <div>
                    <label for="search" class="block text-sm font-medium text-gray-700 mb-1">Search</label>
                    <input
                        id="search"
                        type="text"
                        bind:value={searchTerm}
                        on:input={handleSearch}
                        placeholder="Search questions..."
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <!-- Difficulty Filter -->
                <div>
                    <label for="difficulty" class="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
                    <select
                        id="difficulty"
                        bind:value={selectedDifficulty}
                        on:change={handleFilterChange}
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">All Difficulties</option>
                        {#each ['practice', 'easy', 'medium', 'hard'] as difficulty}
                            <option value={difficulty}>{difficulty}</option>
                        {/each}
                    </select>
                </div>

                <!-- Type Filter -->
                <div>
                    <label for="type" class="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                        id="type"
                        bind:value={selectedType}
                        on:change={handleFilterChange}
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="all">All Types</option>
                        {#each ['multiple_choice', 'short_answer', 'multiple_answer'] as type}
                            <option value={type}>{type}</option>
                        {/each}
                    </select>
                </div>

                <!-- Clear Filters Button -->
                <div class="flex items-end">
                    <button
                        on:click={clearFilters}
                        class="w-full px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors duration-200"
                    >
                        Clear Filters
                    </button>
                </div>
                <div class="flex items-end">
                    <button
                        on:click={ () => isAddQuestionModalOpen = true }
                        class="w-full px-4 py-2 bg-emerald-500 text-white rounded-md hover:bg-gray-600 transition-colors duration-200"
                    >
                        Add Question
                    </button>
                </div>
            </div>
        </div>

        <!-- Results Count -->
        <!-- <div class="mb-4">
            <p class="text-gray-600">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredQuestions.length)} of {filteredQuestions.length} questions
            </p>
        </div> -->

        <!-- Questions Table -->
        {#if isLoading}
            <div class="bg-white rounded-lg shadow-md overflow-hidden">
                <div class="text-center py-12">
                    <div class="text-gray-500">Loading...</div>
                </div>
            </div>
        {:else if allQuestions && allQuestions.length > 0}
            <div class="bg-white rounded-lg shadow-md overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="min-w-full table-auto">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ordinal</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Question</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Difficulty</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white divide-y divide-gray-200">
                            {#each allQuestions as question (question.id)}
                                <tr class="hover:bg-gray-50">
                                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {question.id}
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {question.ordinal}
                                    </td>
                                    <td class="px-6 py-4 text-sm text-gray-900 max-w-xs">
                                        <div class="truncate" title={question.question_text}>
                                            {question.question_text}
                                        </div>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full
                                            {question.difficulty === 'easy' ? 'bg-green-100 text-green-800' : 
                                             question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' : 
                                             'bg-red-100 text-red-800'}">
                                            {question.difficulty}
                                        </span>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {question.type}
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        <!-- <button
                                            on:click={() => {
                                                answers = question.answers;
                                                isAnswerModalOpen = true;
                                            }}
                                            class="text-indigo-600 hover:text-indigo-900"
                                        >
                                            View Answers
                                        </button>
                                        <span class="mx-2 text-gray-400">| </span>
                                        <button
                                            on:click={() => {
                                                selectedQuestion = question;
                                                isAddAnswerModalOpen = true;
                                            }}
                                            class="text-indigo-600 hover:text-indigo-900"
                                        >
                                            Add Answer
                                        </button> -->
                                        <button
                                            on:click={() => {
                                                isUpdateQuestionModalOpen = true;
                                                selectedQuestion = question;
                                            }}
                                            class="text-indigo-600 hover:text-indigo-900 mr-4 hover:underline cursor-pointer"
                                        >
                                            Update Question
                                        </button>
                                    </td>
                                </tr>
                            {/each}
                        </tbody>
                    </table>
                </div>
            </div>
        {:else}
            <!-- Empty State -->
            <div class="bg-white rounded-lg shadow-md overflow-hidden">
                <div class="text-center py-12">
                    <div class="text-gray-500">
                        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.467-.881-6.077-2.33M3 13.024A7.979 7.979 0 003 10a8.002 8.002 0 0116 0c0 1.005-.195 1.964-.552 2.852"></path>
                        </svg>
                        <h3 class="mt-2 text-sm font-medium text-gray-900">No questions found</h3>
                        <p class="mt-1 text-sm text-gray-500">Try adjusting your search criteria or filters.</p>
                    </div>
                </div>
            </div>
        {/if}

        <!-- Pagination -->
        {#if totalPages > 1}
            <div class="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6 mt-6 rounded-lg shadow-md">
                <div class="flex-1 flex justify-between sm:hidden">
                    <button
                        on:click={() => goToPage(currentPage - 1)}
                        disabled={currentPage === 1}
                        class="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Previous
                    </button>
                    <button
                        on:click={() => goToPage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        class="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next
                    </button>
                </div>
                <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                        <p class="text-sm text-gray-700">
                            Showing <span class="font-medium">{((currentPage - 1) * itemsPerPage) + 1}</span> to <span class="font-medium">{Math.min(currentPage * itemsPerPage, totalQuestions)}</span> of{' '}
                            <span class="font-medium">{totalQuestions}</span> results
                        </p>
                    </div>
                    <div>
                        <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                            <!-- Previous Button -->
                            <button
                                on:click={() => goToPage(currentPage - 1)}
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
                                        on:click={() => goToPage(pageNum)}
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
                                on:click={() => goToPage(currentPage + 1)}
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
</Main>

{#if isAnswerModalOpen}
    <div class="fixed inset-0 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
            <!-- Modal Header -->
            <div class="flex items-center justify-between p-6 border-b border-gray-200">
                <h2 class="text-2xl font-bold text-gray-900">Question Answers</h2>
                <button
                    class="p-2 hover:bg-gray-100 rounded-full transition-colors duration-200"
                    on:click={() => isAnswerModalOpen = false}
                >
                    <svg class="h-6 w-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                </button>
            </div>
            
            <!-- Modal Body -->
            <div class="flex-1 overflow-hidden p-6">
                {#if answers && answers.length > 0}
                    <div class="space-y-3 max-h-full overflow-y-auto">
                        {#each answers as answer, index}
                            <div class="flex items-start space-x-3 p-4 rounded-lg border
                                {answer.is_correct 
                                    ? 'border-green-200 bg-green-50' 
                                    : 'border-gray-200 bg-gray-50'
                                } transition-all duration-200 hover:shadow-md"
                            >
                                <!-- Answer Number/Indicator -->
                                <!-- <div class="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold
                                    {answer.is_correct 
                                        ? 'bg-green-500 text-white' 
                                        : 'bg-gray-400 text-white'
                                    }"
                                >
                                    {String.fromCharCode(65 + index)}
                                </div> -->
                                
                                <!-- Answer Content -->
                                <div class="flex flex-1 flex-row min-w-0">
                                    <p class="text-gray-900 leading-relaxed break-words">
                                        {answer.answer_text}
                                    </p>
                                    {#if answer.is_correct}
                                        <div class="flex items-center mt-2">
                                            <svg class="h-4 w-4 text-green-600 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                                            </svg>
                                            <span class="text-sm font-semibold text-green-700">Correct Answer</span>
                                        </div>
                                    {/if}
                                </div>
                            </div>
                        {/each}
                    </div>
                {:else}
                    <div class="text-center py-12">
                        <div class="text-gray-400 mb-4">
                            <svg class="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                        </div>
                        <p class="text-gray-500 text-lg">No answers available for this question</p>
                    </div>
                {/if}
            </div>
            
            <!-- Modal Footer -->
            <div class="flex justify-end p-6 border-t border-gray-200">
                <button
                    on:click={() => isAnswerModalOpen = false}
                    class="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                    Close
                </button>
            </div>
        </div>
    </div>
{/if}

<AddQuestionModal bind:isAddQuestionModalOpen on:close={() => isAddQuestionModalOpen = false} />
<AddAnswerModal bind:isAddAnswerModalOpen bind:selectedQuestion={selectedQuestion} on:close={() => isAddAnswerModalOpen = false} />
<UpdateQuestionModal 
    bind:isUpdateQuestionModalOpen 
    bind:selectedQuestion={selectedQuestion} 
    on:close={() => isUpdateQuestionModalOpen = false}
    on:questionUpdated={(event) => {
        // Show toast notification
        showToastNotification(event.detail.message, event.detail.type);
        // Refresh the questions table
        fetchAllQuestions(searchTerm, selectedDifficulty, selectedType, currentPage);
    }}
/>

<!-- Toast Notification -->
{#if showToast}
    <div class="fixed top-6 right-6 z-50 px-4 py-3 rounded-lg shadow-lg animate-fade-in {toastType === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}">
        <div class="flex items-center">
            {#if toastType === 'success'}
                <svg class="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"></path>
                </svg>
            {:else}
                <svg class="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                </svg>
            {/if}
            {toastMessage}
        </div>
    </div>
{/if}