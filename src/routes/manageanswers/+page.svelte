<script lang="ts">
    import Main from "../../components/Main.svelte";
    import Sidebar from "../../components/Sidebar.svelte";

    // Dummy data for questions (same as managequestions)
    const allQuestions = [
        { id: 1, question: "What is the capital of France?", category: "Geography", difficulty: "Easy", type: "Multiple Choice", createdAt: "2024-01-15", status: "Active" },
        { id: 2, question: "What is 2 + 2?", category: "Mathematics", difficulty: "Easy", type: "Multiple Choice", createdAt: "2024-01-16", status: "Active" },
        { id: 3, question: "Who wrote Romeo and Juliet?", category: "Literature", difficulty: "Medium", type: "Multiple Choice", createdAt: "2024-01-17", status: "Active" },
        { id: 4, question: "What is the largest planet in our solar system?", category: "Science", difficulty: "Medium", type: "Multiple Choice", createdAt: "2024-01-18", status: "Inactive" },
        { id: 5, question: "In which year did World War II end?", category: "History", difficulty: "Medium", type: "Multiple Choice", createdAt: "2024-01-19", status: "Active" },
        { id: 6, question: "What is the chemical symbol for gold?", category: "Science", difficulty: "Hard", type: "Short Answer", createdAt: "2024-01-20", status: "Active" },
        { id: 7, question: "Which continent is the Sahara Desert located in?", category: "Geography", difficulty: "Easy", type: "Multiple Choice", createdAt: "2024-01-21", status: "Active" },
        { id: 8, question: "What is the square root of 144?", category: "Mathematics", difficulty: "Medium", type: "Short Answer", createdAt: "2024-01-22", status: "Inactive" },
        { id: 9, question: "Who painted the Mona Lisa?", category: "Art", difficulty: "Medium", type: "Multiple Choice", createdAt: "2024-01-23", status: "Active" },
        { id: 10, question: "What is the fastest land animal?", category: "Science", difficulty: "Easy", type: "Multiple Choice", createdAt: "2024-01-24", status: "Active" },
        { id: 11, question: "In which city is the Colosseum located?", category: "History", difficulty: "Easy", type: "Multiple Choice", createdAt: "2024-01-25", status: "Active" },
        { id: 12, question: "What is the hardest natural substance?", category: "Science", difficulty: "Hard", type: "Short Answer", createdAt: "2024-01-26", status: "Active" },
        { id: 13, question: "Which planet is known as the Red Planet?", category: "Science", difficulty: "Easy", type: "Multiple Choice", createdAt: "2024-01-27", status: "Active" },
        { id: 14, question: "What is the longest river in the world?", category: "Geography", difficulty: "Medium", type: "Multiple Choice", createdAt: "2024-01-28", status: "Active" },
        { id: 15, question: "Who composed The Four Seasons?", category: "Music", difficulty: "Hard", type: "Multiple Choice", createdAt: "2024-01-29", status: "Inactive" }
    ];

    // Dummy data for answers
    const allAnswers = [
        // Answers for Question 1: What is the capital of France?
        { id: 1, questionId: 1, answer: "Paris", isCorrect: true, type: "Multiple Choice", createdAt: "2024-01-15", status: "Active" },
        { id: 2, questionId: 1, answer: "London", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-15", status: "Active" },
        { id: 3, questionId: 1, answer: "Berlin", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-15", status: "Active" },
        { id: 4, questionId: 1, answer: "Madrid", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-15", status: "Active" },
        
        // Answers for Question 2: What is 2 + 2?
        { id: 5, questionId: 2, answer: "4", isCorrect: true, type: "Multiple Choice", createdAt: "2024-01-16", status: "Active" },
        { id: 6, questionId: 2, answer: "3", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-16", status: "Active" },
        { id: 7, questionId: 2, answer: "5", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-16", status: "Active" },
        { id: 8, questionId: 2, answer: "6", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-16", status: "Inactive" },
        
        // Answers for Question 3: Who wrote Romeo and Juliet?
        { id: 9, questionId: 3, answer: "William Shakespeare", isCorrect: true, type: "Multiple Choice", createdAt: "2024-01-17", status: "Active" },
        { id: 10, questionId: 3, answer: "Charles Dickens", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-17", status: "Active" },
        { id: 11, questionId: 3, answer: "Jane Austen", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-17", status: "Active" },
        { id: 12, questionId: 3, answer: "Mark Twain", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-17", status: "Active" },
        
        // Answers for Question 4: What is the largest planet in our solar system?
        { id: 13, questionId: 4, answer: "Jupiter", isCorrect: true, type: "Multiple Choice", createdAt: "2024-01-18", status: "Active" },
        { id: 14, questionId: 4, answer: "Saturn", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-18", status: "Active" },
        { id: 15, questionId: 4, answer: "Earth", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-18", status: "Active" },
        { id: 16, questionId: 4, answer: "Mars", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-18", status: "Inactive" },
        
        // Answers for Question 5: In which year did World War II end?
        { id: 17, questionId: 5, answer: "1945", isCorrect: true, type: "Multiple Choice", createdAt: "2024-01-19", status: "Active" },
        { id: 18, questionId: 5, answer: "1944", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-19", status: "Active" },
        { id: 19, questionId: 5, answer: "1946", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-19", status: "Active" },
        { id: 20, questionId: 5, answer: "1943", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-19", status: "Active" },
        
        // Answers for Question 6: What is the chemical symbol for gold?
        { id: 21, questionId: 6, answer: "Au", isCorrect: true, type: "Short Answer", createdAt: "2024-01-20", status: "Active" },
        { id: 22, questionId: 6, answer: "Gold", isCorrect: true, type: "Short Answer", createdAt: "2024-01-20", status: "Active" },
        
        // Answers for Question 7: Which continent is the Sahara Desert located in?
        { id: 23, questionId: 7, answer: "Africa", isCorrect: true, type: "Multiple Choice", createdAt: "2024-01-21", status: "Active" },
        { id: 24, questionId: 7, answer: "Asia", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-21", status: "Active" },
        { id: 25, questionId: 7, answer: "South America", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-21", status: "Active" },
        { id: 26, questionId: 7, answer: "Australia", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-21", status: "Active" },
        
        // Answers for Question 8: What is the square root of 144?
        { id: 27, questionId: 8, answer: "12", isCorrect: true, type: "Short Answer", createdAt: "2024-01-22", status: "Active" },
        { id: 28, questionId: 8, answer: "Twelve", isCorrect: true, type: "Short Answer", createdAt: "2024-01-22", status: "Active" },
        
        // Answers for Question 9: Who painted the Mona Lisa?
        { id: 29, questionId: 9, answer: "Leonardo da Vinci", isCorrect: true, type: "Multiple Choice", createdAt: "2024-01-23", status: "Active" },
        { id: 30, questionId: 9, answer: "Michelangelo", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-23", status: "Active" },
        { id: 31, questionId: 9, answer: "Pablo Picasso", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-23", status: "Active" },
        { id: 32, questionId: 9, answer: "Vincent van Gogh", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-23", status: "Inactive" },
        
        // Answers for Question 10: What is the fastest land animal?
        { id: 33, questionId: 10, answer: "Cheetah", isCorrect: true, type: "Multiple Choice", createdAt: "2024-01-24", status: "Active" },
        { id: 34, questionId: 10, answer: "Lion", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-24", status: "Active" },
        { id: 35, questionId: 10, answer: "Tiger", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-24", status: "Active" },
        { id: 36, questionId: 10, answer: "Leopard", isCorrect: false, type: "Multiple Choice", createdAt: "2024-01-24", status: "Active" }
    ];

    // Question selection and filter state
    let selectedQuestionId: number | null = null;
    let selectedQuestion: any = null;

    // Filter and pagination state for answers
    let filteredAnswers = [...allAnswers];
    let currentPage = 1;
    let itemsPerPage = 5;
    let searchTerm = '';
    let selectedCorrectness = '';
    let selectedType = '';
    let selectedStatus = '';

    // Get unique values for filter options
    $: types = [...new Set(allAnswers.map(a => a.type))];
    $: statuses = [...new Set(allAnswers.map(a => a.status))];

    // Handle question selection
    function selectQuestion(questionId: number) {
        selectedQuestionId = questionId;
        selectedQuestion = allQuestions.find(q => q.id === questionId) || null;
    }

    // Filter logic for answers
    $: {
        let answersToFilter = selectedQuestionId 
            ? allAnswers.filter(answer => answer.questionId === selectedQuestionId)
            : allAnswers;
            
        filteredAnswers = answersToFilter.filter(answer => {
            const matchesSearch = answer.answer.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesCorrectness = !selectedCorrectness || 
                (selectedCorrectness === 'correct' && answer.isCorrect) ||
                (selectedCorrectness === 'incorrect' && !answer.isCorrect);
            const matchesType = !selectedType || answer.type === selectedType;
            const matchesStatus = !selectedStatus || answer.status === selectedStatus;
            
            return matchesSearch && matchesCorrectness && matchesType && matchesStatus;
        });
        currentPage = 1; // Reset to first page when filters change
    }

    // Pagination logic
    $: totalPages = Math.ceil(filteredAnswers.length / itemsPerPage);
    $: startIndex = (currentPage - 1) * itemsPerPage;
    $: endIndex = startIndex + itemsPerPage;
    $: paginatedAnswers = filteredAnswers.slice(startIndex, endIndex);

    // Action handlers
    function editAnswer(answerId: number) {
        alert(`Edit answer with ID: ${answerId}`);
        // Implement edit functionality here
    }

    function deleteAnswer(answerId: number) {
        if (confirm('Are you sure you want to delete this answer?')) {
            alert(`Delete answer with ID: ${answerId}`);
            // Implement delete functionality here
        }
    }

    function goToPage(page: number) {
        if (page >= 1 && page <= totalPages) {
            currentPage = page;
        }
    }

    function clearFilters() {
        searchTerm = '';
        selectedCorrectness = '';
        selectedType = '';
        selectedStatus = '';
    }

    function clearQuestionSelection() {
        selectedQuestionId = null;
        selectedQuestion = null;
    }
</script>

<Sidebar />
<Main>
    <div class="p-6">
        <h1 class="text-3xl font-bold mb-6">Manage Answers</h1>
        
        <!-- Question Selection Section -->
        <div class="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 class="text-xl font-semibold mb-4">Select Question</h2>
            <div class="mb-4">
                <label for="questionSelect" class="block text-sm font-medium text-gray-700 mb-2">Choose a question to view its answers:</label>
                <div class="flex gap-2">
                    <select
                        id="questionSelect"
                        on:change={(e) => selectQuestion(parseInt(e.target.value))}
                        class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">All Questions</option>
                        {#each allQuestions as question}
                            <option value={question.id}>
                                {question.id}. {question.question}
                            </option>
                        {/each}
                    </select>
                    {#if selectedQuestionId}
                        <button
                            on:click={clearQuestionSelection}
                            class="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors duration-200"
                        >
                            Clear
                        </button>
                    {/if}
                </div>
            </div>
            
            {#if selectedQuestion}
                <div class="bg-blue-50 border border-blue-200 rounded-md p-4">
                    <h3 class="font-semibold text-blue-900">Selected Question:</h3>
                    <p class="text-blue-800">{selectedQuestion.question}</p>
                    <div class="flex gap-4 mt-2 text-sm text-blue-700">
                        <span>Category: {selectedQuestion.category}</span>
                        <span>Difficulty: {selectedQuestion.difficulty}</span>
                        <span>Type: {selectedQuestion.type}</span>
                    </div>
                </div>
            {/if}
        </div>

        <!-- Filters Section -->
        <div class="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 class="text-xl font-semibold mb-4">Filters</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                <!-- Search Input -->
                <div>
                    <label for="search" class="block text-sm font-medium text-gray-700 mb-1">Search</label>
                    <input
                        id="search"
                        type="text"
                        bind:value={searchTerm}
                        placeholder="Search answers..."
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <!-- Correctness Filter -->
                <div>
                    <label for="correctness" class="block text-sm font-medium text-gray-700 mb-1">Correctness</label>
                    <select
                        id="correctness"
                        bind:value={selectedCorrectness}
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">All Answers</option>
                        <option value="correct">Correct Only</option>
                        <option value="incorrect">Incorrect Only</option>
                    </select>
                </div>

                <!-- Type Filter -->
                <div>
                    <label for="type" class="block text-sm font-medium text-gray-700 mb-1">Type</label>
                    <select
                        id="type"
                        bind:value={selectedType}
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">All Types</option>
                        {#each types as type}
                            <option value={type}>{type}</option>
                        {/each}
                    </select>
                </div>

                <!-- Status Filter -->
                <div>
                    <label for="status" class="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                        id="status"
                        bind:value={selectedStatus}
                        class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <option value="">All Statuses</option>
                        {#each statuses as status}
                            <option value={status}>{status}</option>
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
            </div>
        </div>

        <!-- Results Count -->
        <div class="mb-4">
            <p class="text-gray-600">
                Showing {startIndex + 1}-{Math.min(endIndex, filteredAnswers.length)} of {filteredAnswers.length} answers
                {#if selectedQuestion}
                    for "{selectedQuestion.question}"
                {/if}
            </p>
        </div>

        <!-- Answers Table -->
        <div class="bg-white rounded-lg shadow-md overflow-hidden">
            <div class="overflow-x-auto">
                <table class="min-w-full table-auto">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Answer</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Correct</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                        {#each paginatedAnswers as answer}
                            <tr class="hover:bg-gray-50">
                                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                    {answer.id}
                                </td>
                                <td class="px-6 py-4 text-sm text-gray-900 max-w-xs">
                                    <div class="truncate" title={answer.answer}>
                                        {answer.answer}
                                    </div>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full
                                        {answer.isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                                        {answer.isCorrect ? 'Correct' : 'Incorrect'}
                                    </span>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                        {answer.type}
                                    </span>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full
                                        {answer.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                                        {answer.status}
                                    </span>
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {answer.createdAt}
                                </td>
                                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <div class="flex space-x-2">
                                        <button
                                            on:click={() => editAnswer(answer.id)}
                                            class="inline-flex items-center px-3 py-1 bg-blue-500 text-white text-xs rounded-md hover:bg-blue-600 transition-colors duration-200"
                                        >
                                            <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                                            </svg>
                                            Edit
                                        </button>
                                        <button
                                            on:click={() => deleteAnswer(answer.id)}
                                            class="inline-flex items-center px-3 py-1 bg-red-500 text-white text-xs rounded-md hover:bg-red-600 transition-colors duration-200"
                                        >
                                            <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                                            </svg>
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        {/each}
                    </tbody>
                </table>
            </div>

            <!-- Empty State -->
            {#if paginatedAnswers.length === 0}
                <div class="text-center py-12">
                    <div class="text-gray-500">
                        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                        <h3 class="mt-2 text-sm font-medium text-gray-900">No answers found</h3>
                        <p class="mt-1 text-sm text-gray-500">
                            {#if selectedQuestion}
                                No answers found for the selected question with current filters.
                            {:else}
                                Try selecting a question or adjusting your search criteria.
                            {/if}
                        </p>
                    </div>
                </div>
            {/if}
        </div>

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
                            Showing <span class="font-medium">{startIndex + 1}</span> to <span class="font-medium">{Math.min(endIndex, filteredAnswers.length)}</span> of{' '}
                            <span class="font-medium">{filteredAnswers.length}</span> results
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