<script lang="ts">
    import { goto } from "$app/navigation";
    import { base } from "$app/paths";
    import { browser } from "$app/environment";
    import Background from "../../components/Game/background.svelte";

    let mouse_click = false;
    let audioElement: HTMLAudioElement;

    const handleClick = async () => {
        mouse_click = true;
        
        // Play click sound
        if (browser && audioElement) {
            try {
                audioElement.currentTime = 0; // Reset to start
                await audioElement.play();
            } catch (error) {
                console.log('Audio play failed:', error);
            }
        }
        
        // Navigate after a short delay to let sound play
        setTimeout(() => {
            mouse_click = false;
            play();
        }, 500);
    }

    const play = () => {
        if(browser){
            goto(`${base}/setup`);
        }
    }
</script>

<style>
  @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@300;400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap');
  
  * {
    box-sizing: border-box;
  }

  .welcome-container {
    position: relative;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 2rem 1rem;
    overflow: hidden;
  }

  .welcome-header {
    font-family: 'Fredoka', cursive;
    font-size: 7rem;
    font-weight: 700;
    color: white;
    text-align: center;
    margin-bottom: 2rem;
    text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    position: relative;
    animation: fadeInDown 0.8s ease-out;
  }

  .play-btn {
    background: linear-gradient(145deg, #8b5cf6, #7c3aed);
    color: white;
    font-family: 'Nunito', sans-serif;
    font-size: 1.6rem;
    font-weight: 700;
    padding: 1.2rem 3rem;
    border: 3px solid #a855f7;
    border-radius: 2rem;
    box-shadow: 
      0 8px 0 #5b21b6,
      0 15px 35px rgba(91, 33, 182, 0.4),
      inset 0 2px 0 rgba(255, 255, 255, 0.2),
      inset 0 -2px 0 rgba(0, 0, 0, 0.1);
    cursor: pointer;
    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
    outline: none;
    position: relative;
    overflow: hidden;
    opacity: 0;
    animation: fadeInUp 0.8s ease-out 0.9s forwards;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  }

  .play-btn::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
    transition: left 0.6s ease;
  }

  .play-btn:hover::before {
    left: 100%;
  }

  .play-btn:hover {
    transform: translateY(-4px);
    box-shadow: 
      0 12px 0 #5b21b6,
      0 20px 45px rgba(91, 33, 182, 0.5),
      inset 0 2px 0 rgba(255, 255, 255, 0.3),
      inset 0 -2px 0 rgba(0, 0, 0, 0.1);
    background: linear-gradient(145deg, #9333ea, #8b5cf6);
    border-color: #c084fc;
  }

  .play-btn:active {
    transform: translateY(-1px);
    box-shadow: 
      0 4px 0 #5b21b6,
      0 8px 20px rgba(91, 33, 182, 0.4),
      inset 0 2px 0 rgba(255, 255, 255, 0.2),
      inset 0 -2px 0 rgba(0, 0, 0, 0.2);
  }

  .logo-animation {
    display: inline-block;
    animation: logoFloat 6s ease-in-out infinite;
    position: relative;
  }

  .logo-animation img {
    width: 500px;
    height: auto;
    max-width: 100%;
    filter: drop-shadow(0 8px 32px rgba(0, 0, 0, 0.3));
    transition: all 0.3s ease;
  }

  .logo-animation:hover img {
    filter: drop-shadow(0 12px 40px rgba(0, 0, 0, 0.4));
    transform: scale(1.05);
  }

  .sparkle {
    position: absolute;
    color: #fbbf24;
    font-size: 2rem;
    animation: sparkle 2s ease-in-out infinite;
    pointer-events: none;
  }

  .sparkle1 {
    top: 20px;
    right: 30px;
    animation-delay: 0s;
  }

  .sparkle2 {
    bottom: 30px;
    left: 40px;
    animation-delay: 0.7s;
  }

  .sparkle3 {
    top: 60px;
    left: 20px;
    animation-delay: 1.4s;
  }

  .sparkle4 {
    bottom: 20px;
    right: 50px;
    animation-delay: 2.1s;
  }

  @keyframes fadeInDown {
    0% {
      opacity: 0;
      transform: translateY(-30px);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes fadeInUp {
    0% {
      opacity: 0;
      transform: translateY(30px);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes sparkle {
    0%, 100% {
      opacity: 0;
      transform: scale(0) rotate(0deg);
    }
    50% {
      opacity: 1;
      transform: scale(1) rotate(180deg);
    }
  }

  @media (max-width: 768px) {
    .welcome-container {
      padding: 1.5rem 1rem;
    }
    
    .welcome-header {
      font-size: 2.5rem;
      margin-bottom: 1.5rem;
    }
    
    .logo-animation img {
      width: 200px;
    }
    
    .sparkle {
      font-size: 1.5rem;
    }

    .sparkle1 {
      top: 15px;
      right: 20px;
    }

    .sparkle2 {
      bottom: 20px;
      left: 25px;
    }

    .sparkle3 {
      top: 40px;
      left: 15px;
    }

    .sparkle4 {
      bottom: 15px;
      right: 30px;
    }
    
    .play-btn {
      font-size: 1.3rem;
      padding: 1.25rem 3rem;
    }
  }
</style>

<audio bind:this={audioElement} preload="auto">
    <source src="/sounds/mouse-click.mp3" type="audio/mpeg">
</audio>

<Background />

<div class="welcome-container">
  <h1 class="welcome-header">
    <span class="logo-animation">
        <img src="/images/logo.png" alt="PropoRio Logo">
    </span>
    <div class="sparkle sparkle1">✨</div>
    <div class="sparkle sparkle2">⭐</div>
    <div class="sparkle sparkle3">💫</div>
    <div class="sparkle sparkle4">✨</div>
  </h1>

  <button on:click={() => handleClick()} class="play-btn">
    PLAY
  </button>
</div>