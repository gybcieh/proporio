<script lang="ts">
    import { goto } from "$app/navigation";
    import { base } from "$app/paths";
    import { browser } from "$app/environment";
    import { authStore } from "../../store/auth";
    import { ChevronRight } from "@lucide/svelte";
    import { updateUser } from "../../store/user";
    import Background from "../../components/Game/background.svelte";

    $: user = $authStore.user;
    $: isAuthenticated = $authStore.isAuthenticated;

    $: console.log('User:', user);

    let nickname = '';
    let image_id: number | null = null;
    $: selected_image_url = '';

    let api_url = import.meta.env.VITE_API_URL + '/storage/';
    let images = [
        { id: 8, url: 'images/GUFIbuXDic0GCRwfE8xA30ocRpCiVN68pY8wxace.png' },
        { id: 9, url: 'images/ax3SeuHgQzXOpANzyBmOhgqgzLaGXPDKsI71galB.png' },
        { id: 10, url: 'images/sqzvQuU20dCulR4c2yjxEQKTDVDoNQYzEMdIfckH.png' },
        { id: 11, url: 'images/DQWqLlxzNt21v0w7Iuv1DCgHVDiaQZ7awS4zOK9v.png' },
        { id: 12, url: 'images/f2DXpCwjS0YZKHdVVtOKM4OmtfqfFJywdfTqryZG.png' },
        { id: 13, url: 'images/aTiqQ2MZoHCB1IdzodqyCJoQM4TFxlLQdlIbiQff.png' },
        { id: 14, url: 'images/RdVshJDjmoNLikwOOlyqKzGFv7bczw1Hkis5sEVb.png' },
        { id: 15, url: 'images/gGA4Bi4VVl19tdo7t0Pon2QNUCpvkqxFAWncqbHT.png' },
        { id: 16, url: 'images/fJ2IysHST7f5UPhF9vwSAK9QUoYQWV5m2mBn87wW.png' },
        { id: 17, url: 'images/tHGhnkK7ph2AtB05KEjIF3MKBpE129t3ox9RRhpv.png' },
    ];

    const next = async () => {
        console.log('Next clicked with nickname:', nickname, 'and image_id:', image_id);
        if(!nickname.trim() || !image_id){
            alert('Please enter a nickname and select a character.');
            return;
        }

        if(browser && isAuthenticated && user){
            const uid = localStorage.getItem('uid');
            if(uid){
                const updated = await updateUser(uid, nickname.trim(), image_id);
                console.log('Update result:', updated);
                if(updated){
                    goto(`${base}/gamemenu`);
                }else{
                    alert('Failed to update user. Please try again.');
                }
            }
        }
    }
</script>

<style>
  @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@300;400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap');
  
  * {
    box-sizing: border-box;
  }

  .setup-container {
    position: relative;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 2rem;
    overflow: hidden;
  }

  .setup-content {
    display: flex;
    gap: 3rem;
    animation: fadeInUp 0.8s ease-out;
    max-width: 1200px;
    width: 100%;
  }

  .character-preview {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 280px;
    background: rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(15px);
    border-radius: 2rem;
    padding: 2rem;
    box-shadow: 
      0 8px 32px rgba(0, 0, 0, 0.1),
      inset 0 1px 0 rgba(255, 255, 255, 0.2),
      inset 0 -1px 0 rgba(0, 0, 0, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
  }

  .preview-image {
    width: 15rem;
    height: 15rem;
    border-radius: 50%;
    border: 6px solid #ffffff;
    margin-bottom: 1.5rem;
    box-shadow: 
      0 12px 40px rgba(0, 0, 0, 0.2),
      inset 0 4px 8px rgba(255, 255, 255, 0.3),
      inset 0 -4px 8px rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    object-fit: cover;
    position: relative;
  }

  .preview-image:hover {
    transform: scale(1.05);
    box-shadow: 
      0 16px 50px rgba(0, 0, 0, 0.3),
      inset 0 4px 8px rgba(255, 255, 255, 0.4),
      inset 0 -4px 8px rgba(0, 0, 0, 0.15);
  }

  .nickname-input {
    width: 100%;
    padding: 1.2rem 1.8rem;
    border: none;
    border-radius: 1.5rem;
    font-family: 'Nunito', sans-serif;
    font-size: 1.1rem;
    font-weight: 600;
    margin-bottom: 2rem;
    transition: all 0.3s ease;
    outline: none;
    background: rgba(255, 255, 255, 0.95);
    backdrop-filter: blur(15px);
    box-shadow: 
      inset 0 3px 6px rgba(0, 0, 0, 0.1),
      inset 0 -1px 0 rgba(255, 255, 255, 0.8),
      0 4px 15px rgba(0, 0, 0, 0.1);
    border: 2px solid rgba(255, 255, 255, 0.3);
    color: #2d3748;
  }

  .nickname-input:focus {
    background: rgba(255, 255, 255, 1);
    box-shadow: 
      inset 0 3px 6px rgba(34, 197, 94, 0.15),
      inset 0 -1px 0 rgba(255, 255, 255, 0.9),
      0 6px 20px rgba(34, 197, 94, 0.2),
      0 0 0 3px rgba(34, 197, 94, 0.1);
    border-color: rgba(34, 197, 94, 0.4);
    transform: translateY(-2px);
  }

  .nickname-input::placeholder {
    color: #9ca3af;
    opacity: 0.8;
  }

  .next-btn {
    color: #065f46;
    font-family: 'Fredoka', cursive;
    font-size: 1.4rem;
    font-weight: 700;
    padding: 1.5rem 4rem;
    border: none;
    border-radius: 2.5rem;
    cursor: pointer;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    outline: none;
    width: 80%;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.8rem;
    background: linear-gradient(145deg, #ffffff, #f8fafc, #e2e8f0);
    box-shadow: 
      0 10px 30px rgba(0, 0, 0, 0.15),
      inset 0 3px 8px rgba(255, 255, 255, 1),
      inset 0 -3px 8px rgba(0, 0, 0, 0.1),
      inset 0 0 0 2px rgba(255, 255, 255, 0.6),
      0 0 0 1px rgba(34, 197, 94, 0.2);
    text-shadow: 0 2px 4px rgba(255, 255, 255, 0.9);
    position: relative;
    overflow: hidden;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  .next-btn::before {
    content: '';
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    background: linear-gradient(145deg, #22c55e, #16a34a, #15803d);
    opacity: 0;
    transition: all 0.4s ease;
    border-radius: 2.5rem;
    z-index: -1;
  }

  .next-btn::after {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.4), transparent);
    transition: left 0.6s ease;
  }

  .next-btn:hover {
    transform: translateY(-6px) scale(1.02);
    color: #ffffff;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
    box-shadow: 
      0 15px 40px rgba(34, 197, 94, 0.3),
      0 8px 25px rgba(0, 0, 0, 0.2),
      inset 0 3px 8px rgba(255, 255, 255, 0.2),
      inset 0 -3px 8px rgba(0, 0, 0, 0.2);
    background: linear-gradient(145deg, #22c55e, #16a34a);
  }

  .next-btn:hover::before {
    opacity: 1;
  }

  .next-btn:hover::after {
    left: 100%;
  }

  .next-btn:active {
    transform: translateY(-3px) scale(1.01);
    box-shadow: 
      0 8px 25px rgba(34, 197, 94, 0.4),
      0 4px 15px rgba(0, 0, 0, 0.15),
      inset 0 2px 6px rgba(0, 0, 0, 0.2);
  }

  .next-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }

  .next-btn:disabled:hover {
    transform: none;
    background: linear-gradient(145deg, #ffffff, #f8fafc, #e2e8f0);
    color: #065f46;
    text-shadow: 0 2px 4px rgba(255, 255, 255, 0.9);
  }

  .character-selection {
    flex: 1;
    background: rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(15px);
    border-radius: 2rem;
    padding: 2.5rem;
    box-shadow: 
      0 8px 32px rgba(0, 0, 0, 0.1),
      inset 0 1px 0 rgba(255, 255, 255, 0.2),
      inset 0 -1px 0 rgba(0, 0, 0, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
  }

  .section-title {
    font-family: 'Fredoka', cursive;
    font-size: 3rem;
    font-weight: 700;
    text-align: center;
    margin-bottom: 2.5rem;
    position: relative;
    background: linear-gradient(145deg, #065f46, #047857, #059669);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    text-shadow: none;
    filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.2)) 
            drop-shadow(0 1px 0px rgba(255, 255, 255, 0.4));
  }

  .section-title::before {
    content: '';
    position: absolute;
    top: -10px;
    left: 50%;
    transform: translateX(-50%);
    width: 80px;
    height: 4px;
    background: linear-gradient(90deg, transparent, #22c55e, transparent);
    border-radius: 2px;
    box-shadow: 0 2px 8px rgba(34, 197, 94, 0.3);
  }

  .section-title::after {
    content: '';
    position: absolute;
    bottom: -15px;
    left: 50%;
    transform: translateX(-50%);
    width: 120px;
    height: 3px;
    background: linear-gradient(90deg, transparent, rgba(34, 197, 94, 0.6), transparent);
    border-radius: 2px;
    box-shadow: 0 2px 6px rgba(34, 197, 94, 0.2);
  }

  .avatar-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 1.5rem;
    padding: 1rem;
  }

  .avatar-option {
    width: 8rem;
    height: 8rem;
    border-radius: 50%;
    cursor: pointer;
    border: 4px solid rgba(255, 255, 255, 0.8);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    object-fit: cover;
    box-shadow: 
      0 6px 20px rgba(0, 0, 0, 0.15),
      inset 0 2px 4px rgba(255, 255, 255, 0.3),
      inset 0 -2px 4px rgba(0, 0, 0, 0.1);
    position: relative;
    background: rgba(255, 255, 255, 0.1);
  }

  .avatar-option::before {
    content: '';
    position: absolute;
    top: -4px;
    left: -4px;
    right: -4px;
    bottom: -4px;
    border-radius: 50%;
    background: linear-gradient(145deg, rgba(34, 197, 94, 0.3), rgba(16, 185, 129, 0.3));
    opacity: 0;
    transition: opacity 0.3s ease;
    z-index: -1;
  }

  .avatar-option:hover {
    transform: scale(1.1) translateY(-3px);
    box-shadow: 
      0 10px 30px rgba(0, 0, 0, 0.2),
      inset 0 3px 6px rgba(255, 255, 255, 0.4),
      inset 0 -3px 6px rgba(0, 0, 0, 0.15);
    border-color: rgba(255, 255, 255, 1);
  }

  .avatar-option:hover::before {
    opacity: 1;
  }

  .avatar-option.selected {
    border-color: #22c55e;
    box-shadow: 
      0 8px 25px rgba(34, 197, 94, 0.3),
      inset 0 3px 6px rgba(255, 255, 255, 0.4),
      inset 0 -3px 6px rgba(0, 0, 0, 0.1),
      0 0 0 3px rgba(34, 197, 94, 0.2);
    transform: scale(1.08) translateY(-2px);
  }

  .avatar-option.selected::before {
    opacity: 1;
    background: linear-gradient(145deg, rgba(34, 197, 94, 0.4), rgba(16, 185, 129, 0.4));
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

  @media (max-width: 768px) {
    .setup-content {
      flex-direction: column;
      gap: 2rem;
    }
    
    .character-preview {
      min-width: auto;
    }
    
    .section-title {
      font-size: 2rem;
    }
    
    .avatar-grid {
      grid-template-columns: repeat(4, 1fr);
    }
    
    .avatar-option {
      width: 3.5rem;
      height: 3.5rem;
    }
  }

  @media (max-width: 480px) {
    .setup-container {
      padding: 1rem;
    }
    
    .setup-content {
      padding: 1.5rem;
    }
    
    .avatar-grid {
      grid-template-columns: repeat(3, 1fr);
    }
  }
</style>

<Background />

<div class="setup-container">
  <div class="setup-content">
    <div class="character-preview">
      <img 
        src="{selected_image_url ? api_url + selected_image_url : '/images/avatar_placeholder.png'}" 
        alt="selected character" 
        class="preview-image" 
      />
      <input 
        type="text" 
        bind:value={nickname} 
        placeholder="Enter your nickname" 
        maxlength="20" 
        class="nickname-input"
      />
      <button class="next-btn" on:click={() => next()}>
        Next
        <ChevronRight size="30" class="text-black" />
      </button>
    </div>
    
    <div class="character-selection">
      <h1 class="section-title">Choose Your Character</h1>
      <div class="avatar-grid">
        {#each images as image}
          <img 
            src="{api_url}{image.url}" 
            alt="avatar option" 
            class="avatar-option {image_id === image.id ? 'selected' : ''}"
            on:click={() => {
              image_id = image.id;
              selected_image_url = image.url;
            }}
          />
        {/each}
      </div>
    </div>
  </div>
</div>