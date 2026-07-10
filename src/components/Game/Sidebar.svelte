<script lang="ts">
    import { onMount } from "svelte";
    import { base } from "$app/paths";
    import { goto } from "$app/navigation";
    import { authStore } from "../../store/auth";
    import type { User } from "../../lib/helpers/user";
    import type { GameSession } from "../../lib/helpers/gamesession";
    import { gameSessionStore } from "../../store/gamesession-store";
    import { musicStore, toggleMusic } from "../../store/music";
    import {
        Pause,
        Volume2,
        VolumeOff,
        Home,
        Trophy,
        Target,
        X
    } from "@lucide/svelte";
    import { on } from "svelte/events";

    export let isOpen = false;
    export let onClose = () => {};

    export let progressElement: HTMLElement | null = null;

    let user: User | null;
    let gameSession: GameSession | null;

    $: isPlaying = $musicStore.isPlaying;
    $: user = $authStore.user;
    $: gameSession = $gameSessionStore.currentSession;

    let scorePerQuestion = 0;
    let totalPossibleScore = 0;

    $: if(gameSession){
        if(gameSession.difficulty === 'easy'){
            scorePerQuestion = 3;
        }else if(gameSession.difficulty === 'medium'){
            scorePerQuestion = 5;
        }else if(gameSession.difficulty === 'hard'){
            scorePerQuestion = 10;
        }else if(gameSession.difficulty === 'practice'){
            scorePerQuestion = 0;
        }
        totalPossibleScore = scorePerQuestion * gameSession?.question_array.length;
    }

    let api_url = import.meta.env.VITE_API_URL;

    onMount(() => {
        user = $authStore.user;
        console.log('User data in sidebar:', user);
        gameSession = $gameSessionStore.currentSession;
        isPlaying = $musicStore.isPlaying;
    });
</script>

<style>
  @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@300;400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap');
  
  .sidebar-overlay {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.5);
    z-index: 9998;
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
    backdrop-filter: blur(4px);
  }

  .sidebar-overlay.open {
    opacity: 1;
    visibility: visible;
  }
  
  .sidebar {
    position: fixed;
    right: 0;
    top: 0;
    height: 100vh;
    width: 20rem;
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(20px);
    border-left: 1px solid rgba(255, 255, 255, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.18);
    box-shadow: 
      -10px 0 40px rgba(0, 0, 0, 0.4),
      0 8px 32px rgba(0, 0, 0, 0.37);
    z-index: 9999;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    overflow: hidden;
    transform: translateX(100%);
    transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .sidebar.open {
    transform: translateX(0);
  }



  .sidebar-content {
    padding: 2rem 1.5rem;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2rem;
  }

  .controls-section {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
  }

  .close-btn {
    background: #e74c3c;
    border: 2px solid #c0392b;
    border-radius: 50%;
    width: 2.5rem;
    height: 2.5rem;
    cursor: pointer;
    color: white;
    font-weight: bold;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .close-btn:hover {
    background: #c0392b;
    transform: scale(1.1);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
  }

  .music-btn {
    background: rgba(255, 255, 255, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.3);
    border-radius: 1rem;
    padding: 0.75rem;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    backdrop-filter: blur(10px);
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .music-btn:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.2);
  }

  .user-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(15px);
    border-radius: 1.5rem;
    padding: 2rem 1.5rem;
    border: 1px solid rgba(255, 255, 255, 0.3);
    box-shadow: 
      0 8px 32px rgba(0, 0, 0, 0.37),
      inset 0 1px 0 rgba(255, 255, 255, 0.5);
    animation: fadeInUp 0.8s ease-out 0.2s both;
  }

  .user-avatar {
    width: 8rem;
    height: 8rem;
    border-radius: 50%;
    border: 3px solid #f39c12;
    box-shadow: 
      0 8px 25px rgba(243, 156, 18, 0.3),
      0 4px 12px rgba(0, 0, 0, 0.1);
    margin-bottom: 1rem;
    transition: all 0.3s ease;
    object-fit: cover;
  }

  .user-avatar:hover {
    transform: scale(1.05);
    box-shadow: 
      0 12px 35px rgba(243, 156, 18, 0.4),
      0 6px 18px rgba(0, 0, 0, 0.15);
  }

  .user-name {
    font-family: 'Fredoka', cursive;
    font-size: 1.25rem;
    font-weight: 600;
    color: white;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
    margin: 0;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .score-section {
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(15px);
    border-radius: 1.5rem;
    padding: 1.5rem;
    border: 1px solid rgba(255, 255, 255, 0.3);
    box-shadow: 
      0 8px 32px rgba(0, 0, 0, 0.37),
      inset 0 1px 0 rgba(255, 255, 255, 0.5);
    animation: fadeInUp 0.8s ease-out 0.4s both;
  }

  .score-header {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    margin-bottom: 1rem;
  }

  .score-title {
    font-family: 'Fredoka', cursive;
    font-size: 1.1rem;
    font-weight: 600;
    color: white;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
    margin: 0;
  }

  .trophy-icon {
    color: #f39c12;
    filter: drop-shadow(0 2px 4px rgba(243, 156, 18, 0.3));
  }

  .score-display {
    text-align: center;
  }

  .score-value {
    font-family: 'Nunito', sans-serif;
    font-size: 1.5rem;
    font-weight: 800;
    color: white;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
    margin-bottom: 1rem;
    display: block;
  }

  .score-progress {
    width: 100%;
    height: 8px;
    background: #ecf0f1;
    border-radius: 4px;
    overflow: hidden;
    box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.1);
  }

  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #3498db, #2980b9);
    border-radius: 4px;
    transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 0 8px rgba(52, 152, 219, 0.5);
  }

  .difficulty-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    background: #f8f9fa;
    border: 2px solid #dee2e6;
    border-radius: 1rem;
    padding: 0.5rem 1rem;
    font-family: 'Nunito', sans-serif;
    font-size: 0.875rem;
    font-weight: 600;
    color: #495057;
    text-shadow: 1px 1px 2px rgba(255, 255, 255, 0.8);
    text-transform: capitalize;
    margin-top: 0.5rem;
  }

  .difficulty-easy { 
    background: #d4edda; 
    border-color: #c3e6cb; 
    color: #155724; 
  }
  .difficulty-medium { 
    background: #fff3cd; 
    border-color: #ffeaa7; 
    color: #856404; 
  }
  .difficulty-hard { 
    background: #f8d7da; 
    border-color: #f5c6cb; 
    color: #721c24; 
  }

  .bottom-section {
    padding: 1.5rem;
    border-top: 1px solid rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.05);
    backdrop-filter: blur(10px);
  }

  .main-menu-btn {
    width: 100%;
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(15px);
    color: white;
    font-family: 'Nunito', sans-serif;
    font-size: 1rem;
    font-weight: bold;
    padding: 1rem 1.5rem;
    border: 1px solid rgba(255, 255, 255, 0.3);
    border-radius: 2rem;
    box-shadow: 
      0 8px 32px rgba(0, 0, 0, 0.37),
      inset 0 1px 0 rgba(255, 255, 255, 0.5);
    cursor: pointer;
    transition: all 0.3s ease;
    outline: none;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
  }

  .main-menu-btn:hover {
    transform: translateY(-6px) scale(1.02);
    background: rgba(255, 255, 255, 0.3);
    backdrop-filter: blur(20px);
    box-shadow: 
      0 12px 40px rgba(0, 0, 0, 0.4),
      inset 0 2px 0 rgba(255, 255, 255, 0.6);
    border-color: rgba(255, 255, 255, 0.4);
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.6);
  }

  .main-menu-btn:active {
    transform: translateY(-2px) scale(0.98);
    background: rgba(255, 255, 255, 0.15);
    box-shadow: 
      0 6px 24px rgba(0, 0, 0, 0.3),
      inset 0 1px 0 rgba(255, 255, 255, 0.4);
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

  @keyframes floatToSidebar {
  0% {
    transform: translate(0, 0) scale(1) rotate(0deg);
    opacity: 1;
  }
  50% {
    transform: translate(
      calc((var(--end-x) - var(--start-x, 0)) * 0.3), 
      calc((var(--end-y) - var(--start-y, 0)) * 0.5)
    ) scale(0.8) rotate(180deg);
    opacity: 0.8;
  }
  90% {
    transform: translate(
      calc(var(--end-x) - var(--start-x, 0)), 
      calc(var(--end-y) - var(--start-y, 0))
    ) scale(0.3) rotate(340deg);
    opacity: 0.6;
  }
  100% {
    transform: translate(
      calc(var(--end-x) - var(--start-x, 0)), 
      calc(var(--end-y) - var(--start-y, 0))
    ) scale(0.1) rotate(360deg);
    opacity: 0;
  }
}

  /* Desktop - sidebar always visible */
  @media (min-width: 769px) {
    .sidebar {
      position: absolute;
      transform: translateX(0);
      border-left-width: 2px;
    }
    
    .sidebar-overlay {
      display: none;
    }
    
    .close-btn {
      display: none;
    }
  }

  /* Optimizations for 125% display scaling */
  @media screen and (min-resolution: 1.25dppx) {
    .sidebar {
      width: 18rem;
      max-width: 18rem;
      background: rgba(255, 255, 255, 0.13);
      backdrop-filter: blur(18px);
    }
    
    .sidebar-content {
      padding: 1.5rem 1rem;
      gap: 1.5rem;
    }
    
    .user-section {
      background: rgba(255, 255, 255, 0.18);
      backdrop-filter: blur(13px);
    }
    
    .score-section {
      background: rgba(255, 255, 255, 0.18);
      backdrop-filter: blur(13px);
    }
    
    .user-avatar {
      width: 6rem;
      height: 6rem;
      border: 2px solid rgba(255, 255, 255, 0.4);
    }
    
    .user-name {
      font-size: 1rem;
      color: white;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.6);
    }
    
    .score-value {
      font-size: 1.25rem;
      color: white;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.6);
    }
    
    .main-menu-btn {
      font-size: 0.9rem;
      padding: 0.875rem 1.25rem;
      background: rgba(255, 255, 255, 0.18);
      backdrop-filter: blur(13px);
      color: white;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.6);
    }
  }

  /* Additional scaling for Windows 125% specifically */
  @media screen and (resolution: 120dpi) {
    .sidebar {
      width: 17rem;
      background: rgba(255, 255, 255, 0.13);
      backdrop-filter: blur(17px);
    }
    
    .user-section {
      padding: 1.25rem;
      background: rgba(255, 255, 255, 0.17);
      backdrop-filter: blur(12px);
    }
    
    .score-section {
      padding: 1.25rem;
      background: rgba(255, 255, 255, 0.17);
      backdrop-filter: blur(12px);
    }
    
    .main-menu-btn {
      background: rgba(255, 255, 255, 0.17);
      backdrop-filter: blur(12px);
      color: white;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.6);
    }
  }

  /* Mobile responsiveness */
  @media (max-width: 768px) {
    .sidebar {
      width: 18rem;
      background: rgba(255, 255, 255, 0.12);
      backdrop-filter: blur(18px);
      border: 1px solid rgba(255, 255, 255, 0.15);
    }
    
    .sidebar-content {
      padding: 1.5rem 1rem;
      gap: 1.5rem;
    }
    
    .user-section {
      padding: 1.5rem 1rem;
      background: rgba(255, 255, 255, 0.18);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.25);
    }
    
    .score-section {
      background: rgba(255, 255, 255, 0.18);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.25);
    }
    
    .user-avatar {
      width: 4rem;
      height: 4rem;
      border: 2px solid rgba(255, 255, 255, 0.4);
    }
    
    .user-name {
      font-size: 1.1rem;
      color: white;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.6);
    }
    
    .score-value {
      font-size: 1.3rem;
      color: white;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.6);
    }
    
    .main-menu-btn {
      padding: 0.875rem 1.25rem;
      font-size: 0.9rem;
      background: rgba(255, 255, 255, 0.18);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(255, 255, 255, 0.25);
      border-radius: 1.5rem;
      color: white;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.6);
    }
    
    .main-menu-btn:hover {
      transform: translateY(-4px) scale(1.01);
      background: rgba(255, 255, 255, 0.25);
      backdrop-filter: blur(15px);
    }
    
    .bottom-section {
      background: rgba(255, 255, 255, 0.03);
      backdrop-filter: blur(8px);
      border-top: 1px solid rgba(255, 255, 255, 0.15);
    }
  }

  @media (max-width: 480px) {
    .sidebar {
      width: 16rem;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(15px);
      border: 1px solid rgba(255, 255, 255, 0.12);
    }
    
    .user-section {
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(10px);
    }
    
    .score-section {
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(10px);
    }
    
    .main-menu-btn {
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(10px);
    }
    
    .close-btn {
      width: 2rem;
      height: 2rem;
      background: rgba(231, 76, 60, 0.8);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(192, 57, 43, 0.6);
    }
  }
</style>

<!-- Mobile overlay -->
<div class="sidebar-overlay {isOpen ? 'open' : ''}" on:click={onClose}></div>

<aside class="sidebar {isOpen ? 'open' : ''}">
  <div class="sidebar-content">
    <div class="controls-section">
      <!-- Close button (mobile only) -->
      <button class="close-btn" on:click={onClose} title="Close Sidebar">
        <X class="w-6 h-6 text-white" />
      </button>
      
      <!-- {#if isPlaying}
        <button class="music-btn" on:click={toggleMusic} title="Mute Music">
          <Volume2 class="w-6 h-6 text-white" />
        </button>
      {:else}
        <button class="music-btn" on:click={toggleMusic} title="Play Music">
          <VolumeOff class="w-6 h-6 text-white" />
        </button>
      {/if} -->
    </div>

    <h1 class="hidden text-center text-4xl font-bold text-white font-[Fredoka] sm:block">
      <img src="/images/logo.png" alt="Proporio Logo">
    </h1>

    {#if user}
      <div class="user-section">
        <div class="user-avatar">
          <img 
            class="rounded-full"
            src={user.image.path ? `${api_url}/storage/${user.image.path}` : '/default-avatar.png'} 
            alt={user.username}
            on:error={(e) => {
              const target = e.target as HTMLImageElement;
              if (target) {
                target.src = '/default-avatar.png';
              }
            }}
          />
        </div>
        <div class="user-name">{user.username}</div>
      </div>
    {/if}

    {#if gameSession}
      <div class="score-section">
        <div class="score-header">
          <Trophy class="w-5 h-5 trophy-icon" />
          <h3 class="score-title">Score</h3>
        </div>
        <div class="score-display">
          <span class="score-value">{gameSession.score} / {totalPossibleScore}</span>
          <div class="score-progress" bind:this={progressElement}>
            <div 
              class="progress-fill" 
              style="width: {totalPossibleScore > 0 ? (gameSession.score / totalPossibleScore) * 100 : 0}%"
            ></div>
          </div>
          <div class="difficulty-badge difficulty-{gameSession.difficulty}">
            <Target class="w-4 h-4" />
            {gameSession.difficulty}
          </div>
        </div>
      </div>
    {/if}
  </div>

  <div class="bottom-section">
    <button class="main-menu-btn" on:click={() => goto(`${base}/gamemenu`)}>
      <Home class="w-5 h-5" />
      Main Menu
    </button>
  </div>
</aside>