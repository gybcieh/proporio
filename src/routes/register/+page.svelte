<script lang="ts">
    import { goto } from "$app/navigation";
    import { base } from "$app/paths";
    import { browser } from "$app/environment";
    import { authStore } from "../../store/auth";
    import Background from "../../components/Game/background.svelte";
    import axios from "axios";

    import { writable } from 'svelte/store';

    // Stores for error messages
    let usernameError = '';
    let emailError = '';
    let passwordErrors: string[] = [];
    let registrationSuccess = false;
    let selectedImageId = 8; // Default to first image

    function handleRegister(event: Event) {
        let api_url = import.meta.env.VITE_API_URL;

        event.preventDefault();
        usernameError = '';
        emailError = '';
        passwordErrors = [];
        const formData = new FormData(event.target as HTMLFormElement);
        const name = formData.get("name");
        const username = formData.get("username");
        const email = formData.get("email");
        const password = formData.get("password");
        const password_confirmation = formData.get("confirmPassword");
        const role = "player";

        axios.post(`${api_url}/api/users`, {
            name,
            username,
            email,
            password,
            password_confirmation,
            role
        })
        .then(response => {
            console.log("Registration successful:", response.data);
            registrationSuccess = true;
        })
        .catch(error => {
            // Defensive: check error.response and error.response.data.errors
            const errors = error?.response?.data?.errors;
            if (errors) {
                if (errors.username && errors.username.length) {
                    usernameError = errors.username[0];
                }
                if (errors.email && errors.email.length) {
                    emailError = errors.email[0];
                }
                if (errors.password && errors.password.length) {
                    passwordErrors = errors.password;
                }
            } else {
                console.log('Unknown error:', error);
            }
        });
    }
    // let api_url = import.meta.env.VITE_API_URL + '/storage/';
    // let images = [
    //     { id: 8, url: 'images/GUFIbuXDic0GCRwfE8xA30ocRpCiVN68pY8wxace.png' },
    //     { id: 9, url: 'images/ax3SeuHgQzXOpANzyBmOhgqgzLaGXPDKsI71galB.png' },
    //     { id: 10, url: 'images/sqzvQuU20dCulR4c2yjxEQKTDVDoNQYzEMdIfckH.png' },
    //     { id: 11, url: 'images/DQWqLlxzNt21v0w7Iuv1DCgHVDiaQZ7awS4zOK9v.png' },
    //     { id: 12, url: 'images/f2DXpCwjS0YZKHdVVtOKM4OmtfqfFJywdfTqryZG.png' },
    //     { id: 13, url: 'images/aTiqQ2MZoHCB1IdzodqyCJoQM4TFxlLQdlIbiQff.png' },
    //     { id: 14, url: 'images/RdVshJDjmoNLikwOOlyqKzGFv7bczw1Hkis5sEVb.png' },
    //     { id: 15, url: 'images/gGA4Bi4VVl19tdo7t0Pon2QNUCpvkqxFAWncqbHT.png' },
    //     { id: 16, url: 'images/fJ2IysHST7f5UPhF9vwSAK9QUoYQWV5m2mBn87wW.png' },
    //     { id: 17, url: 'images/tHGhnkK7ph2AtB05KEjIF3MKBpE129t3ox9RRhpv.png' },
    // ];
</script>

<style>
    @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@300;400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap');
    
    * {
        box-sizing: border-box;
    }

    .register-container {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        width: 100%;
        min-height: 100vh;
        padding: 2rem;
        position: relative;
        z-index: 1;
    }

    .register-card {
        background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
        border-radius: 15px;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
        padding: 0;
        width: 100%;
        max-width: 500px;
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

    .register-header {
        background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
        color: white;
        padding: 1.5rem;
        margin: 0;
        position: relative;
        overflow: hidden;
        border-bottom: 3px solid #d35400;
    }

    .register-header::before {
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

    .register-title {
        font-family: 'Arial', sans-serif;
        font-size: 1.5rem;
        font-weight: bold;
        margin: 0;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
        color: white;
    }

    .logo {
        max-width: 300px;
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

    .register-content {
        padding: 2rem;
        background: white;
    }

    .register-form {
        display: flex;
        flex-direction: column;
        gap: 2rem;
    }

    .input-group {
        display: flex;
        flex-direction: column;
        gap: 0.8rem;
        text-align: left;
    }

    .input-label {
        font-family: 'Arial', sans-serif;
        font-size: 1.1rem;
        font-weight: bold;
        color: #2c3e50;
        margin-bottom: 0.5rem;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
    }

    .input-field {
        background: #ecf0f1;
        border: 2px solid #bdc3c7;
        border-radius: 8px;
        padding: 1rem 1.25rem;
        font-family: 'Arial', sans-serif;
        font-size: 1rem;
        color: #34495e;
        outline: none;
        transition: all 0.3s ease;
        box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
    }

    .input-field:focus {
        border-color: #3498db;
        background: white;
        box-shadow: 0 4px 12px rgba(52, 152, 219, 0.2);
        transform: translateY(-1px);
    }

    .input-field::placeholder {
        color: #7f8c8d;
        font-weight: normal;
    }

    .error-message {
        color: #e74c3c;
        font-family: 'Arial', sans-serif;
        font-size: 0.9rem;
        font-weight: bold;
        margin-top: 0.5rem;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
    }

    .register-btn {
        width: 100%;
        padding: 1rem 2rem;
        background: linear-gradient(135deg, #3498db, #2980b9);
        color: white;
        font-family: 'Arial', sans-serif;
        font-size: 1.1rem;
        font-weight: bold;
        border: 2px solid #2980b9;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
        cursor: pointer;
        transition: all 0.3s ease;
        outline: none;
        position: relative;
        overflow: hidden;
        margin: 1.5rem 0;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
    }

    .register-btn::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        transition: left 0.6s ease;
    }

    .register-btn:hover::before {
        left: 100%;
    }

    .register-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(52, 152, 219, 0.4);
        background: linear-gradient(135deg, #2980b9, #3498db);
    }

    .register-btn:active {
        transform: translateY(0);
        box-shadow: 0 2px 8px rgba(52, 152, 219, 0.3);
    }

    .login-link {
        font-family: 'Arial', sans-serif;
        font-size: 1rem;
        font-weight: bold;
        color: #3498db;
        text-decoration: none;
        transition: all 0.3s ease;
        display: inline-block;
        position: relative;
        margin-top: 1rem;
    }

    .login-link::after {
        content: '';
        position: absolute;
        width: 0;
        height: 2px;
        bottom: -4px;
        left: 50%;
        background: #2980b9;
        transition: all 0.3s ease;
        transform: translateX(-50%);
    }

    .login-link:hover {
        color: #2980b9;
        transform: translateY(-1px);
    }

    .login-link:hover::after {
        width: 100%;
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

    .modal-card {
        background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
        border-radius: 15px;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
        padding: 0;
        max-width: 400px;
        width: 90%;
        text-align: center;
        position: relative;
        border: 3px solid #f39c12;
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
        background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
        color: white;
        padding: 1.5rem;
        margin: 0;
        position: relative;
        overflow: hidden;
        border-bottom: 3px solid #d35400;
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

    .modal-title {
        font-family: 'Arial', sans-serif;
        font-size: 1.5rem;
        font-weight: bold;
        margin: 0 0 0.5rem 0;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
    }

    .modal-subtitle {
        font-family: 'Arial', sans-serif;
        font-size: 1rem;
        font-weight: normal;
        margin: 0;
        opacity: 0.9;
    }

    .modal-content {
        padding: 2rem;
        background: white;
    }

    .modal-btn {
        width: 100%;
        padding: 1rem 2rem;
        background: linear-gradient(135deg, #3498db, #2980b9);
        color: white;
        font-family: 'Arial', sans-serif;
        font-size: 1.1rem;
        font-weight: bold;
        border: 2px solid #2980b9;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
        cursor: pointer;
        transition: all 0.3s ease;
        outline: none;
        position: relative;
        overflow: hidden;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
    }

    .modal-btn::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        transition: left 0.6s ease;
    }

    .modal-btn:hover::before {
        left: 100%;
    }

    .modal-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 16px rgba(52, 152, 219, 0.4);
        background: linear-gradient(135deg, #2980b9, #3498db);
    }

    @media (max-width: 768px) {
        .register-container {
            padding: 1.5rem;
        }

        .register-card {
            max-width: 100%;
            border-radius: 2.5rem;
        }

        .register-header {
            padding: 2.5rem 2rem 2rem;
        }

        .register-title {
            font-size: 3.2rem;
        }

        .logo {
            max-width: 250px;
        }

        .register-content {
            padding: 2.5rem 2rem 2rem;
        }

        .register-form {
            gap: 1.5rem;
        }

        .input-field {
            padding: 1.1rem 1.5rem;
            font-size: 1rem;
        }

        .register-btn {
            padding: 1.25rem 1.75rem;
            font-size: 1.2rem;
        }
    }

    @media (max-width: 480px) {
        .register-container {
            padding: 1rem;
        }

        .register-header {
            padding: 2rem 1.5rem 1.5rem;
        }

        .register-title {
            font-size: 2.8rem;
        }

        .logo {
            max-width: 200px;
        }

        .register-content {
            padding: 2rem 1.5rem;
        }

        .input-group {
            gap: 0.6rem;
        }

        .input-label {
            font-size: 1rem;
        }

        .input-field {
            padding: 1rem 1.25rem;
            font-size: 0.95rem;
        }

        .register-btn {
            padding: 1.1rem 1.5rem;
            font-size: 1.1rem;
            margin: 1rem 0;
        }

        .login-link {
            font-size: 0.9rem;
        }

        .modal-card {
            max-width: 90%;
        }

        .modal-header {
            padding: 1.5rem;
        }

        .modal-title {
            font-size: 1.7rem;
        }

        .modal-content {
            padding: 1.5rem;
        }
    }

    @media (max-width: 320px) {
        .register-title {
            font-size: 2.4rem;
        }

        .logo {
            max-width: 180px;
        }
    }
</style>

<Background />

<div class="register-container">
    <div class="register-card">
        <div class="register-header">
            <img src="/images/logo.png" alt="Proporio Logo" class="logo">
            <h1 class="register-title">Join Us</h1>
        </div>
        
        <div class="register-content">
            <form class="register-form" on:submit={handleRegister}>
                <div class="input-group">
                    <label class="input-label" for="name">Full Name</label>
                    <input 
                        class="input-field" 
                        type="text" 
                        id="name" 
                        name="name" 
                        placeholder="Enter your full name" 
                        required 
                    />
                </div>
                
                <div class="input-group">
                    <label class="input-label" for="username">Username</label>
                    <input 
                        class="input-field" 
                        type="text" 
                        id="username" 
                        name="username" 
                        placeholder="Choose a unique username" 
                        required 
                    />
                    {#if usernameError}
                        <div class="error-message">{usernameError}</div>
                    {/if}
                </div>
                
                <div class="input-group">
                    <label class="input-label" for="email">Email Address</label>
                    <input 
                        class="input-field" 
                        type="email" 
                        id="email" 
                        name="email" 
                        placeholder="Enter your email address" 
                        required
                    />
                    {#if emailError}
                        <div class="error-message">{emailError}</div>
                    {/if}
                </div>

                <div class="input-group">
                    <label class="input-label" for="password">Password</label>
                    <input 
                        class="input-field" 
                        type="password" 
                        id="password" 
                        name="password" 
                        placeholder="Create a secure password" 
                        required 
                    />
                    {#if passwordErrors.length}
                        {#each passwordErrors as err}
                            <div class="error-message">{err}</div>
                        {/each}
                    {/if}
                </div>
                
                <div class="input-group">
                    <label class="input-label" for="confirmPassword">Confirm Password</label>
                    <input 
                        class="input-field" 
                        type="password" 
                        id="confirmPassword" 
                        name="confirmPassword" 
                        placeholder="Confirm your password" 
                        required 
                    />
                </div>

                <button class="register-btn" type="submit">
                    Create Account
                </button>
            </form>
            
            <a 
                class="login-link" 
                href="/login" 
                on:click={() => goto(`${base}/login`)}
            >
                Already have an account? Sign In
            </a>
        </div>
    </div>
</div>

{#if registrationSuccess}
    <div class="modal-overlay">
        <div class="modal-card">
            <div class="modal-header">
                <h2 class="modal-title">Success!</h2>
                <p class="modal-subtitle">Your account has been created successfully</p>
            </div>
            
            <div class="modal-content">
                <button class="modal-btn" on:click={() => goto(`${base}/login`)}>
                    Continue to Login
                </button>
            </div>
        </div>
    </div>
{/if}
