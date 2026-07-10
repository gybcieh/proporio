<script lang="ts">
    import type { Stats } from "../../store/stats";
    
    export let data: Stats;

    // Create lookup maps for efficient access
    $: answeredMap = new Map(data.questions_answered.map(qa => [qa.qid, qa.count]));
    $: correctMap = new Map(data.questions_answered_correctly.map(qc => [qc.qid, qc.count]));
    $: totalUsers = data.total_users;

    // Group questions by difficulty for better organization
    $: questionsByDifficulty = data.questions.reduce((acc, question) => {
        if (!acc[question.difficulty]) {
            acc[question.difficulty] = [];
        }
        acc[question.difficulty].push(question);
        return acc;
    }, {} as Record<string, typeof data.questions>);

    // Sort each difficulty group by ordinal
    $: Object.values(questionsByDifficulty).forEach(questions => {
        questions.sort((a, b) => a.ordinal - b.ordinal);
    });

    function getAnsweredCount(questionId: number): number {
        return answeredMap.get(questionId) || 0;
    }

    function getCorrectCount(questionId: number): number {
        return correctMap.get(questionId) || 0;
    }

    function getAccuracyRate(questionId: number): number {
        const answered = getAnsweredCount(questionId);
        const correct = getCorrectCount(questionId);
        return answered > 0 ? Math.round((correct / answered) * 100) : 0;
    }

    function getDifficultyColor(difficulty: string): string {
        switch (difficulty) {
            case 'easy': return 'bg-green-100 text-green-800 border-green-200';
            case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'hard': return 'bg-red-100 text-red-800 border-red-200';
            case 'practice': return 'bg-blue-100 text-blue-800 border-blue-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }
    }

    function getTypeIcon(type: string): string {
        switch (type) {
            case 'multiple_choice': return '◯';
            case 'short_answer': return '✏️';
            case 'multiple_answer': return '☑️';
            default: return '❓';
        }
    }
</script>

<div class="card mt-8">
    <div class="card-header">
        <div class="header-content">
            <div>
                <h2 class="card-title">Question Statistics</h2>
                <p class="card-subtitle">Individual question performance metrics</p>
            </div>
            <div class="text-sm text-gray-600">
                Total Users: {data.total_users}
            </div>
        </div>
    </div>
    <div class="card-body">
        {#each Object.entries(questionsByDifficulty) as [difficulty, questions]}
            <div class="mb-8">
                <h3 class="text-lg font-semibold mb-4 capitalize flex items-center gap-2">
                    <span class="px-3 py-1 rounded-full text-sm font-medium {getDifficultyColor(difficulty)}">
                        {difficulty}
                    </span>
                    <span class="text-gray-500">({questions.length} questions)</span>
                </h3>
                
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {#each questions as question}
                        {@const answered = getAnsweredCount(question.id)}
                        {@const correct = getCorrectCount(question.id)}
                        {@const accuracy = getAccuracyRate(question.id)}
                        
                        <div class="question-tile border rounded-lg p-4 hover:shadow-md transition-shadow bg-white">
                            <div class="flex items-center justify-between mb-2">
                                <div class="flex items-center gap-2">
                                    <span class="font-bold text-lg text-blue-600">#{question.ordinal}</span>
                                    <span class="text-sm">{getTypeIcon(question.type)}</span>
                                </div>
                                <div class="text-xs text-gray-500">ID: {question.id}</div>
                            </div>
                            
                            <div class="text-sm text-gray-700 mb-3 line-clamp-2" title={question.question_text}>
                                {question.question_text}
                            </div>
                            
                            <div class="space-y-2">
                                <div class="flex justify-between items-center">
                                    <span class="text-xs text-gray-500">Answered:</span>
                                    <span class="font-semibold">{answered} / {totalUsers}</span>
                                </div>
                                
                                <div class="flex justify-between items-center">
                                    <span class="text-xs text-gray-500">Correct:</span>
                                    <span class="font-semibold text-green-600">{correct} / {totalUsers}</span>
                                </div>
                                
                                <div class="flex justify-between items-center">
                                    <span class="text-xs text-gray-500">Accuracy:</span>
                                    <span class="font-semibold {accuracy >= 70 ? 'text-green-600' : accuracy >= 50 ? 'text-yellow-600' : 'text-red-600'}">
                                        {accuracy}%
                                    </span>
                                </div>
                                
                                {#if answered > 0}
                                    <div class="w-full bg-gray-200 rounded-full h-2 mt-2">
                                        <div 
                                            class="h-2 rounded-full {accuracy >= 70 ? 'bg-green-500' : accuracy >= 50 ? 'bg-yellow-500' : 'bg-red-500'}" 
                                            style="width: {accuracy}%"
                                        ></div>
                                    </div>
                                {/if}
                            </div>
                        </div>
                    {/each}
                </div>
            </div>
        {/each}
    </div>
</div>

<style>
    .line-clamp-2 {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    
    .question-tile {
        min-height: 180px;
    }
    
    .card {
        background: white;
        border-radius: 12px;
        box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
        border: 1px solid #e5e7eb;
    }
    
    .card-header {
        padding: 1.5rem 1.5rem 0 1.5rem;
        border-bottom: 1px solid #f3f4f6;
    }
    
    .header-content {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 1.5rem;
    }
    
    .card-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: #111827;
        margin: 0 0 0.25rem 0;
    }
    
    .card-subtitle {
        color: #6b7280;
        font-size: 0.875rem;
        margin: 0;
    }
    
    .card-body {
        padding: 1.5rem;
    }
</style>