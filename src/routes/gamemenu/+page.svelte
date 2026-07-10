<script lang="ts">
	import { goto } from "$app/navigation";
    import { base } from "$app/paths";
    import { browser } from "$app/environment";
    import { onMount } from "svelte";
    import type { GameSession } from "../../lib/helpers/gamesession";
    import type { User } from "../../lib/helpers/user";
    import { 
        gameSessionStore, 
        fetchGameSession, 
        createGameSession 
    } from "../../store/gamesession-store";
    import { logout } from "../../store/auth";
    import { Play, Trophy, Star, BookOpen, Volume2, VolumeOff, LogOut } from "@lucide/svelte";
    import { authStore, validate_session_on_game_menu } from "../../store/auth";
    import { musicStore, toggleMusic } from "../../store/music";
    import GlossaryModal from "../../components/Game/glossaryModal.svelte";
    import ProgressModal from "../../components/Game/progressModal.svelte";
    import LeaderboardsModal from "../../components/Game/leaderboardsModal.svelte";
    import Background from '../../components/Game/background.svelte';

    let user: User | null;
    $: user = $authStore.user;

    let gameSession: GameSession | null;
    $: gameSession = $gameSessionStore.currentSession;

    $: isPlaying = $musicStore.isPlaying;

    let isGlossaryOpen = false;
    let isProgressModalOpen = false;
    let isLeaderboardsModalOpen = false;

    const api_url = import.meta.env.VITE_API_URL + '/storage/';

    let isDifficultyModalOpen = false;
    let isDifficultyModalOpen2 = false;

    const startgame = async (difficulty:string, category:string = '') => {
        isDifficultyModalOpen = false;
        let created = await createGameSession(difficulty, category);
        if(browser && created){
            // goto(`${base}/gamesession`);
            if(difficulty === 'practice'){
                goto(`${base}/tutorial/${category}`);
            }else{
                isProgressModalOpen = true;
            }
        }
    };

    const handleMusicToggle = () => {
        let musicplaying = localStorage.getItem('musicplaying');
        if(musicplaying === 'true'){
            toggleMusic();
        }
    };

    onMount(async() => {
        await handleMusicToggle();
        await validate_session_on_game_menu();
        isPlaying = $musicStore.isPlaying;
        await fetchGameSession();
        if(gameSession === null){
            console.log('No active game session found!');
        }else{
            console.log('Active game session found:', gameSession);
        }
    });
</script>

<style>
    @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@300;400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap');
    
    * {
        box-sizing: border-box;
    }

    .menu-container {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4rem;
        padding: 2rem;
        position: relative;
    }

    .user-profile {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2rem;
        z-index: 50;
        animation: profileSlideIn 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
        max-width: 420px;
        flex-shrink: 0;
    }

    @keyframes profileSlideIn {
        0% {
            opacity: 0;
            transform: translateX(-80px) scale(0.8);
        }
        100% {
            opacity: 1;
            transform: translateX(0) scale(1);
        }
    }

    .profile-avatar {
        width: 300px;
        height: 300px;
        border-radius: 50%;
        border: 8px solid rgba(255, 255, 255, 0.95);
        box-shadow: 
            0 25px 80px rgba(0, 0, 0, 0.25),
            0 15px 40px rgba(102, 126, 234, 0.2),
            inset 0 3px 6px rgba(255, 255, 255, 0.15);
        object-fit: cover;
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .profile-avatar:hover {
        transform: scale(1.05);
        border-color: rgba(255, 255, 255, 1);
        box-shadow: 
            0 30px 90px rgba(0, 0, 0, 0.3),
            0 20px 50px rgba(102, 126, 234, 0.25),
            inset 0 3px 6px rgba(255, 255, 255, 0.2);
    }

    .profile-name {
        font-family: 'Fredoka', cursive;
        font-size: 3.5rem;
        font-weight: 600;
        color: white;
        margin: 0;
        text-align: center;
        text-shadow: 
            0 5px 10px rgba(0, 0, 0, 0.4),
            0 2px 4px rgba(0, 0, 0, 0.2);
        word-break: break-word;
        line-height: 1.1;
        letter-spacing: 1px;
    }

    .menu-card {
        background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
        border-radius: 2rem;
        box-shadow: 
            0 25px 60px rgba(0, 0, 0, 0.4),
            0 15px 40px rgba(52, 152, 219, 0.3),
            inset 0 2px 4px rgba(255, 255, 255, 0.1);
        padding: 0;
        max-width: 600px;
        width: 100%;
        text-align: center;
        position: relative;
        border: 3px solid #f39c12;
        animation: cardSlideIn 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
        overflow: hidden;
    }

    @keyframes cardSlideIn {
        0% {
            opacity: 0;
            transform: translateY(50px) scale(0.9);
        }
        100% {
            opacity: 1;
            transform: translateY(0) scale(1);
        }
    }

    .menu-header {
        background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
        color: white;
        padding: 3rem 2.5rem 2.5rem;
        margin: 0;
        position: relative;
        border-bottom: 3px solid #d35400;
        overflow: hidden;
    }

    .menu-header::before {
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

    .cartoon-title {
        font-family: 'Fredoka', cursive;
        font-size: 4.5rem;
        font-weight: 700;
        margin: 0 0 1rem 0;
        text-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
        letter-spacing: 2px;
    }

    .cartoon-subtitle {
        font-family: 'Nunito', sans-serif;
        font-size: 1.5rem;
        font-weight: 600;
        margin: 0;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        letter-spacing: 0.8px;
    }

    .logo {
        max-width: 400px;
        max-height: auto;
        width: auto;
        height: auto;
        margin: 0 auto 1rem;
        filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));
        transition: all 0.3s ease;
    }

    .logo:hover {
        transform: scale(1.05);
        filter: drop-shadow(0 6px 12px rgba(0, 0, 0, 0.3));
    }

    .menu-content {
        padding: 3.5rem 3rem 3rem;
        background: white;
    }

    .menu-buttons {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
        margin-top: 2.5rem;
    }

    .menu-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 1.25rem;
        width: 100%;
        padding: 1.75rem 3rem;
        background: linear-gradient(145deg, #f8f9fa 0%, #e9ecef 50%, #dee2e6 100%);
        color: #2c3e50;
        font-family: 'Nunito', sans-serif;
        font-size: 1.4rem;
        font-weight: bold;
        border: 3px solid #adb5bd;
        border-radius: 2.5rem;
        box-shadow: 
            0 12px 25px rgba(0, 0, 0, 0.2),
            0 6px 15px rgba(0, 0, 0, 0.15),
            inset 0 3px 6px rgba(255, 255, 255, 0.8),
            inset 0 -3px 6px rgba(0, 0, 0, 0.1);
        cursor: pointer;
        transition: all 0.3s ease;
        outline: none;
        text-decoration: none;
        position: relative;
        overflow: hidden;
        min-height: 90px;
        letter-spacing: 0.5px;
        text-shadow: 1px 1px 3px rgba(255, 255, 255, 0.8), 0 1px 2px rgba(0, 0, 0, 0.2);
    }

    .menu-btn::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        transition: left 0.6s ease;
    }

    .menu-btn:hover::before {
        left: 100%;
    }

    .menu-btn:hover {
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

    .menu-btn:active {
        transform: translateY(-2px) scale(0.98);
        box-shadow: 
            0 8px 20px rgba(0, 0, 0, 0.2),
            0 4px 10px rgba(52, 152, 219, 0.15),
            inset 0 2px 4px rgba(0, 0, 0, 0.2),
            inset 0 -2px 4px rgba(255, 255, 255, 0.6);
    }

    .resume-btn {
        background: linear-gradient(145deg, #ec7063 0%, #e74c3c 50%, #c0392b 100%);
        color: white;
        border-color: #c0392b;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
        box-shadow: 
            0 12px 25px rgba(0, 0, 0, 0.2),
            0 6px 15px rgba(231, 76, 60, 0.2),
            inset 0 3px 6px rgba(255, 255, 255, 0.3),
            inset 0 -3px 6px rgba(192, 57, 43, 0.3);
    }

    .resume-btn:hover {
        background: linear-gradient(145deg, #e74c3c 0%, #c0392b 50%, #a93226 100%);
        border-color: #a93226;
        transform: translateY(-6px) scale(1.02);
        box-shadow: 
            0 18px 40px rgba(231, 76, 60, 0.35),
            0 10px 25px rgba(0, 0, 0, 0.2),
            inset 0 4px 8px rgba(255, 255, 255, 0.4),
            inset 0 -4px 8px rgba(169, 50, 38, 0.3);
    }

    .new-game-btn {
        background: linear-gradient(145deg, #58d68d 0%, #27ae60 50%, #229954 100%);
        color: white;
        border-color: #229954;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.4);
        box-shadow: 
            0 12px 25px rgba(0, 0, 0, 0.2),
            0 6px 15px rgba(39, 174, 96, 0.2),
            inset 0 3px 6px rgba(255, 255, 255, 0.3),
            inset 0 -3px 6px rgba(34, 153, 84, 0.3);
    }

    .new-game-btn:hover {
        background: linear-gradient(145deg, #27ae60 0%, #229954 50%, #1e8449 100%);
        border-color: #1e8449;
        transform: translateY(-6px) scale(1.02);
        box-shadow: 
            0 18px 40px rgba(39, 174, 96, 0.35),
            0 10px 25px rgba(0, 0, 0, 0.2),
            inset 0 4px 8px rgba(255, 255, 255, 0.4),
            inset 0 -4px 8px rgba(30, 132, 73, 0.3);
    }

    .menu-btn svg {
        width: 2rem;
        height: 2rem;
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
    }

    .floating-buttons {
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        z-index: 100;
        display: flex;
        flex-direction: column;
        gap: 1.2rem;
        animation: floatIn 0.6s ease-out;
    }

    @keyframes floatIn {
        0% {
            opacity: 0;
            transform: translateY(50px) scale(0.8);
        }
        100% {
            opacity: 1;
            transform: translateY(0) scale(1);
        }
    }

    .floating-btn {
        width: 4.5rem;
        height: 4.5rem;
        border-radius: 50%;
        background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 250, 252, 0.9));
        border: 2px solid rgba(102, 126, 234, 0.2);
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        backdrop-filter: blur(15px);
        box-shadow: 
            0 10px 30px rgba(0, 0, 0, 0.12),
            0 6px 20px rgba(102, 126, 234, 0.08),
            inset 0 1px 0 rgba(255, 255, 255, 0.8);
        color: #4a5568;
        outline: none;
        position: relative;
        overflow: hidden;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
    }

    .floating-btn::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 0;
        height: 0;
        background: radial-gradient(circle, rgba(102, 126, 234, 0.3), transparent);
        border-radius: 50%;
        transform: translate(-50%, -50%);
        transition: all 0.4s ease;
        opacity: 0;
    }

    .floating-btn:hover::before {
        width: 100%;
        height: 100%;
        opacity: 1;
    }

    .floating-btn:hover {
        transform: translateY(-6px) scale(1.15);
        background: linear-gradient(135deg, #667eea, #764ba2);
        border-color: #667eea;
        color: white;
        box-shadow: 
            0 20px 50px rgba(102, 126, 234, 0.25),
            0 15px 35px rgba(0, 0, 0, 0.15),
            inset 0 1px 0 rgba(255, 255, 255, 0.3);
        animation: pulse 2s infinite;
    }

    @keyframes pulse {
        0%, 100% { 
            box-shadow: 
                0 20px 50px rgba(102, 126, 234, 0.25),
                0 15px 35px rgba(0, 0, 0, 0.15),
                inset 0 1px 0 rgba(255, 255, 255, 0.3),
                0 0 0 0 rgba(102, 126, 234, 0.4);
        }
        50% { 
            box-shadow: 
                0 20px 50px rgba(102, 126, 234, 0.25),
                0 15px 35px rgba(0, 0, 0, 0.15),
                inset 0 1px 0 rgba(255, 255, 255, 0.3),
                0 0 0 8px rgba(102, 126, 234, 0.1);
        }
    }

    .floating-btn:active {
        transform: translateY(-2px) scale(1.05);
        transition-duration: 0.1s;
    }

    .floating-btn:focus-visible {
        outline: 3px solid rgba(102, 126, 234, 0.5);
        outline-offset: 3px;
    }

    .floating-btn svg {
        width: 1.8rem;
        height: 1.8rem;
        transition: all 0.3s ease;
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
        z-index: 1;
        position: relative;
    }

    .floating-btn:hover svg {
        filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.2));
        transform: scale(1.1);
    }

    /* Music button specific styling */
    .floating-btn.music-btn {
        background: linear-gradient(135deg, rgba(240, 147, 251, 0.95), rgba(245, 87, 108, 0.9));
        border: 2px solid rgba(240, 147, 251, 0.3);
        color: white;
        box-shadow: 
            0 10px 30px rgba(240, 147, 251, 0.15),
            0 6px 20px rgba(245, 87, 108, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.3);
    }

    .floating-btn.music-btn:hover {
        background: linear-gradient(135deg, #f5576c, #f093fb);
        border-color: #f5576c;
        box-shadow: 
            0 20px 50px rgba(240, 147, 251, 0.35),
            0 15px 35px rgba(245, 87, 108, 0.2),
            inset 0 1px 0 rgba(255, 255, 255, 0.4);
        transform: translateY(-6px) scale(1.15);
    }

    /* Glossary button specific styling */
    .floating-btn.glossary-btn {
        background: linear-gradient(135deg, rgba(52, 152, 219, 0.95), rgba(41, 128, 185, 0.9));
        border: 2px solid rgba(52, 152, 219, 0.3);
        color: white;
        box-shadow: 
            0 10px 30px rgba(52, 152, 219, 0.15),
            0 6px 20px rgba(41, 128, 185, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.3);
    }

    .floating-btn.glossary-btn:hover {
        background: linear-gradient(135deg, #3498db, #2980b9);
        border-color: #2980b9;
        box-shadow: 
            0 20px 50px rgba(52, 152, 219, 0.35),
            0 15px 35px rgba(41, 128, 185, 0.2),
            inset 0 1px 0 rgba(255, 255, 255, 0.4);
        transform: translateY(-6px) scale(1.15);
    }

    /* Logout button specific styling */
    .floating-btn.logout-btn {
        background: linear-gradient(135deg, rgba(231, 76, 60, 0.95), rgba(192, 57, 43, 0.9));
        border: 2px solid rgba(231, 76, 60, 0.3);
        color: white;
        box-shadow: 
            0 10px 30px rgba(231, 76, 60, 0.15),
            0 6px 20px rgba(192, 57, 43, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.3);
    }

    .floating-btn.logout-btn:hover {
        background: linear-gradient(135deg, #e74c3c, #c0392b);
        border-color: #c0392b;
        box-shadow: 
            0 20px 50px rgba(231, 76, 60, 0.35),
            0 15px 35px rgba(192, 57, 43, 0.2),
            inset 0 1px 0 rgba(255, 255, 255, 0.4);
        transform: translateY(-6px) scale(1.15);
    }

    @media (max-width: 1200px) {
        .menu-container {
            gap: 3rem;
        }

        .user-profile {
            max-width: 350px;
        }

        .profile-avatar {
            width: 250px;
            height: 250px;
        }

        .profile-name {
            font-size: 3rem;
        }

        .menu-card {
            max-width: 500px;
        }

        .cartoon-title {
            font-size: 3.8rem;
        }

        .logo {
            max-width: 180px;
            max-height: 100px;
        }
    }

    @media (max-width: 1024px) {
        .menu-container {
            gap: 2rem;
        }

        .user-profile {
            gap: 1.5rem;
            max-width: 300px;
        }

        .profile-avatar {
            width: 200px;
            height: 200px;
        }

        .profile-name {
            font-size: 2.5rem;
        }

        .cartoon-title {
            font-size: 3.2rem;
        }

        .logo {
            max-width: 160px;
            max-height: 90px;
        }
    }

    @media (max-width: 768px) {
        .menu-container {
            flex-direction: column;
            gap: 2rem;
            padding: 2rem 1rem;
            padding-top: 3rem;
        }

        .user-profile {
            flex-direction: row;
            gap: 2rem;
            justify-content: center;
            max-width: 450px;
        }

        .profile-avatar {
            width: 140px;
            height: 140px;
            border-width: 5px;
        }

        .profile-name {
            font-size: 2.2rem;
            max-width: none;
            text-align: left;
            align-self: center;
        }

        .menu-card {
            max-width: 100%;
            border-radius: 1.5rem;
            border-width: 2px;
        }

        .menu-header {
            padding: 2rem 1.5rem 1.5rem;
            border-bottom-width: 2px;
        }

        .cartoon-title {
            font-size: 2.8rem;
        }

        .cartoon-subtitle {
            font-size: 1.1rem;
        }

        .menu-content {
            padding: 2.5rem 2rem 2rem;
        }

        .menu-btn {
            padding: 1.25rem 2rem;
            font-size: 1.2rem;
            min-height: 70px;
            border-radius: 2rem;
            border-width: 2px;
        }

        .menu-btn:hover {
            transform: translateY(-4px) scale(1.01);
        }

        .menu-btn svg {
            width: 1.5rem;
            height: 1.5rem;
        }

        .logo {
            max-width: 200px;
            max-height: auto;
        }

        .floating-buttons {
            top: 1rem;
            right: 1.5rem;
            gap: 1rem;
        }

        .floating-btn {
            width: 2rem;
            height: 2rem;
        }

        .floating-btn:hover {
            transform: translateY(-4px) scale(1.1);
        }

        .floating-btn svg {
            width: 1.6rem;
            height: 1.6rem;
        }
    }

    @media (max-width: 480px) {
        .user-profile {
            margin: 0 auto 2rem;
            gap: 1.5rem;
            max-width: 400px;
        }

        .profile-avatar {
            width: 120px;
            height: 120px;
        }

        .profile-name {
            font-size: 2rem;
        }

        .menu-container {
            padding: 1.5rem 0.75rem;
            padding-top: 2rem;
        }

        .cartoon-title {
            font-size: 2.2rem;
        }

        .menu-content {
            padding: 2rem 1.5rem;
        }

        .menu-btn {
            padding: 1rem 1.5rem;
            font-size: 1.1rem;
            min-height: 60px;
            border-radius: 1.5rem;
            border-width: 2px;
        }

        .menu-btn:hover {
            transform: translateY(-3px) scale(1.01);
        }

        .logo {
            max-width: 200px;
            max-height: auto;
        }

        .floating-buttons {
            top: 1rem;
            right: 1rem;
            flex-direction: row;
            gap: 0.8rem;
        }

        .floating-btn {
            width: 2rem;
            height: 2rem;
            box-shadow: 
                0 8px 25px rgba(0, 0, 0, 0.12),
                0 4px 15px rgba(102, 126, 234, 0.08),
                inset 0 1px 0 rgba(255, 255, 255, 0.8);
        }

        .floating-btn:hover {
            transform: translateY(-3px) scale(1.08);
            box-shadow: 
                0 15px 40px rgba(102, 126, 234, 0.2),
                0 10px 25px rgba(0, 0, 0, 0.12),
                inset 0 1px 0 rgba(255, 255, 255, 0.3);
        }

        .floating-btn:active {
            transform: translateY(-1px) scale(1.02);
        }

        .floating-btn svg {
            width: 1.4rem;
            height: 1.4rem;
        }

        /* Disable hover effects on touch devices */
        @media (hover: none) {
            .floating-btn:hover {
                transform: none;
                background: linear-gradient(135deg, rgba(255, 255, 255, 0.95), rgba(248, 250, 252, 0.9));
                border-color: rgba(102, 126, 234, 0.2);
                color: #4a5568;
                box-shadow: 
                    0 8px 25px rgba(0, 0, 0, 0.12),
                    0 4px 15px rgba(102, 126, 234, 0.08),
                    inset 0 1px 0 rgba(255, 255, 255, 0.8);
                animation: none;
            }

            .floating-btn:active {
                transform: scale(0.95);
                background: linear-gradient(135deg, #667eea, #764ba2);
                color: white;
            }

            .floating-btn.music-btn:hover {
                background: linear-gradient(135deg, rgba(240, 147, 251, 0.95), rgba(245, 87, 108, 0.9));
                color: white;
            }

            .floating-btn.glossary-btn:hover {
                background: linear-gradient(135deg, rgba(52, 152, 219, 0.95), rgba(41, 128, 185, 0.9));
                color: white;
            }

            .floating-btn.logout-btn:hover {
                background: linear-gradient(135deg, rgba(231, 76, 60, 0.95), rgba(192, 57, 43, 0.9));
                color: white;
            }
        }
    }

    /* Ultra-small screens */
    @media (max-width: 320px) {
        .floating-buttons {
            bottom: 1rem;
            right: 0.5rem;
            gap: 0.6rem;
        }

        .floating-btn {
            width: 3rem;
            height: 3rem;
        }

        .floating-btn svg {
            width: 1.2rem;
            height: 1.2rem;
        }
    }

    /* Modal Styles */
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

    .difficulty-modal {
        background: rgba(255, 255, 255, 0.95);
        border-radius: 2rem;
        box-shadow: 
            0 25px 70px rgba(0, 0, 0, 0.15),
            0 10px 40px rgba(102, 126, 234, 0.2),
            inset 0 1px 0 rgba(255, 255, 255, 0.9);
        padding: 0;
        max-width: 400px;
        width: 90%;
        text-align: center;
        position: relative;
        backdrop-filter: blur(15px);
        border: 1px solid rgba(255, 255, 255, 0.3);
        animation: modalSlideIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        overflow: hidden;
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
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        padding: 1.5rem 2rem;
        margin: 0;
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
    }

    .modal-content {
        padding: 2rem;
    }

    .close-btn {
        position: absolute;
        top: 1rem;
        right: 1rem;
        background: rgba(255, 255, 255, 0.2);
        border: none;
        color: white;
        font-size: 1.5rem;
        font-weight: bold;
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 50%;
        cursor: pointer;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: center;
        backdrop-filter: blur(10px);
        z-index: 10;
    }

    .close-btn:hover {
        background: rgba(255, 255, 255, 0.3);
        transform: scale(1.1);
    }

    .difficulty-buttons {
        display: flex;
        flex-direction: column;
        gap: 1rem;
    }

    .difficulty-btn {
        width: 100%;
        padding: 1rem 1.5rem;
        background: linear-gradient(135deg, #fff 0%, #f8fafc 100%);
        color: #4a5568;
        font-family: 'Nunito', sans-serif;
        font-size: 1.1rem;
        font-weight: 600;
        border: 2px solid #e2e8f0;
        border-radius: 1rem;
        box-shadow: 
            0 4px 15px rgba(0, 0, 0, 0.05),
            0 2px 4px rgba(0, 0, 0, 0.02);
        cursor: pointer;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        outline: none;
        position: relative;
        overflow: hidden;
    }

    .difficulty-btn::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(102, 126, 234, 0.1), transparent);
        transition: left 0.6s ease;
    }

    .difficulty-btn:hover::before {
        left: 100%;
    }

    .difficulty-btn:hover {
        transform: translateY(-2px);
        box-shadow: 
            0 8px 25px rgba(102, 126, 234, 0.15),
            0 4px 12px rgba(0, 0, 0, 0.1);
        background: linear-gradient(135deg, #667eea, #764ba2);
        color: white;
        border-color: #667eea;
    }

    .difficulty-btn.easy:hover {
        background: linear-gradient(135deg, #48bb78, #38a169);
        border-color: #48bb78;
    }

    .difficulty-btn.medium:hover {
        background: linear-gradient(135deg, #ed8936, #dd6b20);
        border-color: #ed8936;
    }

    .difficulty-btn.hard:hover {
        background: linear-gradient(135deg, #f56565, #e53e3e);
        border-color: #f56565;
    }

    /* Ultra-small screens */
    @media (max-width: 320px) {
        .floating-buttons {
            bottom: 1rem;
            right: 0.5rem;
            gap: 0.6rem;
        }

        .floating-btn {
            width: 3rem;
            height: 3rem;
        }

        .floating-btn svg {
            width: 1.2rem;
            height: 1.2rem;
        }
    }
</style>

{#if isPlaying}
    <audio autoplay loop hidden id="background-music">
      <source src="/audio/bg_music2.mp3" type="audio/mpeg">
    </audio>
{/if}

<Background />

<div class="menu-container">
    <div class="user-profile">
        <img 
            src="{user?.image.path ? api_url + user.image.path : '/images/avatar_placeholder.png'}" 
            alt="{user?.nickname || 'User'} avatar"
            class="profile-avatar"
        >
        <h1 class="profile-name">{user?.nickname || 'Guest'}</h1>
    </div>

    <div class="menu-card">
        <div class="menu-header">
            <img src="/images/logo.png" alt="Proporio Logo" class="logo">
            <h6 class="cartoon-subtitle">Main Menu</h6>
        </div>
        
        <div class="menu-content">
            <div class="menu-buttons">
                {#if gameSession !== null}
                    <button class="menu-btn resume-btn" 
                        on:click={() => { 
                            if(gameSession && gameSession.difficulty !== 'practice'){
                                isProgressModalOpen = true; 
                            }else{
                                goto(`${base}/gamesession`);
                            }
                        }}>
                        <Play class="w-6 h-6" />
                        Resume Game
                    </button>
                {:else}
                    <button class="menu-btn new-game-btn" on:click={() => { isDifficultyModalOpen = true; }}>
                        <Star class="w-6 h-6" />
                        New Game
                    </button>
                {/if}
                <button class="menu-btn" on:click={() => { isLeaderboardsModalOpen = true; }}>
                    <Trophy class="w-6 h-6" />
                    Leaderboards
                </button>
            </div>
        </div>
    </div>
</div>

{#if isDifficultyModalOpen}
    <div
        class="modal-overlay"
        role="button"
        aria-modal="true"
        aria-label="Close modal"
        tabindex="0"
        on:click={() => { isDifficultyModalOpen = false; }}
        on:keydown={(e) => {
            if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
                isDifficultyModalOpen = false;
            }
        }}
    >
        <div
            class="difficulty-modal"
            on:click|stopPropagation
        >
            <div class="modal-header">
                <h2>Select Difficulty</h2>
                <button
                    class="close-btn"
                    aria-label="Close"
                    on:click={() => { isDifficultyModalOpen = false; }}
                >
                    &times;
                </button>
            </div>
            
            <div class="modal-content">
                <div class="difficulty-buttons">
                    <button
                        class="difficulty-btn easy"
                        on:click={() => {isDifficultyModalOpen2 = true; isDifficultyModalOpen = false; }}
                    >
                        Practice
                    </button>
                    <button
                        class="difficulty-btn easy"
                        on:click={() => {startgame('easy'); }}
                    >
                        Easy
                    </button>
                    <button
                        class="difficulty-btn medium"
                        on:click={() => {startgame('medium'); }}
                    >
                        Medium
                    </button>
                    <button
                        class="difficulty-btn hard"
                        on:click={() => {startgame('hard'); }}
                    >
                        Hard
                    </button>
                </div>
            </div>
        </div>
    </div>
{/if}

{#if isDifficultyModalOpen2}
    <div
        class="modal-overlay"
        role="button"
        aria-modal="true"
        aria-label="Close modal"
        tabindex="0"
        on:click={() => { isDifficultyModalOpen2 = false; }}
        on:keydown={(e) => {
            if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
                isDifficultyModalOpen2 = false;
            }
        }}
    >
        <div
            class="difficulty-modal"
            on:click|stopPropagation
        >
            <div class="modal-header">
                <h2>Select Category</h2>
                <button
                    class="close-btn"
                    aria-label="Close"
                    on:click={() => { isDifficultyModalOpen2 = false; }}
                >
                    &times;
                </button>
            </div>
            
            <div class="modal-content">
                <div class="difficulty-buttons">
                    <button
                        class="difficulty-btn easy"
                        on:click={() => {startgame('practice', 'direct'); }}
                    >
                        Direct
                    </button>
                    <button
                        class="difficulty-btn medium"
                        on:click={() => {startgame('practice', 'inverse'); }}
                    >
                        Inverse
                    </button>
                    <button
                        class="difficulty-btn hard"
                        on:click={() => {startgame('practice', 'partitive'); }}
                    >
                        Partitive
                    </button>
                </div>
            </div>
        </div>
    </div>
{/if}

<div class="floating-buttons">
    {#if isPlaying}
        <button class="floating-btn music-btn" on:click={toggleMusic} title="Mute Music">
            <Volume2/>
        </button>
    {:else}
        <button class="floating-btn music-btn" on:click={toggleMusic} title="Play Music">
            <VolumeOff/>
        </button>
    {/if}
    <button class="floating-btn glossary-btn" on:click={() => { isGlossaryOpen = true; }} title="Open Glossary">
        <BookOpen/>
    </button>
    <button class="floating-btn logout-btn" on:click={() => { logout(); }} title="Logout">
        <LogOut/>
    </button>
</div>

<GlossaryModal bind:isGlossaryOpen on:close={() => { isGlossaryOpen = false; }} />
<ProgressModal bind:isProgressModalOpen source="gamemenu" on:close={() => { isProgressModalOpen = false; }} />
<LeaderboardsModal bind:isLeaderboardsModalOpen on:close={() => { isLeaderboardsModalOpen = false; }} />