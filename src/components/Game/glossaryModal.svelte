<script lang="ts">
    import { createEventDispatcher } from 'svelte';
    
    export let isGlossaryOpen: boolean = false;

    const dispatch = createEventDispatcher();

    const closeModal = () => {
        dispatch('close');
    };

    const glossary = {
        "Ratio" :"	It is a way of comparing two or more quantities. It can be written in a word form (a is to b), colon form (a:b), and fraction form (a/b).",
        "Proportion" :"	It is the statement of equality between two ratios or fractions. It's part of a proportion is a term.",
        "Direct Proportion" :"	When one quantity increases or decreases, the other quantity increases or decreases at the same rate, and vice versa.",
        "Means" :"	The second and third terms are called the means.",
        "Extremes" :"	The first and last terms are called the extremes.",
        "Ratio Table" :"	It can be used to organize information in a word problem.",
        "Inverse Proportion" :"	When one quantity increases, the other quantity decreases, and vice versa.",
        "Partitive Proportion" :"	A whole is divided into parts that are proportional to the given ratio.",
        "Cross Multiplication" :"	A method to solve proportions by multiplying diagonally.",
        "Antecedent" :"	The first term in a ratio.",
        "Consequent" :"	The second term in a ratio.",
        "Fraction" :"	A number representing a part of a whole, often related to ratios."

    }
</script>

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
        max-width: 500px;
        max-height: 80vh;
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
        padding: 0;
        background: white;
        max-height: 400px;
        overflow-y: auto;
    }

    .glossary-item {
        padding: 1rem 1.5rem;
        border-bottom: 1px solid #ecf0f1;
        transition: background-color 0.3s ease;
    }

    .glossary-item:hover {
        background: linear-gradient(90deg, #ecf0f1 0%, #bdc3c7 100%);
    }

    .glossary-item:last-child {
        border-bottom: none;
    }

    .glossary-term {
        color: #2c3e50;
        font-weight: bold;
        font-size: 1.1rem;
        margin-bottom: 0.5rem;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
    }

    .glossary-definition {
        color: #34495e;
        line-height: 1.5;
        font-size: 0.95rem;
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
</style>

<div class="modal {isGlossaryOpen ? 'is-active' : ''}">
  <div class="modal-background" on:click={closeModal}></div>
  <div class="modal-card">
    <header class="modal-card-head">
      <p class="modal-card-title">Game Glossary</p>
      <button class="delete" aria-label="close" on:click={closeModal}></button>
    </header>
    <div class="modal-card-body">
      {#each Object.entries(glossary) as [term, definition]}
        <div class="glossary-item">
          <div class="glossary-term">{term}</div>
          <div class="glossary-definition">{definition}</div>
        </div>
      {/each}
    </div>
  </div>
</div>