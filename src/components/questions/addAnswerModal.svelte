<script lang="ts">
    import { createEventDispatcher } from "svelte";
    import type { Question } from "../../lib/helpers/question";

    export let isAddAnswerModalOpen: boolean;
    export let selectedQuestion: Question | null = null;

    // Form variables
    let choices = ['', '', ''];
    let answer = '';
    let proportionType = 'Direct';

    const dispatch = createEventDispatcher();
    const closeModal = () => {
        dispatch('close');
    };

    const handleSubmit = () => {
        const formData = {
            questionId: selectedQuestion?.id,
            difficulty: selectedQuestion?.difficulty,
            ...(selectedQuestion?.difficulty === 'easy' && { choices }),
            ...(selectedQuestion?.difficulty === 'medium' && { answer }),
            ...(selectedQuestion?.difficulty === 'hard' && { answer, proportionType })
        };
        dispatch('submit', formData);
    };
</script>

{#if isAddAnswerModalOpen && selectedQuestion}
    <div class="modal-overlay" on:click={closeModal}>
        <div class="modal-content" on:click|stopPropagation>
            <h2>Add Answer for {selectedQuestion.difficulty} Question</h2>
            
            <form on:submit|preventDefault={handleSubmit}>
                {#if selectedQuestion.difficulty === 'easy'}
                    <div class="form-group">
                        <label>Choice 1:</label>
                        <input type="text" bind:value={choices[0]} required />
                    </div>
                    <div class="form-group">
                        <label>Choice 2:</label>
                        <input type="text" bind:value={choices[1]} required />
                    </div>
                    <div class="form-group">
                        <label>Choice 3:</label>
                        <input type="text" bind:value={choices[2]} required />
                    </div>
                {:else if selectedQuestion.difficulty === 'medium'}
                    <div class="form-group">
                        <label>Answer:</label>
                        <input type="text" bind:value={answer} required />
                    </div>
                {:else if selectedQuestion.difficulty === 'hard'}
                    <div class="form-group">
                        <label>Answer:</label>
                        <input type="text" bind:value={answer} required />
                    </div>
                    <div class="form-group">
                        <label>Proportion Type:</label>
                        <select bind:value={proportionType}>
                            <option value="Direct">Direct</option>
                            <option value="Inverse">Inverse</option>
                            <option value="Partitive">Partitive</option>
                        </select>
                    </div>
                {/if}
                
                <div class="form-actions">
                    <button type="button" on:click={closeModal}>Cancel</button>
                    <button type="submit">Add Answer</button>
                </div>
            </form>
        </div>
    </div>
{/if}

<style>
    .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.5);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    }

    .modal-content {
        background: white;
        padding: 2rem;
        border-radius: 8px;
        min-width: 400px;
        max-width: 500px;
    }

    .form-group {
        margin-bottom: 1rem;
    }

    .form-group label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: bold;
    }

    .form-group input,
    .form-group select {
        width: 100%;
        padding: 0.5rem;
        border: 1px solid #ccc;
        border-radius: 4px;
    }

    .form-actions {
        display: flex;
        gap: 1rem;
        justify-content: flex-end;
        margin-top: 1.5rem;
    }

    .form-actions button {
        padding: 0.5rem 1rem;
        border: none;
        border-radius: 4px;
        cursor: pointer;
    }

    .form-actions button[type="button"] {
        background-color: #6c757d;
        color: white;
    }

    .form-actions button[type="submit"] {
        background-color: #007bff;
        color: white;
    }

    .form-actions button:hover {
        opacity: 0.8;
    }
</style>