<script lang="ts">
    import { goto } from "$app/navigation";
    import { base } from "$app/paths";
    import { browser } from "$app/environment";
    import { authStore, validate_session, logout } from "../store/auth";
    import { 
        LayoutDashboard,
        Users,
        BadgeQuestionMark,
        ClipboardPen,
        ImagePlay
    } from "@lucide/svelte";
    import type { User } from "../lib/helpers/user";

    let user: User | null;

    $: user = $authStore.user;
    $: isAuthenticated = $authStore.isAuthenticated;

    $: {
        if (!isAuthenticated && browser) {
            const session_token = localStorage.getItem('session_token');
            if(session_token){
                validate_session(session_token).then(valid => {
                    if(!valid){
                        goto(`${base}/login`);
                    }else{
                        let currentpath = window.location.pathname;
                        console.log('Current Path:', currentpath);
                        if(user && user.role === 'admin'){
                            goto(`${base + currentpath}`);
                        }else if(user && user.role === 'player'){
                            goto(`${base}/gamemenu`);
                        }
                    }
                });
            }else{
                goto(`${base}/login`);
            }
        }
    }

    let api_url = import.meta.env.VITE_API_URL;

    let isSidebarOpen = false;
    let currentpath = browser ? window.location.pathname : '';

    let nonActiveClass = 'w-full inline-flex align-top mb-2 py-2 px-2 text-stone-600 text-sm hover:bg-purple-400 hover:text-white';
    let activeClass = 'w-full inline-flex align-top mb-2 py-2 px-2 text-white text-sm bg-purple-700 ';
    let spanNonActiveClass = 'ml-2 text-xs font-bold';
    let spanActiveClass = 'ml-2 text-xs font-bold';

    let nonActiveDropClass = 'w-full inline-flex align-top mb-2 py-2 px-2 text-stone-600 text-sm hover:bg-purple-400 hover:text-white';
    let activeDropClass = 'w-full inline-flex align-top mb-2 py-2 px-2 text-sm bg-purple-500 text-white';
</script>
<nav class="fixed top-0 left-0 z-50 w-full h-16 bg-gray-50 border-b border-gray-200 flex items-center justify-between px-4">
    <div class="flex flex-row justify-between items-center w-full">
        <button class="text-gray-600 focus:outline-none sm:hidden" on:click={() => isSidebarOpen = !isSidebarOpen}>
            <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
            </svg>
        </button>
        <span class="ml-2 text-lg font-semibold">
            <img src="/images/logo.png" alt="logo" class="h-8 inline"/>
        </span>
        <button on:click={() => logout()} class="px-4 py-2 text-xs bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500">
            Logout
        </button>
</nav>

<aside 
    class={`fixed top-0 left-0 z-10 w-56 h-full bg-gray-50 pt-24 px-4 
        transition-transform transform ${
            isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } sm:translate-x-0`}
>
    <div class="w-full flex flex-col items-center mb-8">
        <img src={`${api_url}/storage/${user?.image?.path}`} class="ring-red-400 mb-4 rounded-full" alt="User Logo"/>
        <h6 class="text-xs font-semibold text mb-1">{user?.name || 'Unknown User'}</h6>
        <h6 class="text-xs italic">{user?.role || 'Guest'}</h6>
    </div>
    <a href="/admin" class={currentpath === '/admin' ? activeClass : nonActiveClass} on:click={() => goto(`${base}/admin`)}>
        <LayoutDashboard class="w-5 h-5" />
        <span class={currentpath === '/admin' ? spanActiveClass : spanNonActiveClass}>Dashboard</span>
    </a>
    <a href="/users" class={currentpath === '/users' ? activeClass : nonActiveClass} on:click={() => goto(`${base}/users`)}>
        <Users class="w-5 h-5" />
        <span class={currentpath === '/users' ? spanActiveClass : spanNonActiveClass}>Users</span>
    </a>
    <a href="/managequestions" class={currentpath === '/managequestions' ? activeClass : nonActiveClass} on:click={() => goto(`${base}/managequestions`)}>
        <BadgeQuestionMark class="w-5 h-5" />
        <span class={currentpath === '/managequestions' ? spanActiveClass : spanNonActiveClass}>Manage Questions</span>
    </a>
    <!-- <a href="/manageanswers" class={currentpath === '/manageanswers' ? activeClass : nonActiveClass} on:click={() => goto(`${base}/manageanswers`)}>
        <ClipboardPen class="w-5 h-5" />
        <span class={currentpath === '/manageanswers' ? spanActiveClass : spanNonActiveClass}>Manage Answers</span>
    </a> -->
    <a href="/media" class={currentpath === '/media' ? activeClass : nonActiveClass} on:click={() => goto(`${base}/media`)}>
        <ImagePlay class="w-5 h-5" />
        <span class={currentpath === '/media' ? spanActiveClass : spanNonActiveClass}>Media</span>
    </a>
</aside>