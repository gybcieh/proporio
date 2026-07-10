<script lang="ts">
    import { createEventDispatcher } from "svelte";
    import { scoreStore, fetchScores } from "../../store/score";
    import { onMount } from "svelte";
    import { Trophy } from "@lucide/svelte";   

    export let isLeaderboardsModalOpen: boolean = false;
    $: scores = $scoreStore.scores;
    $: isLoading = $scoreStore.isLoading;
    const api_url = import.meta.env.VITE_API_URL + '/storage/';

    const dispatch = createEventDispatcher();
    const closeModal = () => {
        dispatch('close');
    };

    async function fetchData() {
        if(isLoading) return;
        await fetchScores();
    }

    $: if (isLeaderboardsModalOpen) {
        fetchData();
    }

    onMount(() => {
        fetchData();
    });

    function getPlayerInitial(nickname: string): string {
        return nickname ? nickname.charAt(0).toUpperCase() : '?';
    }

    // Create leaderboard with placeholders up to 10 positions
    $: leaderboardData = (() => {
        const maxPositions = 10;
        const result = [];
        
        // Add actual scores
        for (let i = 0; i < Math.min(scores.length, maxPositions); i++) {
            result.push({
                type: 'player',
                data: scores[i],
                index: i
            });
        }
        
        // Add placeholders for remaining positions
        for (let i = scores.length; i < maxPositions; i++) {
            result.push({
                type: 'placeholder',
                data: null,
                index: i
            });
        }
        
        return result;
    })();
</script>

<style>
    .modal-backdrop {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        backdrop-filter: blur(12px);
        animation: fadeIn 0.3s ease-out;
        padding: 1rem;
        box-sizing: border-box;
    }

    @keyframes fadeIn {
        from { 
            opacity: 0; 
            backdrop-filter: blur(0px);
        }
        to { 
            opacity: 1; 
            backdrop-filter: blur(12px);
        }
    }

    .modal-content {
        background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
        padding: 0;
        border-radius: 20px;
        width: 100%;
        max-width: 900px;
        max-height: 90vh;
        overflow: hidden;
        box-shadow: 
            0 25px 60px rgba(0, 0, 0, 0.4),
            0 15px 40px rgba(52, 152, 219, 0.3),
            inset 0 2px 4px rgba(255, 255, 255, 0.1);
        border: 3px solid #f39c12;
        animation: slideUp 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        position: relative;
    }

    @keyframes slideUp {
        from { 
            opacity: 0;
            transform: translateY(60px) scale(0.9);
        }
        to { 
            opacity: 1;
            transform: translateY(0) scale(1);
        }
    }

    .modal-header {
        background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
        padding: 3rem 2rem 2.5rem 2rem;
        color: white;
        position: relative;
        border-bottom: 3px solid #d35400;
        overflow: hidden;
    }

    .modal-header::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: 
            radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255,255,255,0.05) 0%, transparent 50%);
        opacity: 0.8;
    }

    .header-content {
        position: relative;
        z-index: 1;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .modal-header h2 {
        font-size: 2.8rem;
        font-weight: 900;
        margin: 0;
        display: flex;
        align-items: center;
        gap: 1rem;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        letter-spacing: -0.02em;
    }

    .close-button {
        background: #e74c3c;
        border: 2px solid #c0392b;
        border-radius: 50%;
        width: 3.8rem;
        height: 3.8rem;
        cursor: pointer;
        color: white;
        font-size: 1.8rem;
        font-weight: bold;
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .close-button:hover {
        background: #c0392b;
        transform: scale(1.1);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
    }

    .modal-body {
        padding: 2.5rem;
        background: white;
        overflow-y: auto;
        max-height: calc(90vh - 160px);
        scrollbar-width: thin;
        scrollbar-color: #cbd5e1 transparent;
    }

    .modal-body::-webkit-scrollbar {
        width: 6px;
    }

    .modal-body::-webkit-scrollbar-track {
        background: transparent;
    }

    .modal-body::-webkit-scrollbar-thumb {
        background: #3498db;
        border-radius: 4px;
    }

    .modal-body::-webkit-scrollbar-thumb:hover {
        background: #2980b9;
    }

    .loader-container {
        display: flex;
        justify-content: center;
        align-items: center;
        padding: 4rem;
        flex-direction: column;
        gap: 1.5rem;
    }

    .spinner {
        width: 60px;
        height: 60px;
        border: 5px solid #e2e8f0;
        border-top: 5px solid #667eea;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }

    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }

    .loading-text {
        color: #64748b;
        font-size: 1.2rem;
        font-weight: 600;
    }

    .empty-state {
        text-align: center;
        padding: 5rem 2rem;
        color: #64748b;
    }

    .empty-state p {
        font-size: 1.4rem;
        font-weight: 600;
        margin: 0;
    }

    .leaderboard-list {
        background: linear-gradient(145deg, #ffffff 0%, #f8fafc 100%);
        border-radius: 24px;
        overflow: hidden;
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.9);
    }

    .list-header {
        background: linear-gradient(135deg, #475569 0%, #64748b 100%);
        color: white;
        padding: 2rem;
        display: grid;
        grid-template-columns: 5rem 1fr 10rem;
        align-items: center;
        font-weight: 800;
        font-size: 1.2rem;
        gap: 1.5rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }

    .player-row {
        display: grid;
        grid-template-columns: 5rem 1fr 10rem;
        align-items: center;
        padding: 2rem;
        border-bottom: 1px solid #e2e8f0;
        transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        position: relative;
        gap: 1.5rem;
        cursor: pointer;
    }

    .player-row:hover {
        background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
        transform: translateX(8px);
        box-shadow: inset 6px 0 0 #667eea;
    }

    .player-row:last-child {
        border-bottom: none;
    }

    .player-row.top-three {
        background: linear-gradient(135deg, #fefce8 0%, #fef3c7 100%);
        border: 1px solid rgba(245, 158, 11, 0.2);
    }

    .player-row.first-place {
        background: linear-gradient(135deg, #fff9e6 0%, #ffd700 8%, #fff9e6 100%);
        border: 2px solid rgba(245, 158, 11, 0.4);
        position: relative;
        transform: scale(1.02);
        z-index: 3;
    }

    .player-row.first-place::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 8px;
        background: linear-gradient(135deg, #fbbf24, #f59e0b);
        border-radius: 0 4px 4px 0;
    }

    .player-row.second-place {
        background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
        border: 2px solid rgba(156, 163, 175, 0.4);
        position: relative;
        z-index: 2;
    }

    .player-row.second-place::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 6px;
        background: linear-gradient(135deg, #9ca3af, #d1d5db);
        border-radius: 0 3px 3px 0;
    }

    .player-row.third-place {
        background: linear-gradient(135deg, #fff8f0 0%, #fed7aa 100%);
        border: 2px solid rgba(194, 120, 3, 0.3);
        position: relative;
        z-index: 1;
    }

    .player-row.third-place::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 4px;
        background: linear-gradient(135deg, #c2780b, #f59e0b);
        border-radius: 0 2px 2px 0;
    }

    .rank-cell {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        font-weight: 900;
        font-size: 1.6rem;
        color: #475569;
    }

    .player-info {
        display: flex;
        align-items: center;
        gap: 1.5rem;
        min-width: 0;
    }

    .player-avatar {
        width: 4rem;
        height: 4rem;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 800;
        font-size: 1.5rem;
        box-shadow: 0 6px 16px rgba(102, 126, 234, 0.4);
        flex-shrink: 0;
        position: relative;
        overflow: hidden;
    }

    .player-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 50%;
    }

    .first-place .player-avatar {
        background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
        color: #92400e;
        box-shadow: 0 6px 20px rgba(251, 191, 36, 0.5);
        border: 2px solid #fcd34d;
    }

    .second-place .player-avatar {
        background: linear-gradient(135deg, #9ca3af 0%, #d1d5db 100%);
        color: #374151;
        box-shadow: 0 6px 16px rgba(156, 163, 175, 0.4);
        border: 2px solid #e5e7eb;
    }

    .third-place .player-avatar {
        background: linear-gradient(135deg, #c2780b 0%, #f59e0b 100%);
        color: #92400e;
        box-shadow: 0 6px 16px rgba(194, 120, 3, 0.4);
        border: 2px solid #fcd34d;
    }

    .player-name {
        font-size: 1.4rem;
        font-weight: 800;
        color: #1e293b;
        margin: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .player-score {
        font-size: 1.6rem;
        font-weight: 900;
        color: #059669;
        text-align: right;
        font-variant-numeric: tabular-nums;
    }

    .first-place .player-score {
        color: #92400e;
        font-size: 1.8rem;
    }

    .second-place .player-score {
        color: #374151;
        font-size: 1.7rem;
    }

    .third-place .player-score {
        color: #92400e;
        font-size: 1.7rem;
    }

    .trophy-icon {
        color: #fbbf24;
        filter: drop-shadow(0 4px 12px rgba(251, 191, 36, 0.5));
    }

    .silver-medal {
        color: #9ca3af;
        filter: drop-shadow(0 4px 8px rgba(156, 163, 175, 0.5));
    }

    .bronze-medal {
        color: #c2780b;
        filter: drop-shadow(0 4px 8px rgba(194, 120, 3, 0.5));
    }

    /* Mobile Responsiveness */
    @media (max-width: 768px) {
        .modal-backdrop {
            padding: 0.5rem;
        }

        .modal-content {
            border-radius: 15px;
            max-height: 95vh;
            border-width: 2px;
        }

        .modal-header {
            padding: 2rem 1.5rem 1.5rem 1.5rem;
            border-bottom-width: 2px;
        }

        .modal-header h2 {
            font-size: 2rem;
            gap: 0.8rem;
        }

        .close-button {
            width: 3.2rem;
            height: 3.2rem;
            font-size: 1.5rem;
            border-width: 1px;
        }

        .modal-body {
            padding: 1.5rem;
            max-height: calc(95vh - 120px);
        }

        .list-header,
        .player-row {
            grid-template-columns: 3.5rem 1fr 7rem;
            padding: 1.2rem 1rem;
            gap: 1rem;
        }

        .list-header {
            font-size: 1rem;
        }

        .player-avatar {
            width: 3rem;
            height: 3rem;
            font-size: 1.2rem;
        }

        .player-name {
            font-size: 1.1rem;
        }

        .player-score {
            font-size: 1.3rem;
        }

        .first-place .player-score {
            font-size: 1.4rem;
        }

        .second-place .player-score,
        .third-place .player-score {
            font-size: 1.35rem;
        }

        .rank-cell {
            font-size: 1.3rem;
        }

        .player-row:hover {
            transform: translateX(4px);
        }

        .player-row.first-place {
            transform: scale(1.01);
        }

        .empty-state {
            padding: 3rem 1rem;
        }

        .empty-state p {
            font-size: 1.2rem;
        }

        .loader-container {
            padding: 3rem;
        }

        .spinner {
            width: 50px;
            height: 50px;
            border-width: 4px;
        }
    }

    @media (max-width: 480px) {
        .modal-backdrop {
            padding: 0.25rem;
        }

        .modal-header {
            padding: 1.5rem 1rem;
        }

        .modal-header h2 {
            font-size: 1.8rem;
        }

        .close-button {
            width: 2.8rem;
            height: 2.8rem;
            font-size: 1.4rem;
            border-width: 1px;
        }

        .modal-body {
            padding: 1rem;
        }

        .list-header,
        .player-row {
            grid-template-columns: 3rem 1fr 6rem;
            padding: 1rem 0.8rem;
            gap: 0.8rem;
        }

        .player-avatar {
            width: 2.5rem;
            height: 2.5rem;
            font-size: 1rem;
        }

        .player-name {
            font-size: 1rem;
        }

        .player-score {
            font-size: 1.2rem;
        }

        .first-place .player-score {
            font-size: 1.3rem;
        }

        .rank-cell {
            font-size: 1.1rem;
        }

        .player-row::before {
            width: 3px;
        }
    }

    @media (hover: none) and (pointer: coarse) {
        .player-row:hover {
            background: initial;
            transform: none;
            box-shadow: none;
        }

        .player-row:active {
            background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%);
            transform: translateX(4px);
        }

        .player-row.placeholder:active {
            background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
            transform: none;
        }
    }

    .player-row.placeholder {
        background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
        border: 1px dashed #cbd5e1;
        opacity: 0.6;
        cursor: default;
    }

    .player-row.placeholder:hover {
        background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
        transform: none;
        box-shadow: none;
    }

    .player-row.placeholder::before {
        display: none;
    }

    .placeholder-avatar {
        width: 4rem;
        height: 4rem;
        border-radius: 50%;
        background: linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #94a3b8;
        font-weight: 400;
        font-size: 1.5rem;
        flex-shrink: 0;
        border: 2px dashed #cbd5e1;
    }

    .placeholder-name {
        font-size: 1.4rem;
        font-weight: 400;
        color: #94a3b8;
        margin: 0;
        font-style: italic;
    }

    .placeholder-score {
        font-size: 1.6rem;
        font-weight: 400;
        color: #94a3b8;
        text-align: right;
        font-style: italic;
    }

    .rank-cell.placeholder {
        color: #94a3b8;
        font-weight: 600;
    }
</style>

{#if isLeaderboardsModalOpen}
    <div class="modal-backdrop" on:click="{closeModal}">
        <div class="modal-content" on:click|stopPropagation>
            <div class="modal-header">
                <div class="header-content">
                    <h2>🏆 Leaderboards</h2>
                    <button class="close-button" on:click="{closeModal}">&times;</button>
                </div>
            </div>
            <div class="modal-body">
                {#if isLoading}
                    <div class="loader-container">
                        <div class="spinner"></div>
                        <p class="loading-text">Loading leaderboards...</p>
                    </div>
                {:else if scores.length === 0}
                    <div class="empty-state">
                        <p>🎮 No scores available yet. Be the first to play!</p>
                    </div>
                {:else}
                    <div class="leaderboard-list">
                        <div class="list-header">
                            <div>Rank</div>
                            <div>Player</div>
                            <div>Score</div>
                        </div>
                        {#each leaderboardData as entry}
                            {#if entry.type === 'player'}
                                <div class="player-row {
                                    entry.index === 0 ? 'first-place' : 
                                    entry.index === 1 ? 'second-place' : 
                                    entry.index === 2 ? 'third-place' : ''
                                }">
                                    <div class="rank-cell">
                                        {#if entry.index === 0}
                                            <Trophy class="trophy-icon" size={32} />
                                        {:else if entry.index === 1}
                                            <Trophy class="silver-medal" size={28} />
                                        {:else if entry.index === 2}
                                            <Trophy class="bronze-medal" size={26} />
                                        {:else}
                                            <span>{entry.index + 1}</span>
                                        {/if}
                                    </div>
                                    <div class="player-info">
                                        <div class="player-avatar">
                                            {#if entry.data.user.image?.path}
                                                <img src={`${api_url}${entry.data.user.image.path}`} alt="{entry.data.user.nickname}">
                                            {:else}
                                                <span>{getPlayerInitial(entry.data.user.nickname)}</span>
                                            {/if}
                                        </div>
                                        <div class="player-name">{entry.data.user.nickname}</div>
                                    </div>
                                    <div class="player-score">{entry.data.high_score}</div>
                                </div>
                            {:else}
                                <div class="player-row placeholder">
                                    <div class="rank-cell placeholder">
                                        <span>{entry.index + 1}</span>
                                    </div>
                                    <div class="player-info">
                                        <div class="placeholder-avatar">
                                            <span>?</span>
                                        </div>
                                        <div class="placeholder-name">Available</div>
                                    </div>
                                    <div class="placeholder-score">—</div>
                                </div>
                            {/if}
                        {/each}
                    </div>
                {/if}
            </div>
        </div>
    </div>
{/if}