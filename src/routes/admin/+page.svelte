<script lang="ts">
    import Main from "../../components/Main.svelte";
    import Sidebar from "../../components/Sidebar.svelte";
    import { scoreStore, fetchScores } from "../../store/score";
    import { getStats, type Stats } from "../../store/stats";
    import { onMount } from "svelte";
    import { Trophy, Users } from "@lucide/svelte";
    import QuestionStatsCard from "../../components/AdminDashboard/QuestionStatsCard.svelte";

    $: scores = $scoreStore.scores;
    $: isLoading = $scoreStore.isLoading;
    const api_url = import.meta.env.VITE_API_URL + '/storage/';

    let stats: Stats | null = null;
    let statsLoading = true;

    onMount(async () => {
        fetchScores();
        
        try {
            stats = await getStats();
        } catch (error) {
            console.error("Failed to load stats:", error);
        } finally {
            statsLoading = false;
        }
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

<Sidebar />
<Main>
    <h1 class="text-2xl font-bold mb-8">Admin Dashboard</h1>
    
    <!-- Leaderboards Card -->
    <div class="leaderboards-card">
        <div class="card-header">
            <div class="header-content">
                <Trophy class="header-icon" size={28} />
                <div>
                    <h2 class="card-title">Top Players Leaderboard</h2>
                    <p class="card-subtitle">Current standings and performance metrics</p>
                </div>
            </div>
            <div class="stats">
                <Users size={18} />
                <span class="stats-count">{scores.length} players</span>
            </div>
        </div>
        
        <div class="card-body">
            {#if isLoading}
                <div class="loading-state">
                    <div class="spinner"></div>
                    <p>Loading...</p>
                </div>
            {:else}
                <div class="leaderboard-table">
                    <div class="table-header">
                        <div class="header-rank">Rank</div>
                        <div class="header-player">Player</div>
                        <div class="header-score">High Score</div>
                        <div class="header-status">Status</div>
                    </div>
                    <div class="table-body">
                        {#each leaderboardData as entry}
                            {#if entry.type === 'player'}
                                <div class="player-row rank-{entry.index + 1}">
                                    <div class="rank-cell">
                                        <div class="rank-badge rank-{entry.index + 1}">
                                            {#if entry.index === 0}
                                                🏆
                                            {:else if entry.index === 1}
                                                🥈
                                            {:else if entry.index === 2}
                                                🥉
                                            {:else}
                                                #{entry.index + 1}
                                            {/if}
                                        </div>
                                    </div>
                                    
                                    <div class="player-cell">
                                        <div class="player-avatar">
                                            {#if entry?.data?.user.image?.path}
                                                <img src={`${api_url}${entry.data.user.image.path}`} alt="{entry.data.user.nickname}">
                                            {:else}
                                                <span>{getPlayerInitial(entry?.data?.user.nickname)}</span>
                                            {/if}
                                        </div>
                                        <div class="player-info">
                                            <div class="player-name">{entry?.data?.user.nickname}</div>
                                            <div class="player-id">ID: {entry?.data?.user.id}</div>
                                        </div>
                                    </div>

                                    <div class="score-cell">
                                        <div class="score-value">{entry?.data?.high_score}</div>
                                        <div class="score-label">points</div>
                                    </div>

                                    <div class="status-cell">
                                        <span class="status-badge active">Active</span>
                                    </div>
                                </div>
                            {:else}
                                <div class="player-row placeholder">
                                    <div class="rank-cell">
                                        <div class="rank-badge placeholder">#{entry.index + 1}</div>
                                    </div>
                                    <div class="player-cell">
                                        <div class="player-avatar placeholder-avatar">?</div>
                                        <div class="player-info">
                                            <div class="player-name placeholder-text">Position Available</div>
                                            <div class="player-id placeholder-text">No player</div>
                                        </div>
                                    </div>
                                    <div class="score-cell">
                                        <div class="score-value placeholder-text">—</div>
                                        <div class="score-label placeholder-text">points</div>
                                    </div>
                                    <div class="status-cell">
                                        <span class="status-badge vacant">Vacant</span>
                                    </div>
                                </div>
                            {/if}
                        {/each}
                    </div>
                </div>
            {/if}
        </div>
    </div>

    {#if statsLoading}
        <div class="loading-card">
            <div class="loading-state">
                <div class="spinner"></div>
                <p>Loading question statistics...</p>
            </div>
        </div>
    {:else if stats}
        <QuestionStatsCard data={stats} />
    {:else}
        <div class="error-card">
            <p>Failed to load question statistics</p>
        </div>
    {/if}
</Main>

<style>
    .leaderboards-card {
        background: white;
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        overflow: hidden;
        width: 100%;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
        margin-bottom: 2rem;
    }

    .card-header {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        padding: 2rem;
        color: white;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .header-content {
        display: flex;
        align-items: center;
        gap: 1rem;
    }

    .header-icon {
        color: #fbbf24;
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
    }

    .card-title {
        font-size: 1.75rem;
        font-weight: 800;
        margin: 0;
        color: white;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
    }

    .card-subtitle {
        font-size: 1rem;
        color: rgba(255, 255, 255, 0.8);
        margin: 0;
        margin-top: 0.25rem;
    }

    .stats {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        background: rgba(255, 255, 255, 0.2);
        padding: 0.75rem 1rem;
        border-radius: 12px;
        backdrop-filter: blur(10px);
    }

    .stats-count {
        font-size: 1rem;
        font-weight: 600;
        color: white;
    }

    .card-body {
        padding: 0;
    }

    .loading-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
        padding: 3rem 0;
        color: #64748b;
    }

    .spinner {
        width: 32px;
        height: 32px;
        border: 3px solid #e2e8f0;
        border-top: 3px solid #667eea;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }

    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }

    .leaderboard-table {
        width: 100%;
    }

    .table-header {
        display: grid;
        grid-template-columns: 100px 1fr 150px 120px;
        gap: 1rem;
        padding: 1.5rem 2rem;
        background: #f8fafc;
        border-bottom: 2px solid #e5e7eb;
        font-weight: 700;
        font-size: 0.875rem;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        color: #374151;
    }

    .table-body {
        display: flex;
        flex-direction: column;
    }

    .player-row {
        display: grid;
        grid-template-columns: 100px 1fr 150px 120px;
        gap: 1rem;
        padding: 1.5rem 2rem;
        border-bottom: 1px solid #f1f5f9;
        transition: all 0.2s ease;
        align-items: center;
    }

    .player-row:hover {
        background: #f8fafc;
        box-shadow: inset 4px 0 0 #667eea;
    }

    .player-row.rank-1 {
        background: linear-gradient(90deg, #fef3c7 0%, #fefce8 100%);
        border-left: 4px solid #f59e0b;
    }

    .player-row.rank-1:hover {
        background: linear-gradient(90deg, #fde68a 0%, #fef3c7 100%);
        box-shadow: inset 4px 0 0 #f59e0b;
    }

    .player-row.rank-2 {
        background: linear-gradient(90deg, #f3f4f6 0%, #f9fafb 100%);
        border-left: 4px solid #9ca3af;
    }

    .player-row.rank-3 {
        background: linear-gradient(90deg, #fdf4ff 0%, #fefce8 100%);
        border-left: 4px solid #cd853f;
    }

    .player-row.placeholder {
        opacity: 0.6;
        border-left: 4px solid #e5e7eb;
        background: #fafbfc;
    }

    .player-row.placeholder:hover {
        background: #f3f4f6;
        box-shadow: inset 4px 0 0 #d1d5db;
    }

    .rank-cell {
        display: flex;
        justify-content: center;
    }

    .rank-badge {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 48px;
        height: 48px;
        border-radius: 12px;
        font-weight: 800;
        font-size: 1.1rem;
        color: white;
        background: #6b7280;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
    }

    .rank-badge.rank-1 {
        background: linear-gradient(135deg, #f59e0b, #f97316);
        font-size: 1.5rem;
    }

    .rank-badge.rank-2 {
        background: linear-gradient(135deg, #9ca3af, #6b7280);
        font-size: 1.5rem;
    }

    .rank-badge.rank-3 {
        background: linear-gradient(135deg, #cd853f, #a0522d);
        font-size: 1.5rem;
    }

    .rank-badge.placeholder {
        background: #e5e7eb;
        color: #9ca3af;
        box-shadow: none;
    }

    .player-cell {
        display: flex;
        align-items: center;
        gap: 1rem;
        min-width: 0;
    }

    .player-avatar {
        width: 3rem;
        height: 3rem;
        border-radius: 50%;
        background: #e5e7eb;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #6b7280;
        font-weight: 700;
        font-size: 1.25rem;
        flex-shrink: 0;
        overflow: hidden;
        border: 3px solid white;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
    }

    .player-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 50%;
    }

    .placeholder-avatar {
        background: #f3f4f6;
        color: #9ca3af;
        border-color: #f3f4f6;
    }

    .player-info {
        flex: 1;
        min-width: 0;
    }

    .player-name {
        font-size: 1.125rem;
        font-weight: 700;
        color: #111827;
        margin-bottom: 0.25rem;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .player-id {
        font-size: 0.875rem;
        color: #6b7280;
        font-weight: 500;
    }

    .placeholder-text {
        color: #9ca3af;
        font-style: italic;
        font-weight: 400;
    }

    .score-cell {
        text-align: center;
    }

    .score-value {
        font-size: 1.5rem;
        font-weight: 800;
        color: #059669;
        margin-bottom: 0.25rem;
    }

    .score-label {
        font-size: 0.75rem;
        color: #6b7280;
        text-transform: uppercase;
        letter-spacing: 0.5px;
        font-weight: 600;
    }

    .rank-1 .score-value {
        color: #dc2626;
    }

    .status-cell {
        text-align: center;
    }

    .status-badge {
        display: inline-block;
        padding: 0.5rem 1rem;
        border-radius: 20px;
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .status-badge.active {
        background: #d1fae5;
        color: #065f46;
        border: 1px solid #a7f3d0;
    }

    .status-badge.vacant {
        background: #fef3c7;
        color: #92400e;
        border: 1px solid #fde68a;
    }

    .loading-card, .error-card {
        background: white;
        border-radius: 16px;
        border: 1px solid #e5e7eb;
        padding: 3rem;
        text-align: center;
        margin-top: 2rem;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
        width: 100%;
    }

    .error-card {
        color: #dc2626;
        border-color: #fecaca;
        background: #fef2f2;
    }

    /* Responsive design */
    @media (max-width: 768px) {
        .table-header,
        .player-row {
            grid-template-columns: 80px 1fr 100px;
            gap: 0.75rem;
            padding: 1rem;
        }

        .header-status,
        .status-cell {
            display: none;
        }

        .card-header {
            padding: 1.5rem;
            flex-direction: column;
            gap: 1rem;
            text-align: center;
        }

        .card-title {
            font-size: 1.5rem;
        }

        .card-subtitle {
            font-size: 0.875rem;
        }

        .player-avatar {
            width: 2.5rem;
            height: 2.5rem;
        }

        .player-name {
            font-size: 1rem;
        }

        .score-value {
            font-size: 1.25rem;
        }

        .rank-badge {
            width: 40px;
            height: 40px;
            font-size: 0.875rem;
        }

        .rank-badge.rank-1,
        .rank-badge.rank-2,
        .rank-badge.rank-3 {
            font-size: 1.25rem;
        }
    }
</style>