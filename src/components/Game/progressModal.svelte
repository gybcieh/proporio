<script lang="ts">
    import { goto } from "$app/navigation";
    import { base } from "$app/paths";
    import { browser } from "$app/environment";
    import { createEventDispatcher, onMount, tick } from "svelte";
    import { fetchGameSessionStats } from "../../store/gamesession-store";
    import { on } from "svelte/events";
    import { Lock } from "@lucide/svelte";   

    export let isProgressModalOpen: boolean = false;
    export let source: 'gamemenu' | 'gamesession' = 'gamemenu';
    export let closable: boolean = true;

    let question_array: number[] = [];
    let correct_answers_array: number[] = [];
    let allAnsweredQuestions: number[] = [];
    let isLoading = false;

    const dispatch = createEventDispatcher();
    const closeModal = () => {
        if (!closable) return; // Prevent closing if not closable
        // Reset data when modal closes
        question_array = [];
        correct_answers_array = [];
        allAnsweredQuestions = [];
        dispatch('close');
    };

    async function fetchData() {
        if (isLoading) return;
        
        isLoading = true;
        
        try {
            const stats = await fetchGameSessionStats();
            console.log("Fetched game session stats:", stats);
            if (stats) {
                question_array = stats.allQuestions || [];
                correct_answers_array = stats.allCorrectAnswers || [];
                allAnsweredQuestions = stats.allAnsweredQuestions || [];
            }
            console.log("Question Array:", question_array);
            console.log("Correct Answers Array:", correct_answers_array);
            console.log("All Answered Questions Array:", allAnsweredQuestions);
        } catch (error) {
            console.error("Error fetching game session stats:", error);
        } finally {
            isLoading = false;
        }
    }

    $: if (isProgressModalOpen) {
        fetchData();
    }

    function getCardStatus(cardNumber: number) {
        const questionIndex = question_array.findIndex(q => q === cardNumber);
        
        if (questionIndex === -1) {
            return 'locked'; // Not found in question array
        }
        
        const isAnswered = allAnsweredQuestions[questionIndex] === 1;
        const isCorrect = correct_answers_array[questionIndex] === 1;
        
        if (isAnswered && isCorrect) {
            return 'correct';
        } else if (isAnswered && !isCorrect) {
            return 'incorrect';
        } else {
            return 'unanswered';
        }
    }


</script>

<div class="modal {isProgressModalOpen ? 'is-active' : ''}">
    <div class="modal-background" on:click={closeModal}></div>
    <div class="modal-card">
        <header class="modal-card-head">
            <p class="modal-card-title">Game Progress</p>
            {#if closable}
                <button class="delete" aria-label="close" on:click={closeModal}></button>
            {/if}
        </header>

        <div class="modal-card-body">
            {#if !closable}
                <div class="non-closable-notice">
                    <p class="notice-text">Game completed! Use the button below to proceed.</p>
                </div>
            {/if}
            
            <!-- Legend -->
            <div class="legend-section">
                <div class="legend-item">
                    <div class="legend-color correct-color"></div>
                    <span class="legend-text">Correct</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color incorrect-color"></div>
                    <span class="legend-text">Incorrect</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color available-color"></div>
                    <span class="legend-text">Available</span>
                </div>
                <div class="legend-item">
                    <div class="legend-color locked-color">
                        <Lock size={8} class="text-gray-600" />
                    </div>
                    <span class="legend-text">Locked</span>
                </div>
            </div>

            <!-- Loading State -->
            {#if isLoading}
                <div class="loading-container">
                    <div class="loading-spinner"></div>
                    <span class="loading-text">Loading progress...</span>
                </div>
            {:else}
                <!-- Cards Grid -->
                <div class="cards-grid">
                    {#each Array(25) as _, i}
                        {@const cardNumber = i + 1}
                        {@const status = getCardStatus(cardNumber)}
                        <div class="progress-card {status}">
                            {cardNumber}
                            {#if status === 'locked'}
                                <div class="card-icon locked-icon">
                                    <Lock size={8} />
                                </div>
                            {:else if status === 'correct'}
                                <div class="card-icon correct-icon">✓</div>
                            {:else if status === 'incorrect'}
                                <div class="card-icon incorrect-icon">×</div>
                            {/if}
                        </div>
                    {/each}
                </div>
                <div class="action-buttons">
                    {#if source === 'gamemenu'}
                        <button 
                            class="action-button play-button"
                            on:click={() => { goto(`${base}/gamesession`) }}
                        >Play</button>
                    {:else if source === 'gamesession'}
                        <button 
                            class="action-button menu-button"
                            on:click={() => { goto(`${base}/gamemenu`) }}
                        >Main Menu</button>
                    {/if}
                </div>
            {/if}
        </div>
    </div>
</div>

<style>
    .modal {
        display: none;
        z-index: 10000;
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
    }

    .modal.is-active {
        display: block;
    }

    .modal-background {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        backdrop-filter: blur(3px);
        z-index: 1;
    }

    .modal-card {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
        border-radius: 15px;
        overflow: hidden;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
        max-width: 850px;
        max-height: 85vh;
        width: 90%;
        border: 3px solid #f39c12;
        z-index: 2;
    }

    .modal-card-head {
        padding: 1.5rem;
        background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
        border-bottom: 3px solid #d35400;
        position: relative;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .modal-card-title {
        margin: 0;
        font-size: 1.5rem;
        font-weight: bold;
        color: white;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        font-family: 'Arial', sans-serif;
    }

    .modal-card-body {
        padding: 2rem;
        background: white;
        max-height: calc(85vh - 80px);
        overflow-y: auto;
    }

    .delete {
        background: #e74c3c;
        border: 2px solid #c0392b;
        border-radius: 50%;
        width: 35px;
        height: 35px;
        cursor: pointer;
        color: white;
        font-size: 18px;
        font-weight: bold;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .delete:hover {
        background: #c0392b;
        transform: scale(1.1);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
    }

    .delete::before {
        content: "×";
        line-height: 1;
    }

    .non-closable-notice {
        background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 10px;
        margin-bottom: 1.5rem;
        text-align: center;
        border: 2px solid #2980b9;
        box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
    }

    .notice-text {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
        font-family: 'Arial', sans-serif;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
    }

    .legend-section {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
        justify-content: center;
        margin-bottom: 2rem;
        padding-bottom: 1rem;
        border-bottom: 2px solid #ecf0f1;
    }

    .legend-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        background: linear-gradient(90deg, #ecf0f1 0%, #bdc3c7 100%);
        border-radius: 8px;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        transition: transform 0.2s ease;
    }

    .legend-item:hover {
        transform: translateY(-2px);
    }

    .legend-color {
        width: 16px;
        height: 16px;
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .correct-color {
        background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
    }

    .incorrect-color {
        background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
    }

    .available-color {
        background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
    }

    .locked-color {
        background: linear-gradient(135deg, #95a5a6 0%, #7f8c8d 100%);
        color: #2c3e50;
    }

    .legend-text {
        font-size: 0.9rem;
        font-weight: 600;
        color: #2c3e50;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
    }

    .loading-container {
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 3rem;
        flex-direction: column;
        gap: 1rem;
    }

    .loading-spinner {
        width: 40px;
        height: 40px;
        border: 4px solid #ecf0f1;
        border-top: 4px solid #3498db;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }

    .loading-text {
        color: #2c3e50;
        font-size: 1rem;
        font-weight: 500;
    }

    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }

    .cards-grid {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 1rem;
        justify-items: center;
        margin-bottom: 2rem;
    }

    .progress-card {
        position: relative;
        width: 56px;
        height: 56px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        font-size: 1rem;
        transition: all 0.3s ease;
        cursor: pointer;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
    }

    .progress-card:hover {
        transform: translateY(-3px) scale(1.05);
        box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
    }

    .progress-card.locked {
        background: linear-gradient(135deg, #95a5a6 0%, #7f8c8d 100%);
        color: #2c3e50;
        cursor: not-allowed;
        box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    .progress-card.locked:hover {
        transform: none;
        box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    .progress-card.correct {
        background: linear-gradient(135deg, #27ae60 0%, #2ecc71 100%);
        color: white;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
    }

    .progress-card.incorrect {
        background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%);
        color: white;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
    }

    .progress-card.unanswered {
        background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
        color: white;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
    }

    .card-icon {
        position: absolute;
        top: -4px;
        right: -4px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 10px;
        font-weight: bold;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    .locked-icon {
        background: linear-gradient(135deg, #7f8c8d 0%, #95a5a6 100%);
        color: white;
    }

    .correct-icon {
        background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
        color: white;
    }

    .incorrect-icon {
        background: linear-gradient(135deg, #e67e22 0%, #d35400 100%);
        color: white;
    }

    .action-buttons {
        display: flex;
        justify-content: center;
        gap: 1rem;
        flex-wrap: wrap;
        margin-top: 1rem;
    }

    .action-button {
        padding: 0.75rem 2rem;
        border: none;
        border-radius: 8px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.3s ease;
        min-width: 120px;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
    }

    .play-button {
        background: linear-gradient(135deg, #3498db 0%, #2980b9 100%);
        color: white;
        box-shadow: 0 4px 8px rgba(52, 152, 219, 0.3);
    }

    .play-button:hover {
        background: linear-gradient(135deg, #2980b9 0%, #21618c 100%);
        transform: translateY(-2px);
        box-shadow: 0 6px 12px rgba(52, 152, 219, 0.4);
    }

    .menu-button {
        background: linear-gradient(135deg, #95a5a6 0%, #7f8c8d 100%);
        color: white;
        box-shadow: 0 4px 8px rgba(149, 165, 166, 0.3);
    }

    .menu-button:hover {
        background: linear-gradient(135deg, #7f8c8d 0%, #6c7b7d 100%);
        transform: translateY(-2px);
        box-shadow: 0 6px 12px rgba(149, 165, 166, 0.4);
    }

    /* Custom scrollbar */
    .modal-card-body::-webkit-scrollbar {
        width: 8px;
    }

    .modal-card-body::-webkit-scrollbar-track {
        background: #ecf0f1;
    }

    .modal-card-body::-webkit-scrollbar-thumb {
        background: #3498db;
        border-radius: 4px;
    }

    .modal-card-body::-webkit-scrollbar-thumb:hover {
        background: #2980b9;
    }

    /* Responsive design */
    @media (max-width: 640px) {
        .modal-card {
            max-width: 95%;
            margin: 1rem;
        }
        
        .cards-grid {
            grid-template-columns: repeat(5, 1fr);
            gap: 0.75rem;
        }
        
        .progress-card {
            width: 48px;
            height: 48px;
            font-size: 0.9rem;
        }
        
        .legend-section {
            gap: 0.5rem;
        }
        
        .legend-item {
            padding: 0.4rem 0.8rem;
        }

        .non-closable-notice {
            padding: 0.875rem 1.25rem;
            margin-bottom: 1.25rem;
            border-radius: 8px;
        }

        .notice-text {
            font-size: 0.9rem;
        }
    }
</style>