<script lang="ts">
    import { goto } from "$app/navigation";
    import { base } from "$app/paths";
    import { browser } from "$app/environment";
    import { login } from "../../store/auth";
    import axios from "axios";
    import Background from "../../components/Game/background.svelte";

    let errorMessage = '';
    let showErrorPopup = false;

    let username = '';
    let password = '';

    async function handleLogin(event: Event) {
        event.preventDefault();

        const formData = new FormData(event.target as HTMLFormElement);
        const email = formData.get("email");
        const password = formData.get("password");

        const response = await login(email as string, password as string);
        if ('error' in response) {
            console.log('Response from Login:', response.error);
            errorMessage = response.error;
            showErrorPopup = true;
        }
    }

    function closeErrorPopup() {
        showErrorPopup = false;
        errorMessage = '';
    }
</script>

<style>
    @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@300;400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap');
    
    * {
        box-sizing: border-box;
    }



    .login-container {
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

    .login-card {
        background: linear-gradient(135deg, #2c3e50 0%, #3498db 100%);
        border-radius: 15px;
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
        padding: 0;
        width: 100%;
        max-width: 450px;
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

    .login-header {
        background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%);
        color: white;
        padding: 3rem 2.5rem 2.5rem;
        margin: 0;
        position: relative;
        overflow: hidden;
        border-bottom: 3px solid #d35400;
    }

    .login-header::before {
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
        font-size: 4rem;
        font-weight: 700;
        margin: 0 0 1rem 0;
        text-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
        letter-spacing: 2px;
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

    .login-content {
        padding: 3rem 3rem 2.5rem;
        background: white;
    }

    .form-group {
        display: flex;
        flex-direction: column;
        gap: 0.8rem;
        margin-bottom: 2rem;
        text-align: left;
    }

    .form-label {
        font-family: 'Nunito', sans-serif;
        font-size: 1.1rem;
        font-weight: 600;
        color: #2c3e50;
        letter-spacing: 0.3px;
        margin-left: 0.5rem;
        text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.1);
    }

    .form-input {
        background: #ffffff;
        border: 2px solid #ecf0f1;
        border-radius: 0.5rem;
        padding: 1.25rem 1.75rem;
        font-family: 'Nunito', sans-serif;
        font-size: 1.1rem;
        color: #34495e;
        outline: none;
        transition: all 0.3s ease;
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .form-input:focus {
        border-color: #3498db;
        background: #ffffff;
        box-shadow: 0 4px 8px rgba(52, 152, 219, 0.2);
        transform: translateY(-2px);
    }

    .form-input::placeholder {
        color: #bdc3c7;
        font-weight: 500;
    }

    .login-btn {
        width: 100%;
        padding: 1.5rem 2rem;
        background: linear-gradient(145deg, #4da6e6, #2980b9, #1f5f8b);
        color: white;
        font-family: 'Nunito', sans-serif;
        font-size: 1.3rem;
        font-weight: 700;
        border: 3px solid #2980b9;
        border-radius: 1.5rem;
        box-shadow: 
            0 8px 16px rgba(52, 152, 219, 0.4),
            inset 0 2px 4px rgba(255, 255, 255, 0.3),
            inset 0 -2px 4px rgba(0, 0, 0, 0.2);
        cursor: pointer;
        transition: all 0.3s ease;
        outline: none;
        position: relative;
        overflow: hidden;
        letter-spacing: 0.5px;
        margin: 1.5rem 0;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    }

    .login-btn::before {
        content: '';
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        transition: left 0.6s ease;
    }

    .login-btn:hover::before {
        left: 100%;
    }

    .login-btn:hover {
        transform: translateY(-3px) scale(1.02);
        box-shadow: 
            0 12px 24px rgba(52, 152, 219, 0.5),
            inset 0 3px 6px rgba(255, 255, 255, 0.4),
            inset 0 -3px 6px rgba(0, 0, 0, 0.25);
        background: linear-gradient(145deg, #5cb3ea, #3498db, #2471a3);
        border-color: #3498db;
    }

    .login-btn:active {
        transform: translateY(-1px) scale(0.98);
        box-shadow: 
            0 4px 8px rgba(52, 152, 219, 0.4),
            inset 0 1px 3px rgba(255, 255, 255, 0.2),
            inset 0 -1px 3px rgba(0, 0, 0, 0.3);
        background: linear-gradient(145deg, #2980b9, #1f5f8b, #174a6b);
    }

    .register-link {
        font-family: 'Nunito', sans-serif;
        font-size: 1rem;
        font-weight: 600;
        color: #3498db;
        text-decoration: none;
        transition: all 0.3s ease;
        letter-spacing: 0.3px;
        display: inline-block;
        position: relative;
    }

    .register-link::after {
        content: '';
        position: absolute;
        width: 0;
        height: 2px;
        bottom: -4px;
        left: 50%;
        background: linear-gradient(135deg, #3498db, #2980b9);
        transition: all 0.3s ease;
        transform: translateX(-50%);
    }

    .register-link:hover {
        color: #2980b9;
        transform: translateY(-2px);
    }

    .register-link:hover::after {
        width: 100%;
    }

    .error-popup {
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #ff6b6b, #ee5a52);
        color: white;
        padding: 1.5rem 2rem;
        border-radius: 1rem;
        box-shadow: 
            0 15px 35px rgba(255, 107, 107, 0.3),
            0 8px 20px rgba(0, 0, 0, 0.15);
        z-index: 1000;
        min-width: 300px;
        max-width: 400px;
        font-family: 'Nunito', sans-serif;
        font-weight: 600;
        animation: slideInRight 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
        border: 2px solid rgba(255, 255, 255, 0.2);
        backdrop-filter: blur(20px);
    }

    .error-popup.hide {
        animation: slideOutRight 0.3s cubic-bezier(0.55, 0, 0.1, 1) forwards;
    }

    @keyframes slideInRight {
        0% {
            opacity: 0;
            transform: translateX(100px) scale(0.9);
        }
        100% {
            opacity: 1;
            transform: translateX(0) scale(1);
        }
    }

    @keyframes slideOutRight {
        0% {
            opacity: 1;
            transform: translateX(0) scale(1);
        }
        100% {
            opacity: 0;
            transform: translateX(100px) scale(0.9);
        }
    }

    .error-popup-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
    }

    .error-popup-message {
        flex: 1;
        font-size: 1rem;
        line-height: 1.4;
    }

    .error-popup-close {
        background: none;
        border: none;
        color: white;
        font-size: 1.5rem;
        cursor: pointer;
        padding: 0;
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: all 0.2s ease;
        opacity: 0.8;
    }

    .error-popup-close:hover {
        opacity: 1;
        background: rgba(255, 255, 255, 0.2);
        transform: scale(1.1);
    }

    @media (max-width: 768px) {
        .login-container {
            padding: 1.5rem;
        }

        .login-card {
            max-width: 100%;
            border-radius: 15px;
        }

        .login-header {
            padding: 2.5rem 2rem 2rem;
        }

        .cartoon-title {
            font-size: 3.2rem;
        }

        .logo {
            max-width: 250px;
        }

        .login-content {
            padding: 2.5rem 2rem 2rem;
        }

        .form-input {
            padding: 1.1rem 1.5rem;
            font-size: 1rem;
        }

        .login-btn {
            padding: 1.25rem 1.75rem;
            font-size: 1.2rem;
        }
    }

    @media (max-width: 480px) {
        .login-container {
            padding: 1rem;
        }

        .login-header {
            padding: 2rem 1.5rem 1.5rem;
        }

        .cartoon-title {
            font-size: 2.8rem;
        }

        .logo {
            max-width: 200px;
        }

        .login-content {
            padding: 2rem 1.5rem;
        }

        .form-group {
            margin-bottom: 1.5rem;
        }

        .form-label {
            font-size: 1rem;
        }

        .form-input {
            padding: 1rem 1.25rem;
            font-size: 0.95rem;
        }

        .login-btn {
            padding: 1.1rem 1.5rem;
            font-size: 1.1rem;
            margin: 1rem 0;
        }

        .register-link {
            font-size: 0.9rem;
        }

        .error-popup {
            top: 10px;
            right: 10px;
            left: 10px;
            min-width: auto;
            max-width: none;
            padding: 1.25rem 1.5rem;
        }

        .error-popup-message {
            font-size: 0.95rem;
        }
    }

    @media (max-width: 320px) {
        .cartoon-title {
            font-size: 2.4rem;
        }

        .logo {
            max-width: 180px;
        }
    }
</style>

{#if showErrorPopup}
    <div class="error-popup" class:hide={!showErrorPopup}>
        <div class="error-popup-content">
            <div class="error-popup-message">{errorMessage}</div>
            <button class="error-popup-close" on:click={closeErrorPopup} aria-label="Close error message">
                ×
            </button>
        </div>
    </div>
{/if}

<Background />

<div class="login-container">
    <div class="login-card">
        <div class="login-header">
            <img src="/images/logo.png" alt="Proporio Logo" class="logo">
            <h1 class="cartoon-title">Sign In</h1>
        </div>
        
        <div class="login-content">
            <form on:submit={handleLogin}>
                <div class="form-group">
                    <label for="email" class="form-label">Email or Username</label>
                    <input 
                        bind:value={username}
                        class="form-input" 
                        type="text" 
                        id="email" 
                        name="email" 
                        placeholder="Enter your email or username"
                        required
                    >
                </div>
                
                <div class="form-group">
                    <label for="password" class="form-label">Password</label>
                    <input 
                        bind:value={password}
                        class="form-input" 
                        type="password" 
                        id="password" 
                        name="password" 
                        placeholder="Enter your password"
                        required
                    >
                </div>
                
                <button type="submit" class="login-btn">
                    Login
                </button>
                
                <a 
                    class="register-link" 
                    href="/register" 
                    on:click={() => {goto(`${base}/register`)}}
                >
                    Don't have an account? Register
                </a>
            </form>
        </div>
    </div>
</div>
