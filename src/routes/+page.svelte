<script lang="ts">
    import { goto } from "$app/navigation";
    import { base } from "$app/paths";
    import { browser } from "$app/environment";
    import { authStore, validate_session } from "../store/auth";

    $: user = $authStore.user;
    $: isAuthenticated = $authStore.isAuthenticated;

    $: {
        if (!isAuthenticated && browser) {
            const session_token = localStorage.getItem('session_token');
            if(session_token){
                validate_session(session_token).then(valid => {
                    if(!valid){
                        goto(`${base}/login`);
                    }
                });
            }else{
                goto(`${base}/login`);
            }
        }else{
            if(user && user.role === 'admin'){
                goto(`${base}/admin`);
            }else if(user && user.role === 'player'){
                if(!user.image || !user.nickname){
                    goto(`${base}/welcome`);
                }else{
                    goto(`${base}/gamemenu`);
                }
            }
        }
    }

</script>