<script lang="ts">
    import { createEventDispatcher } from 'svelte';
    import type { User } from "../../lib/helpers/user";
    import type { Question } from "../../lib/helpers/question";
    import type { AnswerBucket } from "../../lib/helpers/answer";
    import { getAllQuestions } from '../../store/question';
    import { fetchAnswerBucketsByUser } from '../../store/answerbucket';
    import { onMount } from 'svelte';
    import { on } from 'svelte/events';

    export let isQuestionAnalysisModalOpen: boolean;
    export let selectedUserForAnalysis: User | null;
    let questions: Question[] = [];
    let answerBuckets: AnswerBucket[] = [];


    const dispatch = createEventDispatcher();

    const closeModal = () => {
        isQuestionAnalysisModalOpen = false;
        dispatch('close');
    };

    const handleBackdropClick = (e: MouseEvent) => {
        if (e.target === e.currentTarget) {
            closeModal();
        }
    };

    const handleKeydown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    };

    onMount(async() => {
        if (selectedUserForAnalysis?.id) {
            questions = await getAllQuestions();
            answerBuckets = await fetchAnswerBucketsByUser(selectedUserForAnalysis.id);
        }
    });

    // Reactive statement to load data when modal opens and user is selected
    $: if (isQuestionAnalysisModalOpen && selectedUserForAnalysis?.id) {
        loadAnalysisData();
    }



    async function loadAnalysisData() {
        try {
            if (selectedUserForAnalysis?.id) {
                questions = await getAllQuestions();
                answerBuckets = await fetchAnswerBucketsByUser(selectedUserForAnalysis.id);
            }
        } catch (error) {
            console.error('Error loading analysis data:', error);
        }
    }
</script>

{#if isQuestionAnalysisModalOpen}
    <!-- Modal backdrop -->
    <div 
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm"
        on:click={handleBackdropClick}
        on:keydown={handleKeydown}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabindex="-1"
    >
        <!-- Modal content -->
        <div class="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[95vh] overflow-hidden border border-gray-100 transform transition-all duration-300 ease-out scale-100">
            <!-- Modal header -->
            <div class="flex items-center justify-between px-6 py-5 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-indigo-50">
                <div class="flex items-center space-x-3">
                    <div class="flex-shrink-0">
                        <div class="h-10 w-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center">
                            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                        </div>
                    </div>
                    <div>
                        <h2 id="modal-title" class="text-xl font-semibold text-gray-900">
                            Question Analysis
                        </h2>
                        <p class="text-sm text-gray-600">
                            Detailed analysis for {selectedUserForAnalysis?.name || 'User'}
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    class="text-gray-400 hover:text-gray-600 hover:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 rounded-full p-2 transition-all duration-200"
                    on:click={closeModal}
                    aria-label="Close modal"
                >
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <!-- Modal body -->
            <div class="p-6 overflow-y-auto max-h-[calc(95vh-160px)] bg-gray-50">
                {#if !selectedUserForAnalysis}
                    <div class="flex items-center justify-center py-16">
                        <div class="text-center">
                            <div class="mx-auto h-16 w-16 text-gray-400 mb-4">
                                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <p class="text-gray-500 text-lg">No user selected for analysis</p>
                            <p class="text-gray-400 text-sm mt-1">Please select a user to view their analysis</p>
                        </div>
                    </div>
                {:else if questions.length === 0 && answerBuckets.length === 0}
                    <div class="flex items-center justify-center py-16">
                        <div class="text-center">
                            <div class="relative">
                                <div class="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
                                <div class="absolute inset-0 rounded-full h-16 w-16 border-4 border-transparent border-t-blue-400 animate-ping mx-auto opacity-20"></div>
                            </div>
                            <p class="text-gray-600 text-lg font-medium">Loading analysis data</p>
                            <p class="text-gray-400 text-sm mt-1">Please wait while we fetch the data...</p>
                        </div>
                    </div>
                {:else}
                    <!-- Analysis content -->
                    <div class="space-y-6">
                        <!-- User Statistics Cards -->
                        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div class="flex items-center justify-between mb-6">
                                <h3 class="text-xl font-semibold text-gray-900 flex items-center">
                                    <svg class="w-5 h-5 text-blue-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                    Performance Overview
                                </h3>
                                <div class="text-sm text-gray-500">
                                    Analysis for {selectedUserForAnalysis?.username}
                                </div>
                            </div>
                            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div class="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-6 border border-blue-200">
                                    <div class="flex items-center justify-between">
                                        <div>
                                            <p class="text-sm font-medium text-blue-700 uppercase tracking-wide">Total Questions</p>
                                            <p class="text-3xl font-bold text-blue-900 mt-2">{questions.length}</p>
                                        </div>
                                        <div class="p-3 bg-blue-500 rounded-full">
                                            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                                <div class="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-6 border border-green-200">
                                    <div class="flex items-center justify-between">
                                        <div>
                                            <p class="text-sm font-medium text-green-700 uppercase tracking-wide">Total Answers</p>
                                            <p class="text-3xl font-bold text-green-900 mt-2">{answerBuckets.length}</p>
                                        </div>
                                        <div class="p-3 bg-green-500 rounded-full">
                                            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                                <div class="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-6 border border-purple-200">
                                    <div class="flex items-center justify-between">
                                        <div>
                                            <p class="text-sm font-medium text-purple-700 uppercase tracking-wide">Completion Rate</p>
                                            <p class="text-3xl font-bold text-purple-900 mt-2">
                                                {questions.length > 0 ? Math.round((answerBuckets.length / questions.length) * 100) : 0}%
                                            </p>
                                        </div>
                                        <div class="p-3 bg-purple-500 rounded-full">
                                            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Detailed Analysis Section -->
                        <div class="bg-white rounded-xl shadow-sm border border-gray-200">
                            <div class="px-6 py-5 border-b border-gray-200 bg-gray-50">
                                <h3 class="text-lg font-semibold text-gray-900 flex items-center">
                                    <svg class="w-5 h-5 text-indigo-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    Question Performance Details
                                </h3>
                                <p class="text-sm text-gray-600 mt-1">Individual question analysis organized by difficulty level</p>
                            </div>
                            <div class="p-6">
                                {#if questions.length === 0}
                                    <div class="text-center py-12">
                                        <div class="mx-auto h-16 w-16 text-gray-300 mb-4">
                                            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                                            </svg>
                                        </div>
                                        <p class="text-gray-500 text-lg font-medium">No questions available</p>
                                        <p class="text-gray-400 text-sm mt-1">No questions found in the system</p>
                                    </div>
                                {:else}
                                    {@const groupedQuestions = questions.reduce((acc: Record<string, Question[]>, question) => { 
                                        if (!acc[question.difficulty]) acc[question.difficulty] = []; 
                                        acc[question.difficulty].push(question); 
                                        return acc; 
                                    }, {})}
                                    {#each Object.entries(groupedQuestions) as [difficulty, difficultyQuestions]}
                                        <div class="mb-8">
                                            <!-- Difficulty Section Header -->
                                            <div class="flex items-center mb-4">
                                                <div class="flex items-center space-x-2">
                                                    {#if difficulty === 'practice'}
                                                        <div class="h-3 w-3 bg-gray-400 rounded-full"></div>
                                                        <h4 class="text-lg font-semibold text-gray-700 uppercase tracking-wide">Practice</h4>
                                                    {:else if difficulty === 'easy'}
                                                        <div class="h-3 w-3 bg-green-400 rounded-full"></div>
                                                        <h4 class="text-lg font-semibold text-green-700 uppercase tracking-wide">Easy</h4>
                                                    {:else if difficulty === 'medium'}
                                                        <div class="h-3 w-3 bg-yellow-400 rounded-full"></div>
                                                        <h4 class="text-lg font-semibold text-yellow-700 uppercase tracking-wide">Medium</h4>
                                                    {:else if difficulty === 'hard'}
                                                        <div class="h-3 w-3 bg-red-400 rounded-full"></div>
                                                        <h4 class="text-lg font-semibold text-red-700 uppercase tracking-wide">Hard</h4>
                                                    {:else}
                                                        <div class="h-3 w-3 bg-blue-400 rounded-full"></div>
                                                        <h4 class="text-lg font-semibold text-blue-700 uppercase tracking-wide">{difficulty}</h4>
                                                    {/if}
                                                </div>
                                                <div class="ml-auto text-sm text-gray-500">
                                                    {difficultyQuestions.length} questions
                                                </div>
                                            </div>

                                            <!-- Question Tiles Grid -->
                                            <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                                                {#each difficultyQuestions as question}
                                                    {@const answerBucket = answerBuckets.find(bucket => bucket.qid === question.id)}
                                                    {@const isAnswered = answerBucket !== undefined}
                                                    {@const isCorrect = answerBucket?.is_correct === 1}
                                                    
                                                    <div class="relative group">
                                                        <!-- Question Tile -->
                                                        <div class="aspect-square rounded-lg border-2 transition-all duration-200 hover:shadow-lg cursor-pointer {!isAnswered ? 'border-gray-300 bg-gray-50 hover:border-gray-400' : isCorrect ? 'border-green-300 bg-green-50 hover:border-green-400' : 'border-red-300 bg-red-50 hover:border-red-400'}">
                                                            <div class="h-full flex flex-col items-center justify-center p-3">
                                                                <!-- Status Icon -->
                                                                <div class="mb-2">
                                                                    {#if !isAnswered}
                                                                        <div class="h-6 w-6 rounded-full border-2 border-gray-400 bg-white"></div>
                                                                    {:else if isCorrect}
                                                                        <div class="h-6 w-6 rounded-full bg-green-500 flex items-center justify-center">
                                                                            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                                                                            </svg>
                                                                        </div>
                                                                    {:else}
                                                                        <div class="h-6 w-6 rounded-full bg-red-500 flex items-center justify-center">
                                                                            <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                                                                            </svg>
                                                                        </div>
                                                                    {/if}
                                                                </div>
                                                                
                                                                <!-- Ordinal Number -->
                                                                <div class="text-lg font-bold text-center {!isAnswered ? 'text-gray-600' : isCorrect ? 'text-green-700' : 'text-red-700'}">
                                                                    {question.ordinal}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        
                                                        <!-- Tooltip on Hover -->
                                                        <div class="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
                                                            <div class="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 whitespace-nowrap shadow-lg">
                                                                <div class="font-semibold">Question {question.ordinal}</div>
                                                                <div class="text-gray-300">
                                                                    {#if !isAnswered}
                                                                        Not answered yet
                                                                    {:else if isCorrect}
                                                                        Answered correctly
                                                                    {:else}
                                                                        Answered incorrectly
                                                                    {/if}
                                                                </div>
                                                                <!-- Tooltip Arrow -->
                                                                <div class="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                {/each}
                                            </div>
                                        </div>
                                    {/each}
                                {/if}
                            </div>
                        </div>
                    </div>
                {/if}
            </div>

            <!-- Modal footer -->
            <div class="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-white">
                <div class="text-sm text-gray-500">
                    Analysis generated on {new Date().toLocaleDateString()}
                </div>
                <div class="flex space-x-3">
                    <button
                        type="button"
                        class="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 shadow-sm"
                        on:click={closeModal}
                    >
                        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                        Close
                    </button>
                </div>
            </div>
        </div>
    </div>
{/if}