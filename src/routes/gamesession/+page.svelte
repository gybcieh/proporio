<script lang="ts">
  import { onMount } from "svelte";
  import { base } from "$app/paths";
  import { 
      Square,
      Star,
      Menu
  } from "@lucide/svelte";
  import type { GameSession } from "$lib/helpers/gamesession";
  import type { Question } from "$lib/helpers/question";
  import type { Answer } from "$lib/helpers/answer";
  import { authStore, validate_session_on_game_menu } from "../../store/auth";
  import { gameSessionStore, updateGameSession, fetchGameSession } from "../../store/gamesession-store";
  import { questionStore, fetchQuestion } from "../../store/question";
  import { goto } from "$app/navigation";
  import Sidebar from "../../components/Game/Sidebar.svelte";
  import ProgressModal from "../../components/Game/progressModal.svelte";
  import Background from '../../components/Game/background.svelte';
  import { starAnimationStore, addStarAnimation, removeStarAnimation } from "../../store/star-animation";

  let gameSession: GameSession | null;
  let current_question_index: number | null = null;
  let current_question_id: number | null = null;
  let question: Question | null = null;
  let question_loading: boolean = false;
  let answers: Answer[] = [];
  let parsedContent: Array<{type: 'text' | 'square', content?: string}> = [];
  let selectedanswer: number | null = null;
  let inputAnswer: string = '';
  let isScoreModalOpen = false;
  let isProgressModalOpen = false;
  let isAnswerCorrect: boolean = false;
  let isAnswerCorrect2: boolean = false;
  let questionContentElement: HTMLElement;
  let isSidebarOpen = false;
  let modalStarElements: HTMLElement[] = [];
  let sidebarProgressElement: HTMLElement | null = null;
  let animationCounter = 0; // Add unique counter for animation IDs

  $: gameSession = $gameSessionStore.currentSession;
  $: current_question_index = gameSession?.current_question_index ?? null;
  $: current_question_id = gameSession?.question_array[current_question_index ?? 0] ?? null;
  $: question = $questionStore.currentQuestion;
  $: question_loading = $questionStore.isLoading;
  $: answers = question?.answers ?? [];
  $: parsedContent = parseQuestionContent(question?.question_content || '');

  const api_url = import.meta.env.VITE_API_URL;

  function toggleSidebar() {
    isSidebarOpen = !isSidebarOpen;
  }

  function closeSidebar() {
    isSidebarOpen = false;
  }

  function selectChoice(id: number) {
    selectedanswer = selectedanswer === id ? null : id;
    console.log('Selected answer id:', id);
  }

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

  $: if(inputAnswer){   
    console.log('Input answer changed:', inputAnswer);
  }

  async function submitAnswers(){
    if(gameSession){
      if(question && (question.type === 'multiple_choice' && question.difficulty !== 'practice')){
        let is_correct = await getCorrectAnswer(selectedanswer ?? 0);
        if(is_correct){
          let result = await updateGameSession(gameSession, 3);
          isAnswerCorrect = true;
          if(result){
            console.log('Game session updated successfully');
            isScoreModalOpen = true;
            selectedanswer = null;
          }
        } else {
          let result = await updateGameSession(gameSession, 0);
          isAnswerCorrect = false;
          if(result){
            console.log('Game session updated successfully');
            isScoreModalOpen = true;
            selectedanswer = null;
          }
        }
      }else if(question && (question.type === 'short_answer' && question.difficulty !== 'practice')) {
        let is_correct = await getCorrectAnswer(answers[0]?.id ?? 0);
        console.log('id', answers[0]?.id);
        if(is_correct){
          let result = await updateGameSession(gameSession, 5);
          isAnswerCorrect = true;
          if(result){
            console.log('Game session updated successfully');
            isScoreModalOpen = true;
            inputAnswer = '';
          }
        } else {
          let result = await updateGameSession(gameSession, 0);
          isAnswerCorrect = false;
          if(result){
            console.log('Game session updated successfully');
            isScoreModalOpen = true;
            inputAnswer = '';
          }
        }
      }else if(question && question.type === 'multiple_answer'){
        let answer1 = inputAnswer;
        let answer2 = selectedanswer;
        let is_correct = await getCorrectMultipleAnswer(answer1, null);
        let is_correct2 = await getCorrectMultipleAnswer(null, answer2);
        let totalScore = 0;
        if(is_correct) totalScore += 5;
        if(is_correct2) totalScore += 5;
        let result;

        if(is_correct === false && is_correct2 === true){
          result = await updateGameSession(gameSession, totalScore, true);
          console.log('First answer incorrect, second answer correct');
        }else{
          result = await updateGameSession(gameSession, totalScore);
        }
        
        isAnswerCorrect = is_correct;
        isAnswerCorrect2 = is_correct2;
        if(result){
          console.log('Game session updated successfully');
          isScoreModalOpen = true;
          inputAnswer = '';
          selectedanswer = null;
        }
      }else if(question && (question.type === 'multiple_choice' && question.difficulty === 'practice')) {
        let is_correct = await getCorrectAnswer(selectedanswer ?? 0);
        console.log('id', selectedanswer);
        if(is_correct){
          let result = await updateGameSession(gameSession, 0);
          isAnswerCorrect = true;
          if(result){
            console.log('Game session updated successfully');
            isScoreModalOpen = true;
            inputAnswer = '';
          }
        } else {
          let result = await updateGameSession(gameSession, 0);
          isAnswerCorrect = false;
          if(result){
            console.log('Game session updated successfully');
            isScoreModalOpen = true;
            inputAnswer = '';
          }
        }
      }
    }
  }

  async function renderNextQuestion(){
    if(gameSession && current_question_index !== null && current_question_index < (gameSession.question_array.length)){
      console.log('🔄 Rendering next question...');
      // Reset animation flag before fetching next question
      hasTriggeredAnimation = false;
      await fetchQuestion(current_question_id ?? 0);
    }
  }

  async function getCorrectAnswer(id:number){
    if(question && question.type === 'multiple_choice'){
      let answer = answers.find(a => a.id === id);
      return answer?.is_correct === 1 ? true : false;
    }else if(question && (question.type === 'short_answer' || question.type === 'practice')) {
      let answer = answers[0];
      if(answer){
        let a = parseInt(answer.answer_text.trim().toLowerCase());
        let b = parseInt(inputAnswer.trim().toLowerCase());
        console.log('Comparing answers:', a, b, a === b);
        return a === b ? true : false;
      }
      return false;
    }else if(question && question.type === 'multiple_answer'){
      let answer = answers.find(a => a.id === id);
      if(answer){
        let correctAnswers = answers.filter(a => a.is_correct === 1).map(a => a.answer_text.trim().toLowerCase());
        let userAnswers = inputAnswer.split(',').map(ans => ans.trim().toLowerCase());
        console.log('Comparing multiple answers:', correctAnswers, userAnswers);
        return correctAnswers.length === userAnswers.length && correctAnswers.every(val => userAnswers.includes(val));
      }
      return false;
    }
  }

  async function getCorrectMultipleAnswer(answer1: string | null, answer2: number | null){
    if(question && question.type === 'multiple_answer'){
      if(answer1){
        let correct_answer: Answer | undefined = answers.find(a => a.is_correct === 1 && a.sub_type === 'input');
        let a = correct_answer ? parseInt(correct_answer.answer_text.trim().toLowerCase()) : 0;
        let b = parseInt(answer1.trim().toLowerCase());
        console.log('Comparing multiple answers:', a, b, a === b);
        return a === b;
      }else if(answer2){
        let correct_answer: Answer | undefined = answers.find(a => a.is_correct === 1 && a.sub_type !== 'input');
        console.log('Comparing multiple answers:', correct_answer?.id, answer2, correct_answer?.id === answer2);
        return correct_answer?.id === answer2;
      }
    }
    return false;
  }

  $: if (questionContentElement && question?.question_content && question.type !== 'multiple_choice') {
    setTimeout(() => {
      if (questionContentElement) {
        try {
          const inputs = questionContentElement.querySelectorAll('input[data-input-field]');
          inputs.forEach(input => {
            const inputElement = input as HTMLInputElement;
            inputElement.value = inputAnswer || '';
            inputElement.addEventListener('input', (e) => {
              inputAnswer = (e.target as HTMLInputElement).value;
            });
          });
        } catch (error) {
          console.log('Error setting up inputs:', error);
        }
      }
    }, 100); // Increased delay to ensure DOM is ready
  }
  
  onMount(async() => {
    await validate_session_on_game_menu();
    await fetchGameSession();
    await fetchQuestion(current_question_id ?? 0);
    if(!question){
      goto(`${base}/gamemenu`);
    }
    console.log('Mounted and fetched question:', question);
  });

  // Replace your animateStarsToSidebar function with this cleaner version:
  function animateStarsToSidebar() {
    console.log('🌟 Starting star animation...');
    
    // Try manual element finding if binding failed
    let starElements = modalStarElements;
    let progressElement = sidebarProgressElement;
    
    if (!starElements.length) {
      const foundStars = document.querySelectorAll('.star-wrapper.correct');
      starElements = Array.from(foundStars) as HTMLElement[];
    }
    
    if (!progressElement) {
      progressElement = document.querySelector('.score-progress') as HTMLElement;
    }
    
    if (!starElements.length || !progressElement) {
      console.log('❌ Animation cancelled - missing elements');
      return;
    }
    
    const correctStars = starElements.filter((element, index) => {
      if (!element) return false;
      
      if (question?.type !== 'multiple_answer') {
        return isAnswerCorrect;
      } else {
        if (isAnswerCorrect && isAnswerCorrect2) return index < 3;
        if (isAnswerCorrect && !isAnswerCorrect2) return index < 2;
        if (!isAnswerCorrect && isAnswerCorrect2) return index < 1;
        return false;
      }
    });
    
    if (correctStars.length === 0) {
      console.log('❌ No correct stars to animate');
      return;
    }
    
    const sidebarRect = progressElement.getBoundingClientRect();
    
    correctStars.forEach((starElement, index) => {
      if (!starElement) return;
      
      const starRect = starElement.getBoundingClientRect();
      const animationId = `star-${++animationCounter}-${index}`; // Use counter instead of timestamp
      
      setTimeout(() => {
        addStarAnimation({
          id: animationId,
          startX: starRect.left + starRect.width / 2,
          startY: starRect.top + starRect.height / 2,
          endX: sidebarRect.left + sidebarRect.width / 2,
          endY: sidebarRect.top + sidebarRect.height / 2,
          isAnimating: true
        });
        
        // Remove animation after completion
        setTimeout(() => {
          removeStarAnimation(animationId);
        }, 1500);
      }, index * 200);
    });
  }

  // Also add this to monitor the store
  $: console.log('starAnimationStore updated:', $starAnimationStore);

  // Remove the complex reactive statement and replace with simpler logic
  let hasTriggeredAnimation = false;
  let hasPlayedSound = false;
  
  // Play sound when score modal opens
  $: {
    if (isScoreModalOpen && !hasPlayedSound) {
      // Play appropriate sound based on answer correctness
      if (question?.type === 'multiple_answer') {
        // For multiple answer questions, play correct sound if at least one answer is correct
        playAnswerSound(isAnswerCorrect || isAnswerCorrect2);
      } else {
        playAnswerSound(isAnswerCorrect);
      }
      hasPlayedSound = true;
    } else if (!isScoreModalOpen) {
      hasPlayedSound = false; // Reset flag when modal closes
    }
  }
  
  $: {
    if (isScoreModalOpen && modalStarElements && modalStarElements.length > 0 && sidebarProgressElement && !hasTriggeredAnimation) {
      console.log('✅ All conditions met, triggering animation in 1 second...');
      hasTriggeredAnimation = true;
      // Wait for the star animation to complete first
      setTimeout(() => {
        console.log('🚀 Triggering star float animation...');
        animateStarsToSidebar();
      }, 1000);
    } else if (!isScoreModalOpen) {
      hasTriggeredAnimation = false; // Reset flag when modal closes
    }
  }

  function getScorePerDifficulty(difficulty: string): number {
    switch (difficulty) {
      case 'easy':
        return 3;
      case 'medium':
        return 5;
      case 'hard':
        return 10;
      case 'practice':
        return 0;
      default:
        return 0;
    }
  }

  function playAnswerSound(isCorrect: boolean) {
    try {
      const soundFile = isCorrect ? 'correct.mp3' : 'fail.mp3';
      const audio = new Audio(`${base}/sounds/${soundFile}`);
      audio.volume = 0.5; // Adjust volume as needed
      audio.play().catch(error => {
        console.warn('Could not play sound:', error);
      });
    } catch (error) {
      console.warn('Error creating audio:', error);
    }
  }

  function nextQuestion() {
    const partitive_tutorial_completed = localStorage.getItem('partitive_tutorial_completed');
    
    if(partitive_tutorial_completed === 'first_completed'){
      isScoreModalOpen = false;
      goto(`${base}/tutorial/partitive`);
    } else {
      isScoreModalOpen = false;
      setTimeout(renderNextQuestion, 100);
    }
  }
</script>

<style>
  @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@300;400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap');
  
  * {
    box-sizing: border-box;
  }
  .main-layout {
    display: flex;
    min-height: 100vh;
    width: 100%;
    overflow-x: hidden;
  }

  .sidebar-container {
    flex-shrink: 0;
    z-index: 10000;
    /* width: 20rem; */
  }

  .content-area {
    flex: 1;
    position: relative;
    overflow: hidden;
    min-width: 0; /* Prevents flex item from growing beyond container */
  }



  .game-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    position: relative;
    width: 100%;
    box-sizing: border-box;
  }

  .menu-card {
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

  .question-header {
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

  .question-header::before {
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
    background: white !important; /* Ensure white background with higher priority */
    padding: 2.5rem;
    border-bottom-left-radius: calc(2rem - 3px); /* Match card radius minus border */
    border-bottom-right-radius: calc(2rem - 3px);
    margin: 0; /* Remove any margins that might create gaps */
    flex: 1; /* Fill remaining space */
    min-height: 0; /* Allow flexbox to work properly */
    position: relative; /* Ensure proper positioning */
  }

  /* Ensure all content areas are white */
  .question-content-wrapper * {
    background-color: inherit;
  }

  .question-text {
    font-size: min(1.4rem, 3.5vw);
    color: #2d3748;
    margin: min(1.5rem, 3vh) 0;
    font-family: 'Nunito', sans-serif;
    font-weight: 600;
    line-height: 1.6;
  }

  .question-content {
    margin: min(2rem, 4vh) 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: min(1.5rem, 3vh);
  }

  .question-image {
    border-radius: min(1rem, 2vw);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
    max-width: 100%;
    width: 100%;
    height: auto;
    max-height: min(175px, 20vh);
    transition: transform 0.3s ease;
    object-fit: contain;
  }

  .question-image:hover {
    transform: scale(1.02);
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

  /* Input field styling for better scaling */
  :global(input[data-input-field]) {
    width: min(50px, 10vw) !important;
    min-width: 40px !important;
    max-width: 80px !important;
    font-size: min(1rem, 2.5vw) !important;
    padding: min(0.5rem, 1vw) !important;
    margin: 0 min(0.25rem, 0.5vw) !important;
    border-radius: min(0.25rem, 0.5vw) !important;
  }
  
  .choices-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    margin-top: 2.5rem;
    width: 100%;
  }

  @media (min-width: 768px) {
    .choices-container {
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
    }
  }
  
  .choice-btn {
    width: min(80%, 600px);
    padding: min(1.5rem, 3vh) min(2rem, 4vw);
    background: linear-gradient(145deg, #f8f9fa 0%, #e9ecef 50%, #dee2e6 100%);
    color: #2c3e50;
    font-family: 'Nunito', sans-serif;
    font-size: min(1.1rem, 2.8vw);
    font-weight: bold;
    border: 3px solid #adb5bd;
    border-radius: min(2.5rem, 5vw);
    box-shadow: 
      0 12px 25px rgba(0, 0, 0, 0.2),
      0 6px 15px rgba(0, 0, 0, 0.15),
      inset 0 3px 6px rgba(255, 255, 255, 0.8),
      inset 0 -3px 6px rgba(0, 0, 0, 0.1);
    cursor: pointer;
    transition: all 0.3s ease;
    outline: none;
    text-align: center;
    position: relative;
    overflow: hidden;
    min-height: 70px;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1.4;
    text-shadow: 1px 1px 3px rgba(255, 255, 255, 0.8), 0 1px 2px rgba(0, 0, 0, 0.2);
    -webkit-tap-highlight-color: transparent; /* Remove default touch highlight */
    touch-action: manipulation; /* Improve touch responsiveness */
  }
  
  .choice-btn::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    transition: left 0.6s ease;
  }
  
  .choice-btn:hover::before {
    left: 100%;
  }
  
  .choice-btn:hover {
    transform: translateY(-6px) scale(1.02);
    box-shadow: 
      0 18px 40px rgba(0, 0, 0, 0.25),
      0 10px 25px rgba(52, 152, 219, 0.2),
      inset 0 4px 8px rgba(255, 255, 255, 0.9),
      inset 0 -4px 8px rgba(52, 152, 219, 0.15);
    background: linear-gradient(145deg, #5dade2 0%, #3498db 50%, #2980b9 100%);
    color: white;
    border-color: #2980b9;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
  }
  
  .choice-btn.selected {
    background: linear-gradient(145deg, #5dade2 0%, #3498db 50%, #2980b9 100%);
    color: white;
    border-color: #2980b9;
    box-shadow: 
      0 15px 35px rgba(52, 152, 219, 0.3),
      0 8px 20px rgba(0, 0, 0, 0.15),
      inset 0 3px 6px rgba(255, 255, 255, 0.4),
      inset 0 -3px 6px rgba(41, 128, 185, 0.3);
    transform: translateY(-4px) scale(1.02);
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
  }
  
  .choice-btn:active {
    transform: translateY(-2px) scale(0.98);
    box-shadow: 
      0 8px 20px rgba(0, 0, 0, 0.2),
      0 4px 10px rgba(52, 152, 219, 0.15),
      inset 0 2px 4px rgba(0, 0, 0, 0.2),
      inset 0 -2px 4px rgba(255, 255, 255, 0.6);
  }

  /* Enhanced mobile touch feedback */
  @media (max-width: 768px) {
    .choice-btn:active {
      transform: translateY(-1px) scale(0.97);
      transition: all 0.1s ease;
    }

    .submit-btn:active {
      transform: translateY(-2px) scale(0.97);
      transition: all 0.1s ease;
    }

    .next-btn:active, .finish-btn:active {
      transform: translateY(-2px) scale(0.97);
      transition: all 0.1s ease;
    }

    .sidebar-toggle-btn:active {
      transform: translateY(1px) scale(0.95);
      transition: all 0.1s ease;
    }
  }

  .loading-spinner {
    display: inline-block;
    width: 40px;
    height: 40px;
    border: 4px solid rgba(102, 126, 234, 0.3);
    border-radius: 50%;
    border-top-color: #667eea;
    animation: spin 1s ease-in-out infinite;
    margin: 2rem auto;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .progress-indicator {
    position: absolute;
    bottom: -50px; /* Position it below the card */
    left: 50%;
    transform: translateX(-50%);
    background: #667eea;
    color: white;
    padding: 0.5rem 1rem;
    border-radius: 1rem;
    font-size: 0.9rem;
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
  }

  @media (max-width: 768px) {
    .menu-card {
      margin: 0.75rem;
      border-width: 3px; /* Keep desktop border width */
      border-radius: 1.75rem; /* Slightly less reduced */
      max-width: calc(100vw - 1.5rem);
      width: 100%;
      display: flex; /* Ensure flexbox layout on mobile */
      flex-direction: column;
    }
    
    .question-header {
      font-size: 1.6rem; /* Closer to desktop size */
      padding: 1.25rem 1.75rem; /* Better proportions */
      border-bottom-width: 3px; /* Keep desktop thickness */
    }
    
    .question-content-wrapper {
      padding: 1.5rem 1.25rem; /* Reduced padding for better space usage */
      background: white !important; /* Ensure white background on mobile */
      border-bottom-left-radius: calc(1.75rem - 3px); /* Match mobile card radius minus border */
      border-bottom-right-radius: calc(1.75rem - 3px);
      margin: 0; /* Remove any margins */
      flex: 1; /* Fill remaining space on mobile */
      min-height: 0; /* Allow flexbox to work properly */
    }
    
    .question-text {
      font-size: 1.3rem; /* Larger text */
      margin: 1rem 0; /* Reduced spacing */
    }
    
    .question-content {
      margin: 1.5rem 0; /* Reduced margin */
      gap: 1rem; /* Reduced gap */
    }
    
    .question-image {
      max-height: 160px; /* Less reduction from desktop */
      border-radius: 1rem; /* Keep desktop radius */
    }
    
    .choice-btn {
      padding: 1.4rem 1.75rem; /* More substantial padding */
      font-size: 1.05rem; /* Larger text */
      border-width: 3px; /* Keep desktop border */
      border-radius: 2.25rem; /* Less reduced radius */
      min-height: 65px; /* Maintain button height */
      width: min(85%, 650px); /* Slightly wider */
    }

    .choice-btn:hover {
      transform: translateY(-5px) scale(1.02); /* Closer to desktop effect */
    }

    .choice-btn.selected {
      transform: translateY(-3px) scale(1.02); /* Better selected state */
    }

    .submit-btn {
      border-width: 3px; /* Keep desktop border */
      border-radius: 2.25rem; /* Less reduced radius */
      padding: 1.125rem 2.75rem; /* Better proportions */
      font-size: 1.15rem; /* Larger text */
    }

    .submit-btn:hover {
      transform: translateY(-5px) scale(1.02); /* Closer to desktop effect */
    }

    .next-btn, .finish-btn {
      border-width: 3px; /* Keep desktop border */
      border-radius: 1.75rem; /* Less reduced radius */
      padding: 1.125rem 2.25rem; /* Better proportions */
      font-size: 1.15rem; /* Larger text */
    }

    .next-btn:hover, .finish-btn:hover {
      transform: translateY(-5px) scale(1.02); /* Closer to desktop effect */
    }

    .choices-container {
      margin-top: 1.5rem; /* Reduced margin for mobile */
      gap: 0.875rem; /* Reduced gap between choices */
    }

    .submit-container {
      margin-top: 1.5rem; /* Reduced margin for mobile */
    }
  }

  .submit-container {
    margin-top: 2rem;
    text-align: center;
    width: 100%;
  }

  .submit-btn {
    background: linear-gradient(145deg, #58d68d 0%, #27ae60 50%, #229954 100%);
    color: white;
    font-family: 'Nunito', sans-serif;
    font-size: min(1.2rem, 3vw);
    font-weight: bold;
    padding: min(1rem, 2vh) min(3rem, 6vw);
    border: 3px solid #229954;
    border-radius: min(2.5rem, 5vw);
    box-shadow: 
      0 12px 25px rgba(0, 0, 0, 0.2),
      0 6px 15px rgba(39, 174, 96, 0.2),
      inset 0 3px 6px rgba(255, 255, 255, 0.3),
      inset 0 -3px 6px rgba(34, 153, 84, 0.3);
    cursor: pointer;
    transition: all 0.3s ease;
    outline: none;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
    -webkit-tap-highlight-color: transparent; /* Remove default touch highlight */
    touch-action: manipulation; /* Improve touch responsiveness */
  }

  .submit-btn:hover {
    transform: translateY(-6px) scale(1.02);
    box-shadow: 
      0 18px 40px rgba(39, 174, 96, 0.35),
      0 10px 25px rgba(0, 0, 0, 0.2),
      inset 0 4px 8px rgba(255, 255, 255, 0.4),
      inset 0 -4px 8px rgba(30, 132, 73, 0.3);
    background: linear-gradient(145deg, #27ae60 0%, #229954 50%, #1e8449 100%);
    border-color: #1e8449;
  }

  .submit-btn:disabled {
    background: linear-gradient(145deg, #cbd5e0 0%, #a0aec0 50%, #94a3b8 100%);
    color: #64748b;
    border-color: #94a3b8;
    cursor: not-allowed;
    box-shadow: 
      0 4px 12px rgba(0, 0, 0, 0.1),
      inset 0 2px 4px rgba(255, 255, 255, 0.5),
      inset 0 -2px 4px rgba(0, 0, 0, 0.1);
    transform: none;
    text-shadow: 1px 1px 2px rgba(255, 255, 255, 0.5);
  }

  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    backdrop-filter: blur(4px);
    animation: fadeIn 0.3s ease;
  }

  @keyframes fadeIn {
    0% { opacity: 0; }
    100% { opacity: 1; }
  }

  .score-modal {
    background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
    border-radius: min(2rem, 4vw);
    box-shadow: 
      0 25px 60px rgba(0, 0, 0, 0.4),
      0 15px 40px rgba(52, 152, 219, 0.3),
      inset 0 2px 4px rgba(255, 255, 255, 0.1);
    padding: 0;
    max-width: min(500px, 80vw);
    width: min(90%, 450px);
    text-align: center;
    position: relative;
    border: 3px solid #f39c12;
    animation: modalSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  @keyframes modalSlideIn {
    0% {
      opacity: 0;
      transform: translateY(-50px) scale(0.9);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .modal-header {
    background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
    color: white;
    padding: 1.5rem 2rem;
    margin: 0;
    border-bottom: 3px solid #d35400;
    position: relative;
    overflow: hidden;
  }

  .modal-header::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    animation: shimmer 3s infinite;
  }

  .modal-header h2 {
    margin: 0;
    font-family: 'Fredoka', cursive;
    font-size: 1.8rem;
    font-weight: 600;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  }

  .score-content {
    padding: 2rem;
    background: white;
    overflow-y: auto;
    flex: 1;
    min-height: 0;
  }

  .score-display {
    margin-bottom: 2rem;
  }

  .current-score {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1rem;
    padding: 1rem;
    background: linear-gradient(135deg, #f8fafc, #e2e8f0);
    border-radius: 1rem;
    border: 1px solid rgba(102, 126, 234, 0.1);
  }

  .score-label {
    font-family: 'Nunito', sans-serif;
    font-size: 1.1rem;
    font-weight: 600;
    color: #4a5568;
  }

  .score-value {
    font-family: 'Fredoka', cursive;
    font-size: 1.5rem;
    font-weight: 700;
    color: #667eea;
  }

  .progress-bar {
    width: 100%;
    height: 12px;
    background: #e2e8f0;
    border-radius: 6px;
    overflow: hidden;
    margin-top: 1rem;
    box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .progress-fill {
    height: 100%;
    background: linear-gradient(135deg, #667eea, #764ba2);
    border-radius: 6px;
    transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 2px 4px rgba(102, 126, 234, 0.3);
  }

  .question-progress {
    background: linear-gradient(135deg, #f093fb, #f5576c);
    color: white;
    padding: 0.75rem 1.5rem;
    border-radius: 1.5rem;
    font-family: 'Nunito', sans-serif;
    font-weight: 600;
    font-size: 1rem;
    display: inline-block;
    box-shadow: 0 4px 12px rgba(240, 147, 251, 0.3);
  }

  .modal-actions {
    padding: 1.5rem 2rem 2rem;
    flex-shrink: 0;
    background: white;
    border-top: 1px solid rgba(0, 0, 0, 0.05);
  }

  .next-btn, .finish-btn {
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
    width: 100%;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
    -webkit-tap-highlight-color: transparent; /* Remove default touch highlight */
    touch-action: manipulation; /* Improve touch responsiveness */
  }

  .next-btn:hover, .finish-btn:hover {
    transform: translateY(-6px) scale(1.02);
    box-shadow: 
      0 18px 40px rgba(52, 152, 219, 0.35),
      0 10px 25px rgba(0, 0, 0, 0.2),
      inset 0 4px 8px rgba(255, 255, 255, 0.4),
      inset 0 -4px 8px rgba(41, 128, 185, 0.3);
    background: linear-gradient(145deg, #3498db 0%, #2980b9 50%, #2471a3 100%);
    border-color: #2471a3;
  }

  .finish-btn {
    background: linear-gradient(145deg, #ec7063 0%, #e74c3c 50%, #c0392b 100%);
    border-color: #c0392b;
    box-shadow: 
      0 12px 25px rgba(0, 0, 0, 0.2),
      0 6px 15px rgba(231, 76, 60, 0.2),
      inset 0 3px 6px rgba(255, 255, 255, 0.3),
      inset 0 -3px 6px rgba(192, 57, 43, 0.3);
  }

  .finish-btn:hover {
    background: linear-gradient(145deg, #e74c3c 0%, #c0392b 50%, #a93226 100%);
    border-color: #a93226;
    box-shadow: 
      0 18px 40px rgba(231, 76, 60, 0.35),
      0 10px 25px rgba(0, 0, 0, 0.2),
      inset 0 4px 8px rgba(255, 255, 255, 0.4),
      inset 0 -4px 8px rgba(169, 50, 38, 0.3);
  }

  @media (max-width: 768px) {
    .score-modal {
      width: 92%; /* Slightly less wide for better proportions */
      max-width: 420px; /* Maintain reasonable max width */
      max-height: 88vh; /* More generous height */
      margin: 0.75rem;
      border-width: 3px; /* Keep desktop border width */
      border-radius: 1.75rem; /* Less reduced radius */
    }
    
    .modal-header {
      border-bottom-width: 3px; /* Keep desktop thickness */
      padding: 1.375rem 1.75rem; /* Better proportions */
    }
    
    .modal-header h2 {
      font-size: 1.65rem; /* Closer to desktop size */
    }
    
    .score-content {
      padding: 1.75rem; /* More generous padding */
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
    }
    
    .score-label {
      font-size: 1.05rem; /* Larger text */
    }
    
    .score-value {
      font-size: 1.4rem; /* Larger value display */
    }

    .current-score {
      padding: 1.125rem; /* More padding */
      border-radius: 1.125rem; /* Better radius */
    }

    .progress-bar {
      height: 14px; /* Slightly larger progress bar */
      border-radius: 7px;
      margin-top: 1.125rem;
    }

    .question-progress {
      padding: 0.875rem 1.625rem; /* Better padding */
      border-radius: 1.625rem; /* Better radius */
      font-size: 1.05rem; /* Larger text */
    }

    .modal-actions {
      padding: 1.25rem 1.75rem 1.75rem; /* More generous padding */
    }
  }

  .incorrect-answer-section {
    margin-top: 1.5rem;
    padding: 1.5rem;
    background: linear-gradient(135deg, #fed7d7, #feb2b2);
    border-radius: 1.25rem;
    border: 2px solid #fc8181;
    animation: fadeInUp 0.5s ease-out;
  }

  .incorrect-message {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    font-family: 'Nunito', sans-serif;
    font-size: 1.2rem;
    font-weight: 600;
    color: #742a2a;
    margin-bottom: 1rem;
  }

  .incorrect-icon {
    font-size: 1.5rem;
    animation: bounce 0.6s ease-in-out;
  }

  .solution-container {
    margin-top: 1rem;
  }

  .solution-label {
    font-family: 'Fredoka', cursive;
    font-size: 1.1rem;
    font-weight: 600;
    color: #742a2a;
    margin-bottom: 0.75rem;
    text-align: center;
  }

  .solution-image-wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
    background: white;
    padding: 1rem;
    border-radius: 1rem;
    box-shadow: 0 4px 12px rgba(116, 42, 42, 0.2);
  }

  .solution-image {
    border-radius: 0.75rem;
    max-width: 100%;
    height: auto;
    max-height: 200px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    transition: transform 0.3s ease;
  }

  .solution-image:hover {
    transform: scale(1.02);
  }

  @keyframes fadeInUp {
    0% {
      opacity: 0;
      transform: translateY(20px);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes bounce {
    0%, 20%, 53%, 80%, 100% {
      transform: translateY(0);
    }
    40%, 43% {
      transform: translateY(-8px);
    }
    70% {
      transform: translateY(-4px);
    }
    90% {
      transform: translateY(-2px);
    }
  }

  @media (max-width: 768px) {
    .incorrect-answer-section {
      padding: 1.25rem; /* More generous padding */
      margin-top: 1.25rem;
      border-radius: 1.125rem; /* Better radius */
      border-width: 2px; /* Maintain substantial border */
    }
    
    .incorrect-message {
      font-size: 1.1rem; /* Larger text */
      gap: 0.625rem; /* Better spacing */
    }
    
    .solution-label {
      font-size: 1.05rem; /* Slightly larger */
      margin-bottom: 0.875rem; /* Better spacing */
    }
    
    .solution-image-wrapper {
      padding: 1rem; /* More padding */
      border-radius: 1rem; /* Better radius */
    }
    
    .solution-image {
      max-height: 170px; /* Less reduction from desktop */
      border-radius: 0.875rem; /* Better radius */
    }
  }

  .correct-answer-section {
    margin-top: 1.5rem;
    padding: 1.5rem;
    background: linear-gradient(135deg, #d4edda, #c3e6cb);
    border-radius: 1.25rem;
    border: 2px solid #28a745;
    animation: fadeInUp 0.5s ease-out;
  }

  .correct-message {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    font-family: 'Nunito', sans-serif;
    font-size: 1.2rem;
    font-weight: 600;
    color: #155724;
    margin: 0;
  }

  .correct-icon {
    font-size: 1.5rem;
    animation: pulse 0.8s ease-in-out;
  }

  @keyframes pulse {
    0% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.2);
    }
    100% {
      transform: scale(1);
    }
  }

  @media (max-width: 768px) {
    .correct-answer-section {
      padding: 1.25rem; /* More generous padding */
      margin-top: 1.25rem;
      border-radius: 1.125rem; /* Better radius */
      border-width: 2px; /* Maintain substantial border */
    }
    
    .correct-message {
      font-size: 1.1rem; /* Larger text */
      gap: 0.625rem; /* Better spacing */
    }
  }

  .star-rating-container {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 1rem;
    padding: 1.5rem;
    margin: 0 auto;
  }

  .star-wrapper {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .star-wrapper.correct {
    animation: starBounceIn 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
    opacity: 0;
    transform: scale(0);
  }

  .star-wrapper.incorrect {
    animation: starFadeIn 0.4s ease-out forwards;
    opacity: 0;
  }

  .star-icon {
    position: relative;
    z-index: 2;
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
  }

  .correct-star {
    color: #fbbf24;
    fill: #fbbf24;
    animation: starPulse 2s ease-in-out infinite;
  }

  .incorrect-star {
    color: #9ca3af;
    fill: transparent;
    stroke: #9ca3af;
    stroke-width: 2;
    transition: all 0.3s ease;
  }

  .star-glow {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 4rem;
    height: 4rem;
    background: radial-gradient(circle, rgba(251, 191, 36, 0.3) 0%, transparent 70%);
    border-radius: 50%;
    z-index: 1;
    animation: glowPulse 2s ease-in-out infinite;
  }

  @keyframes starBounceIn {
    0% {
      opacity: 0;
      transform: scale(0) rotate(-180deg);
    }
    50% {
      opacity: 1;
      transform: scale(1.2) rotate(-90deg);
    }
    100% {
      opacity: 1;
      transform: scale(1) rotate(0deg);
    }
  }

  @keyframes starFadeIn {
    0% {
      opacity: 0;
      transform: translateY(10px);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes starPulse {
    0%, 100% {
      transform: scale(1);
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
    }
    50% {
      transform: scale(1.1);
      filter: drop-shadow(0 4px 8px rgba(251, 191, 36, 0.3));
    }
  }

  @keyframes glowPulse {
    0%, 100% {
      opacity: 0.3;
      transform: translate(-50%, -50%) scale(1);
    }
    50% {
      opacity: 0.6;
      transform: translate(-50%, -50%) scale(1.1);
    }
  }

  @media (max-width: 768px) {
    .star-rating-container {
      gap: 0.875rem; /* Better spacing */
      padding: 1.25rem; /* More padding */
    }
    
    .star-icon {
      width: 2.75rem; /* Larger stars */
      height: 2.75rem;
    }
    
    .star-glow {
      width: 3.5rem; /* Proportional glow */
      height: 3.5rem;
    }
  }

  .mobile-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: min(4rem, 8vh);
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(20px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.2);
    z-index: 1000;
    display: none;
    align-items: center;
    justify-content: space-between;
    padding: 0 min(1rem, 2vw);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  }

  .mobile-logo img {
    height: min(2rem, 4vh);
    width: auto;
  }

  .sidebar-toggle-btn {
    background: rgba(255, 255, 255, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.3);
    border-radius: 0.75rem;
    padding: 0.75rem;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    backdrop-filter: blur(10px);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .sidebar-toggle-btn:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.2);
  }

  .sidebar-toggle-btn:active {
    transform: translateY(0);
  }

  /* Mobile specific styles */
  @media (max-width: 768px) {
    .mobile-header {
      display: flex;
      height: 4.5rem; /* Slightly taller for better proportions */
      padding: 0 1.25rem; /* More generous padding */
    }

    .mobile-logo img {
      height: 2.25rem; /* Slightly larger logo */
    }

    .sidebar-toggle-btn {
      padding: 0.875rem; /* Better padding */
      border-radius: 0.875rem; /* Better radius */
    }
    
    .game-container {
      padding-top: 5.5rem; /* Adjust for new header height */
      padding-left: 1rem;
      padding-right: 1rem;
    }
    
    .content-area {
      overflow-x: hidden; /* Prevent horizontal scroll when sidebar is open */
    }
  }

  /* Additional breakpoint for very small screens */
  @media (max-width: 480px) {
    .menu-card {
      margin: 0.5rem;
      max-width: calc(100vw - 1rem);
      display: flex; /* Ensure flexbox layout on very small screens */
      flex-direction: column;
    }
    
    .question-content-wrapper {
      padding: 1.25rem 1rem; /* Further reduced padding for very small screens */
      background: white !important; /* Ensure white background on small screens */
      border-bottom-left-radius: calc(1.75rem - 3px); /* Match card radius minus border */
      border-bottom-right-radius: calc(1.75rem - 3px);
      margin: 0; /* Remove any margins */
      flex: 1; /* Fill remaining space on very small screens */
      min-height: 0; /* Allow flexbox to work properly */
    }
    
    .choice-btn {
      width: min(90%, 700px);
      padding: 1.25rem 1.5rem;
      font-size: 1rem;
    }

    .score-modal {
      width: 95%;
      margin: 0.5rem;
    }
    
    .score-content {
      padding: 1.5rem;
    }
  }

  /* Breakpoint for larger tablets */
  @media (min-width: 769px) and (max-width: 1024px) {
    .menu-card {
      max-width: 850px;
    }
    
    .question-header {
      font-size: 1.7rem;
    }
    
    .choice-btn {
      width: min(75%, 650px);
      font-size: 1.05rem;
    }
  }

  /* Add these styles to your existing <style> section */
.floating-star {
  position: fixed;
  pointer-events: none;
  z-index: 10001;
  animation: floatToSidebar 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
}

@keyframes floatToSidebar {
  0% {
    transform: translate(0, 0) scale(1) rotate(0deg);
    opacity: 1;
  }
  50% {
    transform: translate(
      calc(var(--end-x) * 0.3), 
      calc(var(--end-y) * 0.5)
    ) scale(0.8) rotate(180deg);
    opacity: 0.8;
  }
  90% {
    transform: translate(
      var(--end-x), 
      var(--end-y)
    ) scale(0.3) rotate(340deg);
    opacity: 0.6;
  }
  100% {
    transform: translate(
      var(--end-x), 
      var(--end-y)
    ) scale(0.1) rotate(360deg);
    opacity: 0;
  }
}

.progress-fill.star-boost {
  animation: progressBoost 0.8s ease-out;
}

@keyframes progressBoost {
  0% {
    box-shadow: 0 0 8px rgba(240, 147, 251, 0.5);
  }
  50% {
    box-shadow: 0 0 20px rgba(251, 191, 36, 0.8), 0 0 40px rgba(251, 191, 36, 0.4);
    filter: brightness(1.3);
  }
  100% {
    box-shadow: 0 0 8px rgba(240, 147, 251, 0.5);
    filter: brightness(1);
  }
}

/* Targeted optimization for 125% Windows display scaling */
@media screen and (min-resolution: 1.25dppx) {
  .main-layout {
    font-size: 15px;
  }
  
  /* .sidebar-container {
    width: 18rem;
  } */
  
  .menu-card {
    max-width: 800px;
  }
  
  .question-header {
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
  
  .question-image {
    max-height: 150px;
  }
  
  .question-content-text {
    font-size: 1.1rem;
    gap: 0.4rem;
  }
  
  .choice-btn {
    font-size: 1rem;
    padding: 1.25rem 1.75rem;
  }
  
  .submit-btn {
    font-size: 1.1rem;
    padding: 0.875rem 2.5rem;
  }
  
  .score-modal {
    max-width: 450px;
    width: 85%;
  }
}

/* Specific adjustments for Windows 120 DPI (125% scaling) */
@media screen and (resolution: 120dpi) {
  .game-container {
    padding: 0.75rem;
  }
  
  .menu-card {
    max-width: 750px;
  }
  
  .question-header {
    font-size: 1.5rem;
  }
  
  .choice-btn {
    width: 75%;
    font-size: 0.95rem;
    padding: 1.125rem 1.5rem;
  }
}
</style>

<div class="main-layout">
  <!-- Floating Stars Animation Layer - Add this right after main-layout div -->
  {#each $starAnimationStore as animation (animation.id)}
    <div 
      class="floating-star"
      style="
        left: {animation.startX}px; 
        top: {animation.startY}px;
        --end-x: {animation.endX - animation.startX}px;
        --end-y: {animation.endY - animation.startY}px;
      "
    >
      <Star class="w-8 h-8 text-yellow-400 fill-current" />
    </div>
  {/each}

  <!-- Mobile Header -->
  <div class="mobile-header">
    <div class="mobile-logo">
        <img src="/images/logo.png" alt="Proporio Logo">
    </div>
    <button class="sidebar-toggle-btn" on:click={toggleSidebar} title="Open Menu">
      <Menu class="w-6 h-6 text-white" />
    </button>
  </div>

  <div class="sidebar-container">
    <Sidebar 
      isOpen={isSidebarOpen} 
      onClose={closeSidebar} 
      bind:progressElement={sidebarProgressElement}
    />
  </div>

  <div class="content-area">
    <Background />

    <div class="game-container">
      {#if question_loading}
        <div class="menu-card">
          <div class="question-header">Loading Question...</div>
          <div class="question-content-wrapper">
            <div class="loading-spinner"></div>
          </div>
        </div>
      {:else if current_question_id !== null && question !== null}
        <div class="menu-card">
          <div class="question-header">Question {current_question_index + 1} of {gameSession.question_array.length}</div>
          
          <div class="question-content-wrapper">
            <div class="question-text">{question?.question_text}</div>
          
            <div class="question-content">
              {#if question?.image?.path}
                <img 
                  src={`${api_url}/storage/${question.image.path}`} 
                  alt={question.image.alt_text || 'Question image'} 
                  class="question-image"
                />
              {/if}
              
              {#if question && question.type === 'multiple_choice'}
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
              {:else}
                <div class="question-content-text" bind:this={questionContentElement}>
                  {@html 
                    question?.question_content?.replace(/\[\]/g, 
                      '<input type="number" class="w-[50px] border-2 border-black rounded-none font-nunito text-base font-medium bg-white text-gray-700 px-2 mx-1 no-spinner focus:outline-none focus:border-blue-500 focus:shadow-lg focus:shadow-blue-200" data-input-field/>')}
                </div>
              {/if}
            </div>
          
          {#if question && question.type === 'multiple_choice'}
            <div class="choices-container">
              {#each answers as answer, index}
                <button 
                  class="choice-btn {selectedanswer === answer.id ? 'selected' : ''}" 
                  on:click={() => selectChoice(answer.id)}
                  style="animation-delay: {index * 0.1}s"
                >
                  {answer?.answer_text}
                </button>
              {/each}
            </div>
          {:else if question && question.type === 'multiple_answer'}
            <div class="choices-container">
              {#each answers as answer, index}
                {#if answer.sub_type !== 'input'}
                  <button 
                    class="choice-btn {selectedanswer === answer.id ? 'selected' : ''}" 
                    on:click={() => selectChoice(answer.id)}
                    style="animation-delay: {index * 0.1}s"
                  >
                    {answer?.answer_text}
                  </button>
                {/if}
              {/each}
            </div>
          {/if}
            <div class="submit-container">
              <button 
                class="submit-btn" 
                on:click={submitAnswers}
                disabled={
                  (question?.type === 'multiple_choice' && selectedanswer === null) || 
                  (question?.type === 'short_answer' && (inputAnswer === null || inputAnswer === '')) ||
                  (question?.type === 'multiple_answer' && (selectedanswer === null || (inputAnswer === null || inputAnswer === '')))
                }
              >Submit Answer</button>
            </div>
          </div>
        </div>
      {/if}

      {#if isScoreModalOpen}
        <div class="modal-overlay">
          <div class="score-modal" on:click|stopPropagation>
            <div class="modal-header">
              <h2>Question Complete!</h2>
            </div>
            
            <div class="score-content">
              <div class="p-4 flex flex-row justify-center items-center space-x-2">
                {#if question && question.type !== 'multiple_answer'}
                  {#if isAnswerCorrect}
                    <div class="star-rating-container">
                      {#each Array(3) as _, index}
                        <div class="star-wrapper correct" style="animation-delay: {index * 0.2}s" bind:this={modalStarElements[index]}>
                          <Star class="star-icon correct-star text-yellow-400 w-12 h-12" />
                          <div class="star-glow"></div>
                        </div>
                      {/each}
                    </div>
                  {:else}
                    <div class="star-rating-container">
                      {#each Array(3) as _, index}
                        <div class="star-wrapper incorrect" style="animation-delay: {index * 0.1}s">
                          <Star class="star-icon incorrect-star w-12 h-12" />
                        </div>
                      {/each}
                    </div>
                  {/if}
                {:else}
                  {#if isAnswerCorrect && isAnswerCorrect2}
                    <div class="star-rating-container">
                      {#each Array(3) as _, index}
                        <div class="star-wrapper correct" style="animation-delay: {index * 0.2}s" bind:this={modalStarElements[index]}>
                          <Star class="star-icon correct-star text-yellow-400 w-12 h-12" />
                          <div class="star-glow"></div>
                        </div>
                      {/each}
                    </div>
                  {:else if isAnswerCorrect && !isAnswerCorrect2}
                    <div class="star-rating-container">
                      {#each Array(2) as _, index}
                        <div class="star-wrapper correct" style="animation-delay: {index * 0.2}s" bind:this={modalStarElements[index]}>
                          <Star class="star-icon correct-star text-yellow-400 w-12 h-12" />
                          <div class="star-glow"></div>
                        </div>
                      {/each}
                    </div>
                  {:else if !isAnswerCorrect && isAnswerCorrect2}
                    <div class="star-rating-container">
                      {#each Array(1) as _, index}
                        <div class="star-wrapper correct" style="animation-delay: {index * 0.2}s" bind:this={modalStarElements[index]}>
                          <Star class="star-icon correct-star text-yellow-400 w-12 h-12" />
                          <div class="star-glow"></div>
                        </div>
                      {/each}
                    </div>
                  {:else}
                    <div class="star-rating-container">
                      {#each Array(3) as _, index}
                        <div class="star-wrapper incorrect" style="animation-delay: {index * 0.1}s">
                          <Star class="star-icon incorrect-star w-12 h-12" />
                        </div>
                      {/each}
                    </div>
                  {/if}
                {/if}
              </div>
              {#if gameSession}
                <div class="score-display">
                  <div class="current-score">
                    <span class="score-label">Current Score</span>
                    <span class="score-value">{gameSession.score}</span>
                  </div>
                  
                  <div class="progress-bar">
                    <div class="progress-fill" style="width: {(gameSession.score / (gameSession.question_array.length * getScorePerDifficulty(gameSession.difficulty))) * 100}%"></div>
                  </div>
                </div>
                
                <div class="question-progress">
                  <span>Question {(current_question_index ?? 0)} of {gameSession.question_array.length}</span>
                </div>

                {#if !isAnswerCorrect}
                  <div class="incorrect-answer-section">
                    <div class="incorrect-message">
                      <span class="incorrect-icon">❌</span>
                      Incorrect Answer. Better luck next time!
                    </div>
                    {#if question?.solution_image?.path}
                      <div class="solution-container">
                        <div class="solution-label">Solution:</div>
                        <div class="solution-image-wrapper">
                          <img 
                            src={`${api_url}/storage/${question.solution_image.path}`} 
                            alt={question.solution_image.alt_text || 'Solution image'} 
                            class="solution-image"
                          />
                        </div>
                      </div>
                    {/if}
                  </div>
                {:else}
                  <div class="correct-answer-section">
                    <div class="correct-message">
                      <span class="correct-icon">✅</span>
                      Correct Answer! Well done!
                    </div>
                  </div>
                {/if}
              {/if}
            </div>
            
            <div class="modal-actions">
              {#if gameSession && current_question_index !== null && current_question_index < gameSession.question_array.length}
                <button class="next-btn" on:click={() => { 
                  nextQuestion();
                }}>
                  Next Question
                </button>
              {:else}
                <button class="finish-btn" on:click={() => {
                  isScoreModalOpen = false; 
                  if('partitive_tutorial_completed' in localStorage) {
                    localStorage.removeItem('partitive_tutorial_completed');
                  }
                  isProgressModalOpen = true;
                  }}>
                  Finish Game
                </button>
              {/if}
            </div>
          </div>
        </div>
      {/if}
    </div>
  </div>
</div>

<!-- Progress Modal -->
<ProgressModal 
  bind:isProgressModalOpen={isProgressModalOpen}
  source="gamesession"
  closable={false}
  on:close={() => isProgressModalOpen = false}
/>