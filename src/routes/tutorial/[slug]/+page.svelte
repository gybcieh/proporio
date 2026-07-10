<script lang="ts">
    import { onMount } from 'svelte';
    import { browser } from '$app/environment';
    import { goto } from '$app/navigation';
    import { base } from '$app/paths';
    import { page } from '$app/stores';
    import { musicStore, toggleMusic } from "../../../store/music";
    import Background from '../../../components/Game/background.svelte';
    import { on } from 'svelte/events';
    import { 
      Square
  } from "@lucide/svelte";

    $: slug = $page.params.slug;

    let isPlaying = false;

    let tutorial = {};
    let currentStep = 0;
    let currentSection = 'solution'; // 'solution' or 'checking'
    let showPracticeButton = false;
    let currentStepInImage = 0; // Track which step within current image group

    $: parsedContent = tutorial.question_content ? parseQuestionContent(tutorial.question_content) : [];

    function parseQuestionContent(content: string): Array<{type: 'text' | 'square', content?: string}> {
        if (!content) return [];
        
        const parts = content.split('[]');
        const result: Array<{type: 'text' | 'square', content?: string}> = [];
        
        for (let i = 0; i < parts.length; i++) {
        if (parts[i]) {
            result.push({ type: 'text' as const, content: parts[i] });
        }
        if (i < parts.length - 1) {
            result.push({ type: 'square' as const });
        }
        }
        
        return result;
    }

    const practice_direct = {
        question_text: 'Lana wants to buy some rulers. The store sells 5 rulers for ₱20. She wants to know how many rulers she can get for ₱40.',
        image: `${base}/images/direct_question_image.png`,
        question_content: '5 : 20 = [] : 40',
        solution: {
            steps: [
                {
                    image: `${base}/images/direct_step_1.png`,
                    text: ['Step 1: Write the ratio.']
                },
                {
                    image: `${base}/images/direct_step_2_3.png`,
                    text: [
                        'Step 2: Multiply the first and last numbers (called the means).',
                        'Step 3: Write the equation.',
                    ]
                },
                {
                    image: `${base}/images/direct_step_4_5.png`,
                    text: [
                        'Step 4: Take the answer and divide it by the given extreme number, which is 20.',
                        'Step 5: The missing number is 10. So, Lana can buy 10 rulers for ₱40.'
                    ]
                }
            ]
        },
        checking: {
            steps: [
                {
                    image: `${base}/images/direct_checking.png`,
                    text: [
                        'Step 1: Multiply the means.',
                        'Step 2: Multiply the extremes.',
                        'Since both products are 200, the answer is correct.'
                    ]
                }
            ]
        },
        summary: 'This is called Direct Proportion because both quantities change in the same direction. If the price goes up, the number of rulers also goes up.'
    }

    const practice_inverse = {
        question_text: 'Six builders can finish a 60-meter wall in 5 hours. How many builders are needed to finish it in 3 hours?',
        image: `${base}/images/inverse_question_image.png`,
        question_content: '6 : 5 = [] : 3',
        solution: {
            steps: [
                {
                    image: `${base}/images/inverse_step_1.png`,
                    text: ['Step 1: Switch the denominator to set up the inverse proportion.']
                },
                {
                    image: `${base}/images/inverse_step_2_3.png`,
                    text: [
                        'Step 2: Cross multiply the numbers.',
                        'Step 3: Write the equation.'
                    ]
                },
                {
                    image: `${base}/images/inverse_step_4_5.png`,
                    text: [
                        'Step 4: Take the answer and divide it by 3.',
                        'Step 5: The missing number is 10. So, 10 builders are needed to finish the wall in 3 hours.'
                    ]
                }
            ]
        },
        checking: {
            steps: [
                {
                    image: `${base}/images/inverse_checking_1.png`,
                    text: []
                },
                {
                    image: `${base}/images/inverse_checking_2.png`,
                    text: [
                            'Step 1: Cross-multiply both sides for checking.',
                            'Step 2: Since both products are 30, the answer is correct.'
                    ]
                }
            ]
        },
        summary: 'This is called Inverse Proportion because when one quantity goes up, the other goes down. More builders means less time.'
    }

    const practice_partitive = {
        question_text: 'The time a teacher spends on Math and Science lessons is in the ratio 2:3. If the total teaching time is 25 hours, how many hours are for Math?',
        image: `${base}/partitive_question_image1.png`,
        question_content: '[] = 15',
        solution: {
            steps: [
                {
                    image: `${base}/images/partitive_1_step_0.png`,
                    text: []
                },
                {
                    image: `${base}/images/partitive_1_step_1_2.png`,
                    text: [
                        'Step 1: Add the parts of the ratio. 2+3=5,  → there are 5 equal units in total.',
                        'Step 2: Find the value of one unit by dividing the total by the number of units.'
                    ]
                },
                {
                    image: `${base}/images/partitive_1_step_3_4.png`,
                    text: [
                        'Step 3: Multiply the number of units in Math by 5.',
                        'Step 4: Multiply the number of units in Science by 5.'
                    ]
                }
            ]
        },
        checking: {
            steps: [
                {
                    image: `${base}/images/partitive_1_checking.png`,
                    text: [
                        'Step 1. Add the total hours in Math and Science.',
                        'Since the total is 25 hours, the answer is correct.'
                    ]
                }
            ]
        },
        summary: 'This is called Partitive Proportion because we are dividing a total amount into parts based on a ratio. The clue is the word "total", which tells us to add the parts.'
    }

    const practice_partitive_2 = {
        question_text: 'During a fun run, the distance covered by Runner A to Runner B is in the ratio 7:4. The difference in the distances they ran is 15 km. How far did Runner A ran?',
        image: `${base}/images/partitive_question_image2.png`,
        question_content: '[] = 20',
        solution: {
            steps: [
                {
                    image: `${base}/images/partitive_2_step_0.png`,
                    text: []
                },
                {
                    image: `${base}/images/partitive_2_step_1_2.png`,
                    text: [
                        'Step 1: Subtract the parts of the ratio. 7-4=3,  → there are 3 equal units in total.',
                        'Step 2: Find the value of one unit by dividing the total by the number of units.'
                    ]
                },
                {
                    image: `${base}/images/partitive_2_step_3_4.png`,
                    text: [
                        'Step 3: Multiply the number of units of Runner A by 5.',
                        'Step 4: Multiply the number of units of Runner B by 5.'
                    ]
                },
            ]
        },
        checking: {
            steps: [
                {
                    image: `${base}/images/partitive_2_checking.png`,
                    text: [
                        'Step 1. Subtract the total number of kilometers of Runner A and Runner B.',
                        'Since the difference is 15 km, the answer is correct.'
                    ]
                }
            ]
        },
        summary: 'This is called Partitive Proportion because we split the gap between the two runners based on the ratio. The clue is the word “difference”, which tells us to subtract the parts.'
    }

    onMount(() => {
        if (browser) {
            const musicplaying = localStorage.getItem('musicplaying');
            const partitive_tutorial_completed = localStorage.getItem('partitive_tutorial_completed');
            isPlaying = musicplaying === 'true';
            let tutorial_type = slug;
            switch(tutorial_type) {
                case 'direct':
                    tutorial = practice_direct;
                    break;
                case 'inverse':
                    tutorial = practice_inverse;
                    break;
                case 'partitive':
                    const completionState = localStorage.getItem('partitive_tutorial_completed');
                    if(completionState === 'first_completed'){
                        localStorage.setItem('partitive_tutorial_completed', 'both_completed');
                        tutorial = practice_partitive_2;
                    } else if(completionState === 'both_completed') {
                        localStorage.removeItem('partitive_tutorial_completed');
                        tutorial = practice_partitive; // Reset to first tutorial
                    } else {
                        localStorage.setItem('partitive_tutorial_completed', 'first_completed');
                        tutorial = practice_partitive;
                    }
                    break;
                // case 'partitive-2':
                //     tutorial = practice_partitive_2;
                //     break;
                default:
                    tutorial = practice_direct;
            }
        }
    });

    function nextStep() {
        const section = currentSection === 'solution' ? tutorial.solution : tutorial.checking;
        if (!section) return;

        const currentStepData = section.steps[currentStep];
        const hasText = currentStepData && currentStepData.text && currentStepData.text.length > 0;
        
        if (hasText) {
            const totalTextsInStep = currentStepData.text.length;
            
            if (currentStepInImage < totalTextsInStep - 1) {
                // Still have text to show in current step
                currentStepInImage = currentStepInImage + 1;
                return;
            }
        }
        
        // Move to next step (whether current step has text or not)
        currentStepInImage = 0;
        if (currentSection === 'solution') {
            if (currentStep < tutorial.solution?.steps.length - 1) {
                currentStep = currentStep + 1;
            } else {
                // Move to checking section
                currentSection = 'checking';
                currentStep = 0;
                currentStepInImage = 0;
            }
        } else if (currentSection === 'checking') {
            if (currentStep < tutorial.checking?.steps.length - 1) {
                currentStep = currentStep + 1;
            } else {
                // Show practice button
                showPracticeButton = true;
            }
        }
    }

    function goToPractice() {
        goto(`${base}/gamesession`);
    }

    function shouldShowImage(section, stepIndex) {
        if (!section) return false;
        return currentStep >= stepIndex;
    }

    function getVisibleTextsForStep(section, stepIndex) {
        if (!section || !section.steps[stepIndex]) return [];
        
        const stepData = section.steps[stepIndex];
        
        if (stepData.text && stepData.text.length > 0 && currentStep >= stepIndex) {
            if (currentStep === stepIndex) {
                // For current step, show texts up to currentStepInImage
                return stepData.text.slice(0, currentStepInImage + 1);
            } else if (currentStep > stepIndex) {
                // For previous steps, show all texts
                return stepData.text;
            }
        }
        
        return [];
    }

    function shouldShowTextsForStep(section, stepIndex) {
        if (!section || !section.steps[stepIndex]) return false;
        
        const stepData = section.steps[stepIndex];
        return stepData.text && stepData.text.length > 0 && currentStep >= stepIndex;
    }

    // Remove the unused reactive statements
    // $: currentStepChanged = currentStep;
    // $: currentStepInImageChanged = currentStepInImage;
    // $: currentSectionChanged = currentSection;
</script>

{#if isPlaying}
    <audio autoplay loop hidden id="background-music">
      <source src="bg_music2.mp3" type="audio/mpeg">
    </audio>
{/if}

<Background />

<div class="tutorial-container">
    {#if tutorial.question_text}
        <div class="question-section">
            <div class="question-card">
                <div class="question-header">
                    <h1 class="tutorial-title">Tutorial</h1>
                </div>
                <div class="question-content-wrapper">
                    <h2 class="question-text">{tutorial.question_text}</h2>
                    
                    {#if tutorial.image}
                        <div class="question-image">
                            <img src={tutorial.image} alt="Question illustration" />
                        </div>
                    {/if}
                    
                    <div class="question-content">
                        {#if parsedContent.length > 0}
                            <div class="question-content-text">
                            {#each parsedContent as part}
                                {#if part.type === 'text'}
                                <span>{part.content}</span>
                                {:else if part.type === 'square'}
                                <span class="square-icon">
                                    <Square class="w-6 h-6 text-gray-500" />
                                </span>
                                {/if}
                            {/each}
                            </div>
                        {/if}
                    </div>
                </div>
            </div>
        </div>

        <div class="solution-section">
            <div class="section-header">
                <h2 class="section-title">
                    <span class="section-icon">
                        {currentSection === 'solution' ? '🔍' : '✓'}
                    </span>
                    {currentSection === 'solution' ? 'Solution:' : 'Checking:'}
                </h2>
                <div class="step-indicator">
                    Step {currentStep + 1} of {currentSection === 'solution' ? tutorial.solution?.steps.length : tutorial.checking?.steps.length}
                </div>
            </div>
            
            {#key `${currentStep}-${currentStepInImage}-${currentSection}`}
                <div class="content-layout">
                    {#if currentSection === 'solution' && tutorial.solution}
                        {#each tutorial.solution.steps as stepData, stepIndex (stepIndex)}
                            {#if currentStep >= stepIndex}
                                <div class="step-group" class:active={currentStep === stepIndex}>
                                    <div class="step-number">{stepIndex + 1}</div>
                                    <div class="step-content">
                                        <div class="step-image-container">
                                            <img src={stepData.image} alt="Solution step image {stepIndex + 1}" class="step-image" />
                                        </div>
                                        
                                        {#if stepData.text && stepData.text.length > 0}
                                            <div class="step-explanations">
                                                {#if currentStep === stepIndex}
                                                    {#each stepData.text.slice(0, currentStepInImage + 1) as text, textIndex (textIndex)}
                                                        <div class="explanation-item" class:animate={textIndex === currentStepInImage}>
                                                            <div class="explanation-bullet"></div>
                                                            <p class="explanation-text">{text}</p>
                                                        </div>
                                                    {/each}
                                                {:else if currentStep > stepIndex}
                                                    {#each stepData.text as text, textIndex (textIndex)}
                                                        <div class="explanation-item">
                                                            <div class="explanation-bullet"></div>
                                                            <p class="explanation-text">{text}</p>
                                                        </div>
                                                    {/each}
                                                {/if}
                                            </div>
                                        {/if}
                                    </div>
                                </div>
                            {/if}
                        {/each}
                    {/if}

                    {#if currentSection === 'checking' && tutorial.checking}
                        {#each tutorial.checking.steps as stepData, stepIndex (stepIndex)}
                            {#if currentStep >= stepIndex}
                                <div class="step-group checking" class:active={currentStep === stepIndex}>
                                    <div class="step-number checking">{stepIndex + 1}</div>
                                    <div class="step-content">
                                        <div class="step-image-container">
                                            <img src={stepData.image} alt="Checking step image {stepIndex + 1}" class="step-image" />
                                        </div>
                                        
                                        {#if stepData.text && stepData.text.length > 0}
                                            <div class="step-explanations">
                                                {#if currentStep === stepIndex}
                                                    {#each stepData.text.slice(0, currentStepInImage + 1) as text, textIndex (textIndex)}
                                                        <div class="explanation-item" class:animate={textIndex === currentStepInImage}>
                                                            <div class="explanation-bullet checking"></div>
                                                            <p class="explanation-text">{text}</p>
                                                        </div>
                                                    {/each}
                                                {:else if currentStep > stepIndex}
                                                    {#each stepData.text as text, textIndex (textIndex)}
                                                        <div class="explanation-item">
                                                            <div class="explanation-bullet checking"></div>
                                                            <p class="explanation-text">{text}</p>
                                                        </div>
                                                    {/each}
                                                {/if}
                                            </div>
                                        {/if}
                                    </div>
                                </div>
                            {/if}
                        {/each}
                    {/if}
                </div>
            {/key}

            
            <div class="action-section">
                {#if !showPracticeButton}
                    <button class="next-button" on:click={nextStep}>
                        <span>Next</span>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                            <path d="M5 12h14m-7-7 7 7-7 7"/>
                        </svg>
                    </button>
                {:else}
                    <div class="summary-section">
                        <div class="summary-icon">🎉</div>
                        <h3>Great Job!</h3>
                        <p class="summary-text">{tutorial.summary}</p>
                        <button class="practice-button" on:click={goToPractice}>
                            <span>Let's Practice!</span>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path d="M8 2v4l8-4v20l-8-4v4"/>
                            </svg>
                        </button>
                    </div>
                {/if}
            </div>
        </div>
    {/if}
</div>

<style>
    @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@300;400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap');
    
    * {
        box-sizing: border-box;
    }

    .tutorial-container {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 1rem;
        position: relative;
        width: 100%;
        box-sizing: border-box;
        max-width: 1200px;
        margin: 0 auto;
    }

    .question-section {
        margin-bottom: 2rem;
        width: 100%;
        display: flex;
        justify-content: center;
    }

    .question-header {
        text-align: center;
        margin-bottom: 0;
    }

    .tutorial-title {
        font-family: 'Fredoka', cursive;
        font-size: 1.8rem;
        font-weight: 600;
        color: white;
        margin: 0;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
    }



    .question-card {
        background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
        border-radius: 2rem;
        box-shadow: 
            0 25px 60px rgba(0, 0, 0, 0.4),
            0 15px 40px rgba(52, 152, 219, 0.3),
            inset 0 2px 4px rgba(255, 255, 255, 0.1);
        padding: 0;
        max-width: 900px;
        width: 100%;
        text-align: center;
        position: relative;
        border: 3px solid #f39c12;
        animation: cardSlideIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
        box-sizing: border-box;
        overflow: hidden;
        display: flex;
        flex-direction: column;
    }

    @keyframes cardSlideIn {
        0% {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
        }
        100% {
            opacity: 1;
            transform: translateY(0) scale(1);
        }
    }

    .question-card .question-header {
        background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
        color: white;
        font-family: 'Fredoka', cursive;
        font-size: 1.8rem;
        font-weight: 600;
        padding: 1rem 2rem;
        margin: 0;
        border-bottom: 3px solid #d35400;
        position: relative;
        overflow: hidden;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
    }

    .question-card .question-header::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        animation: shimmer 3s infinite;
    }

    @keyframes shimmer {
        0% { left: -100%; }
        100% { left: 100%; }
    }

    .question-content-wrapper {
        background: white !important;
        padding: 2.5rem;
        border-bottom-left-radius: calc(2rem - 3px);
        border-bottom-right-radius: calc(2rem - 3px);
        margin: 0;
        flex: 1;
        min-height: 0;
        position: relative;
    }

    .question-text {
        font-size: min(1.4rem, 3.5vw);
        color: #2d3748;
        margin: min(1.5rem, 3vh) 0;
        font-family: 'Nunito', sans-serif;
        font-weight: 600;
        line-height: 1.6;
    }

    .question-image {
        margin: min(2rem, 4vh) 0;
        display: flex;
        justify-content: center;
    }

    .question-image img {
        border-radius: min(1rem, 2vw);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        max-width: 100%;
        width: 100%;
        height: auto;
        max-height: min(175px, 20vh);
        transition: transform 0.3s ease;
        object-fit: contain;
    }

    .question-image img:hover {
        transform: scale(1.02);
    }

    .question-content {
        margin: min(2rem, 4vh) 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: min(1.5rem, 3vh);
    }

    .solution-section {
        background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
        border-radius: 2rem;
        box-shadow: 
            0 25px 60px rgba(0, 0, 0, 0.4),
            0 15px 40px rgba(52, 152, 219, 0.3),
            inset 0 2px 4px rgba(255, 255, 255, 0.1);
        padding: 0;
        max-width: 900px;
        width: 100%;
        position: relative;
        border: 3px solid #f39c12;
        animation: cardSlideIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
        box-sizing: border-box;
        overflow: hidden;
        display: flex;
        flex-direction: column;
    }

    .section-header {
        background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
        color: white;
        font-family: 'Fredoka', cursive;
        font-size: 1.8rem;
        font-weight: 600;
        padding: 1rem 2rem;
        margin: 0;
        border-bottom: 3px solid #d35400;
        position: relative;
        overflow: hidden;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .section-header::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        animation: shimmer 3s infinite;
    }

    .section-title {
        font-size: 1.8rem;
        font-weight: 600;
        color: white;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        font-family: 'Fredoka', cursive;
    }

    .section-icon {
        font-size: 1.5rem;
    }

    .step-indicator {
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%);
        padding: 0.5rem 1rem;
        border-radius: 1rem;
        font-weight: 600;
        color: white;
        font-size: 0.9rem;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.3);
        font-family: 'Nunito', sans-serif;
    }

    .content-layout {
        background: white !important;
        padding: 2.5rem;
        /* border-bottom-left-radius: calc(2rem - 3px);
        border-bottom-right-radius: calc(2rem - 3px); */
        margin: 0;
        flex: 1;
        min-height: 0;
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }

    .step-group {
        display: flex;
        gap: 2rem;
        align-items: flex-start;
        background: linear-gradient(145deg, #f8f9fa 0%, #e9ecef 50%, #dee2e6 100%);
        border-radius: 1.5rem;
        padding: 2rem;
        box-shadow: 
            0 12px 25px rgba(0, 0, 0, 0.1),
            0 6px 15px rgba(0, 0, 0, 0.08),
            inset 0 3px 6px rgba(255, 255, 255, 0.8),
            inset 0 -3px 6px rgba(0, 0, 0, 0.05);
        border: 2px solid #adb5bd;
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
    }

    .step-group::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        transition: left 0.6s ease;
    }

    .step-group:hover::before {
        left: 100%;
    }

    .step-group.active {
        border-color: #3498db;
        background: linear-gradient(145deg, #5dade2 0%, #3498db 50%, #2980b9 100%);
        color: white;
        box-shadow: 
            0 15px 35px rgba(52, 152, 219, 0.3),
            0 8px 20px rgba(0, 0, 0, 0.15),
            inset 0 3px 6px rgba(255, 255, 255, 0.4),
            inset 0 -3px 6px rgba(41, 128, 185, 0.3);
        transform: translateY(-4px);
    }

    .step-group.checking {
        background: linear-gradient(145deg, #58d68d 0%, #27ae60 50%, #229954 100%);
        border-color: #229954;
        color: white;
    }

    .step-group.checking.active {
        border-color: #1e8449;
        background: linear-gradient(145deg, #27ae60 0%, #229954 50%, #1e8449 100%);
        box-shadow: 
            0 15px 35px rgba(39, 174, 96, 0.3),
            0 8px 20px rgba(0, 0, 0, 0.15),
            inset 0 3px 6px rgba(255, 255, 255, 0.4),
            inset 0 -3px 6px rgba(30, 132, 73, 0.3);
    }

    .step-number {
        width: 3rem;
        height: 3rem;
        background: linear-gradient(145deg, #5dade2 0%, #3498db 50%, #2980b9 100%);
        color: white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 700;
        font-size: 1.2rem;
        flex-shrink: 0;
        box-shadow: 
            0 8px 20px rgba(52, 152, 219, 0.3),
            0 4px 10px rgba(0, 0, 0, 0.15),
            inset 0 2px 4px rgba(255, 255, 255, 0.4),
            inset 0 -2px 4px rgba(41, 128, 185, 0.3);
        border: 2px solid #2980b9;
        font-family: 'Nunito', sans-serif;
    }

    .step-number.checking {
        background: linear-gradient(145deg, #58d68d 0%, #27ae60 50%, #229954 100%);
        border-color: #229954;
        box-shadow: 
            0 8px 20px rgba(39, 174, 96, 0.3),
            0 4px 10px rgba(0, 0, 0, 0.15),
            inset 0 2px 4px rgba(255, 255, 255, 0.4),
            inset 0 -2px 4px rgba(34, 153, 84, 0.3);
    }

    .step-content {
        flex: 1;
        display: flex;
        gap: 2rem;
        align-items: flex-start;
    }

    .step-image-container {
        flex: 1;
        min-width: 0;
    }

    .step-image {
        max-width: 100%;
        height: auto;
        border-radius: min(1rem, 2vw);
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
        transition: transform 0.3s ease;
        object-fit: contain;
    }

    .step-image:hover {
        transform: scale(1.02);
    }

    .step-explanations {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .explanation-item {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        padding: 1rem;
        background: rgba(255, 255, 255, 0.9);
        border-radius: 1rem;
        transition: all 0.3s ease;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
        border: 1px solid rgba(0, 0, 0, 0.1);
    }

    .step-group.active .explanation-item {
        background: rgba(255, 255, 255, 0.15);
        border-color: rgba(255, 255, 255, 0.3);
        color: white;
    }

    .step-group.checking .explanation-item {
        background: rgba(255, 255, 255, 0.15);
        border-color: rgba(255, 255, 255, 0.3);
        color: white;
    }

    .explanation-item.animate {
        animation: slideIn 0.5s cubic-bezier(0.4, 0, 0.2, 1);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
    }

    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateX(20px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    .explanation-bullet {
        width: 8px;
        height: 8px;
        background: #3498db;
        border-radius: 50%;
        margin-top: 0.6rem;
        flex-shrink: 0;
    }

    .step-group.active .explanation-bullet {
        background: white;
    }

    .step-group.checking .explanation-bullet {
        background: white;
    }

    .explanation-bullet.checking {
        background: #27ae60;
    }

    .explanation-text {
        font-size: 1rem;
        line-height: 1.6;
        color: #2d3748;
        margin: 0;
        font-weight: 500;
        font-family: 'Nunito', sans-serif;
    }

    .step-group.active .explanation-text {
        color: white;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
    }

    .step-group.checking .explanation-text {
        color: white;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
    }

    .action-section {
        /* margin-top: 2rem; */
        display: flex;
        justify-content: center;
        padding: 1.5rem 2rem 2rem;
        background: white;
        border-top: 1px solid rgba(0, 0, 0, 0.05);
        border-bottom-left-radius: calc(2rem - 3px);
        border-bottom-right-radius: calc(2rem - 3px);
    }

    .next-button, .practice-button {
        background: linear-gradient(145deg, #5dade2 0%, #3498db 50%, #2980b9 100%);
        color: white;
        font-family: 'Nunito', sans-serif;
        font-size: 1.2rem;
        font-weight: bold;
        padding: 1rem 2.5rem;
        border: 3px solid #2980b9;
        border-radius: 2rem;
        box-shadow: 
            0 12px 25px rgba(0, 0, 0, 0.2),
            0 6px 15px rgba(52, 152, 219, 0.2),
            inset 0 3px 6px rgba(255, 255, 255, 0.3),
            inset 0 -3px 6px rgba(41, 128, 185, 0.3);
        cursor: pointer;
        transition: all 0.3s ease;
        outline: none;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
        -webkit-tap-highlight-color: transparent;
        touch-action: manipulation;
    }

    .next-button:hover, .practice-button:hover {
        transform: translateY(-6px) scale(1.02);
        box-shadow: 
            0 18px 40px rgba(52, 152, 219, 0.35),
            0 10px 25px rgba(0, 0, 0, 0.2),
            inset 0 4px 8px rgba(255, 255, 255, 0.4),
            inset 0 -4px 8px rgba(41, 128, 185, 0.3);
        background: linear-gradient(145deg, #3498db 0%, #2980b9 50%, #2471a3 100%);
        border-color: #2471a3;
    }

    .practice-button {
        background: linear-gradient(145deg, #58d68d 0%, #27ae60 50%, #229954 100%);
        border-color: #229954;
        font-size: 1.3rem;
        padding: 1.25rem 3rem;
        box-shadow: 
            0 12px 25px rgba(0, 0, 0, 0.2),
            0 6px 15px rgba(39, 174, 96, 0.2),
            inset 0 3px 6px rgba(255, 255, 255, 0.3),
            inset 0 -3px 6px rgba(34, 153, 84, 0.3);
    }

    .practice-button:hover {
        transform: translateY(-6px) scale(1.02);
        box-shadow: 
            0 18px 40px rgba(39, 174, 96, 0.35),
            0 10px 25px rgba(0, 0, 0, 0.2),
            inset 0 4px 8px rgba(255, 255, 255, 0.4),
            inset 0 -4px 8px rgba(30, 132, 73, 0.3);
        background: linear-gradient(145deg, #27ae60 0%, #229954 50%, #1e8449 100%);
        border-color: #1e8449;
    }

    .summary-section {
        text-align: center;
        padding: 2rem;
        background: linear-gradient(145deg, #58d68d 0%, #27ae60 50%, #229954 100%);
        border-radius: 1.5rem;
        border: 2px solid #229954;
        box-shadow: 
            0 12px 25px rgba(39, 174, 96, 0.3),
            0 6px 15px rgba(0, 0, 0, 0.15),
            inset 0 3px 6px rgba(255, 255, 255, 0.3),
            inset 0 -3px 6px rgba(34, 153, 84, 0.3);
        color: white;
        margin: 1rem 0;
    }

    .summary-icon {
        font-size: 3rem;
        margin-bottom: 1rem;
    }

    .summary-section h3 {
        font-size: 1.75rem;
        font-weight: 700;
        color: white;
        margin-bottom: 1rem;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        font-family: 'Fredoka', cursive;
    }

    .summary-text {
        font-size: 1.1rem;
        line-height: 1.6;
        color: white;
        margin-bottom: 1.5rem;
        font-style: italic;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
        font-family: 'Nunito', sans-serif;
    }

    .question-content-text {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: min(0.5rem, 1vw);
        font-family: 'Nunito', sans-serif;
        font-size: min(1.2rem, 3vw);
        font-weight: 500;
        color: #4a5568;
        justify-content: center;
    }

    .square-icon {
        display: inline-flex;
        align-items: center;
        background: #f7fafc;
        padding: min(0.25rem, 0.5vw);
        border-radius: min(0.5rem, 1vw);
        border: 2px dashed #cbd5e0;
    }

    @media (max-width: 768px) {
        .tutorial-container {
            padding: 0.75rem;
        }

        .question-card {
            margin: 0.75rem;
            border-width: 3px;
            border-radius: 1.75rem;
            max-width: calc(100vw - 1.5rem);
            width: 100%;
            display: flex;
            flex-direction: column;
        }
        
        .question-card .question-header {
            font-size: 1.6rem;
            padding: 1.25rem 1.75rem;
            border-bottom-width: 3px;
        }
        
        .question-content-wrapper {
            padding: 1.5rem 1.25rem;
            background: white !important;
            border-bottom-left-radius: calc(1.75rem - 3px);
            border-bottom-right-radius: calc(1.75rem - 3px);
            margin: 0;
            flex: 1;
            min-height: 0;
        }
        
        .question-text {
            font-size: 1.3rem;
            margin: 1rem 0;
        }
        
        .question-content {
            margin: 1.5rem 0;
            gap: 1rem;
        }
        
        .question-image img {
            max-height: 160px;
            border-radius: 1rem;
        }

        .solution-section {
            margin: 0.75rem;
            border-width: 3px;
            border-radius: 1.75rem;
            max-width: calc(100vw - 1.5rem);
            width: 100%;
            display: flex;
            flex-direction: column;
        }

        .section-header {
            font-size: 1.6rem;
            padding: 1.25rem 1.75rem;
            border-bottom-width: 3px;
            flex-direction: row;
            justify-content: space-between;
            align-items: center;
        }

        .section-title {
            font-size: 1.6rem;
        }

        .step-indicator {
            font-size: 0.8rem;
            padding: 0.4rem 0.8rem;
        }

        .content-layout {
            padding: 1.5rem 1.25rem;
            gap: 1.5rem;
        }

        .step-group {
            padding: 1.5rem;
            flex-direction: column;
            align-items: center;
            text-align: center;
            gap: 1.5rem;
        }

        .step-content {
            flex-direction: column;
            gap: 1.5rem;
            width: 100%;
        }

        .step-number {
            width: 2.5rem;
            height: 2.5rem;
            font-size: 1.1rem;
        }

        .explanation-item {
            padding: 1rem;
            gap: 0.75rem;
        }

        .explanation-text {
            font-size: 0.95rem;
        }

        .action-section {
            padding: 1.25rem 1.75rem 1.75rem;
        }

        .next-button, .practice-button {
            padding: 1.125rem 2.25rem;
            font-size: 1.15rem;
            border-width: 3px;
            border-radius: 1.75rem;
        }

        .practice-button {
            padding: 1.25rem 2.5rem;
            font-size: 1.2rem;
        }

        .summary-section {
            padding: 1.5rem;
            border-radius: 1.25rem;
            border-width: 2px;
        }

        .summary-section h3 {
            font-size: 1.5rem;
        }

        .summary-text {
            font-size: 1rem;
        }

        .question-content-text {
            font-size: 1.1rem;
            gap: 0.4rem;
        }
    }

    /* Additional breakpoint for very small screens */
    @media (max-width: 480px) {
        .question-card, .solution-section {
            margin: 0.5rem;
            max-width: calc(100vw - 1rem);
        }
        
        .question-content-wrapper, .content-layout {
            padding: 1.25rem 1rem;
        }
        
        .step-group {
            padding: 1.25rem;
        }

        .section-header {
            padding: 1rem 1.25rem;
            flex-direction: column;
            gap: 0.75rem;
            align-items: center;
        }

        .action-section {
            padding: 1rem 1.25rem 1.5rem;
        }
    }

    /* Breakpoint for larger tablets */
    @media (min-width: 769px) and (max-width: 1024px) {
        .question-card, .solution-section {
            max-width: 850px;
        }
        
        .section-title {
            font-size: 1.7rem;
        }
    }

    /* Targeted optimization for 125% Windows display scaling */
    @media screen and (min-resolution: 1.25dppx) {
        .tutorial-container {
            font-size: 15px;
        }
        
        .question-card, .solution-section {
            max-width: 800px;
        }
        
        .question-card .question-header, .section-header {
            font-size: 1.6rem;
            padding: 0.875rem 1.75rem;
        }
        
        .question-text {
            font-size: 1.25rem;
            margin: 1.25rem 0;
        }
        
        .question-content {
            margin: 1.75rem 0;
            gap: 1.25rem;
        }
        
        .question-image img {
            max-height: 150px;
        }
        
        .question-content-text {
            font-size: 1.1rem;
            gap: 0.4rem;
        }
        
        .next-button, .practice-button {
            font-size: 1.1rem;
            padding: 0.875rem 2rem;
        }
        
        .practice-button {
            font-size: 1.2rem;
            padding: 1rem 2.5rem;
        }
    }

    /* Specific adjustments for Windows 120 DPI (125% scaling) */
    @media screen and (resolution: 120dpi) {
        .tutorial-container {
            padding: 0.75rem;
        }
        
        .question-card, .solution-section {
            max-width: 750px;
        }
        
        .question-card .question-header, .section-header {
            font-size: 1.5rem;
        }
        
        .next-button, .practice-button {
            font-size: 1rem;
            padding: 0.875rem 1.75rem;
        }
        
        .practice-button {
            font-size: 1.1rem;
            padding: 1rem 2.25rem;
        }
    }
</style>