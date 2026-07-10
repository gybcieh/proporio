<style>
    @import url('https://fonts.googleapis.com/css2?family=Fredoka:wght@300;400;500;600;700&family=Nunito:wght@400;600;700;800&display=swap');
    
    * {
        box-sizing: border-box;
    }

    .bg-gradient {
        position: fixed;
        top: 0; 
        left: 0; 
        width: 100vw; 
        height: 100vh;
        z-index: -2;
        background: url('/images/fields.jpg') no-repeat center center fixed;
        background-size: cover;
        overflow: hidden;
    }

    .cloud {
        position: absolute;
        background: rgba(255, 255, 255, 0.7);
        border-radius: 100px;
        opacity: 0.8;
        animation: cloudmove 25s linear infinite;
        backdrop-filter: blur(1px);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    
    .cloud::before {
        content: '';
        position: absolute;
        background: rgba(255, 255, 255, 0.7);
        border-radius: 100px;
        top: -50%;
        left: 10px;
        width: 50px;
        height: 50px;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
    }
    
    .cloud::after {
        content: '';
        position: absolute;
        background: rgba(255, 255, 255, 0.7);
        border-radius: 100px;
        top: -45%;
        right: 15px;
        width: 60px;
        height: 60px;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);
    }

    .cloud1 { 
        width: 120px; height: 60px; 
        top: 5%; left: -120px; 
        animation-delay: 0s; 
    }
    .cloud2 { 
        width: 80px; height: 40px; 
        top: 12%; left: -80px; 
        animation-delay: 8s; 
    }
    .cloud3 { 
        width: 140px; height: 70px; 
        top: 18%; left: -140px; 
        animation-delay: 16s; 
    }
    .cloud4 { 
        width: 100px; height: 50px; 
        top: 8%; left: -100px; 
        animation-delay: 12s; 
    }
    .cloud5 { 
        width: 90px; height: 45px; 
        top: 15%; left: -90px; 
        animation-delay: 20s; 
    }

    @keyframes cloudmove {
        0% { transform: translateX(0); }
        100% { transform: translateX(calc(100vw + 200px)); }
    }
</style>

<div class="bg-gradient">
    <div class="cloud cloud1"></div>
    <div class="cloud cloud2"></div>
    <div class="cloud cloud3"></div>
    <div class="cloud cloud4"></div>
    <div class="cloud cloud5"></div>
</div>