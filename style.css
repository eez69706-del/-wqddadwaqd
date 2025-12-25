/* ===== متغيرات CSS - الوضع المظلم الافتراضي ===== */
:root {
    --primary: #667eea;
    --primary-light: #8b9cff;
    --primary-dark: #5a67d8;
    --secondary: #10b981;
    --danger: #ef4444;
    --warning: #f59e0b;
    --info: #3b82f6;
    --dark-bg: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
    --dark-card-bg: rgba(30, 41, 59, 0.95);
    --dark-card-border: rgba(255, 255, 255, 0.1);
    --dark-text: #ffffff;
    --dark-label: #cbd5e1;
    --dark-input-bg: rgba(30, 41, 59, 0.9);
    --dark-input-border: rgba(255, 255, 255, 0.15);
    --dark-table-bg: rgba(30, 41, 59, 0.9);
    --dark-table-border: rgba(255, 255, 255, 0.1);
}

* {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
    font-family: 'Cairo', sans-serif;
    transition: background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease, transform 0.3s ease;
}

html {
    scroll-behavior: smooth;
}

body {
    background: var(--dark-bg) !important;
    min-height: 100vh;
    position: relative;
    transition: all 0.5s ease;
    overflow-x: hidden;
    color: var(--dark-text) !important;
    line-height: 1.6;
}

body::before {
    content: '';
    position: fixed;
    top: -50%;
    right: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle at 20% 50%, rgba(102, 126, 234, 0.2) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(118, 75, 162, 0.2) 0%, transparent 50%);
    animation: rotate 20s linear infinite;
    pointer-events: none;
    z-index: -2;
}

body::after {
    content: '';
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: url('data:image/svg+xml,<svg width="100" height="100" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M 100 0 L 0 0 0 100" fill="none" stroke="rgba(255,255,255,0.03)" stroke-width="1"/></pattern></defs><rect width="100%" height="100%" fill="url(%23grid)"/></svg>');
    pointer-events: none;
    z-index: -1;
}

@keyframes rotate {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

.container {
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
    position: relative;
    z-index: 1;
}

.stat-card, .bg-white, .card, div[class*="bg-white"] {
    background: var(--dark-card-bg) !important;
    backdrop-filter: blur(20px);
    padding: 35px;
    border-radius: 24px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1);
    text-align: center;
    transition: all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    position: relative;
    overflow: hidden;
    border: 1px solid var(--dark-card-border) !important;
    color: var(--dark-text) !important;
    margin-bottom: 30px;
}

.stat-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(102, 126, 234, 0.2), transparent);
    transition: 0.5s;
}

.stat-card:hover::before {
    left: 100%;
}

.stat-card::after {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(102, 126, 234, 0.1) 0%, transparent 70%);
    opacity: 0;
    transition: opacity 0.5s;
}

.stat-card:hover::after {
    opacity: 1;
}

.stat-card:hover {
    transform: translateY(-15px) scale(1.03) rotateX(5deg);
    box-shadow: 0 20px 60px rgba(102, 126, 234, 0.3), 0 0 0 1px rgba(102, 126, 234, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.4);
}

.stat-icon {
    font-size: 4rem;
    margin-bottom: 20px;
    background: linear-gradient(135deg, var(--primary) 0%, #a78bfa 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    filter: drop-shadow(0 4px 8px rgba(102, 126, 234, 0.3));
    animation: float 3s ease-in-out infinite;
}

@keyframes float {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    50% { transform: translateY(-15px) rotate(5deg); }
}

.stat-number {
    font-size: 3.5rem;
    font-weight: 900;
    margin: 20px 0;
    background: linear-gradient(135deg, var(--primary) 0%, #a78bfa 50%, #f59e0b 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
    position: relative;
}

.stat-label {
    color: var(--dark-label) !important;
    font-size: 1.1rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 2px;
    position: relative;
}

.btn {
    padding: 16px 32px;
    border-radius: 16px;
    border: none;
    cursor: pointer;
    font-weight: 800;
    font-size: 1rem;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    position: relative;
    overflow: hidden;
    text-transform: uppercase;
    letter-spacing: 1px;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
    color: rgb(255, 255, 255) !important;
    text-decoration: none;
}

.btn::before {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.5);
    transform: translate(-50%, -50%);
    transition: width 0.6s, height 0.6s;
}

.btn:hover::before {
    width: 300px;
    height: 300px;
}

.btn-primary {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.btn-primary:hover {
    transform: translateY(-4px) scale(1.05);
    box-shadow: 0 12px 30px rgba(102, 126, 234, 0.5), 0 0 0 1px rgba(102, 126, 234, 0.3);
}

.btn-success {
    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
    box-shadow: 0 8px 20px rgba(16, 185, 129, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.btn-success:hover {
    transform: translateY(-4px) scale(1.05);
    box-shadow: 0 12px 30px rgba(16, 185, 129, 0.5), 0 0 0 1px rgba(16, 185, 129, 0.3);
}

.btn-danger {
    background: linear-gradient(135deg, #ee0979 0%, #ff6a00 100%);
    box-shadow: 0 8px 20px rgba(239, 68, 68, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.btn-danger:hover {
    transform: translateY(-4px) scale(1.05);
    box-shadow: 0 12px 30px rgba(239, 68, 68, 0.5), 0 0 0 1px rgba(239, 68, 68, 0.3);
}

.btn-warning {
    background: linear-gradient(135deg, #f7971e 0%, #ffd200 100%);
    box-shadow: 0 8px 20px rgba(245, 158, 11, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.btn-warning:hover {
    transform: translateY(-4px) scale(1.05);
    box-shadow: 0 12px 30px rgba(245, 158, 11, 0.5), 0 0 0 1px rgba(245, 158, 11, 0.3);
}

.btn-secondary {
    background: linear-gradient(135deg, #4b628f 0%, #4b5563 100%);
    box-shadow: 0 8px 20px rgba(107, 114, 128, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.btn-secondary:hover {
    transform: translateY(-4px) scale(1.05);
    box-shadow: 0 12px 30px rgba(107, 114, 128, 0.5), 0 0 0 1px rgba(107, 114, 128, 0.3);
}

.btn-sm {
    padding: 10px 20px;
    font-size: 0.875rem;
}

.btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    filter: grayscale(1);
}

.btn:disabled:hover {
    transform: none;
}

.input-group {
    margin-bottom: 24px;
    position: relative;
}

.input-group label {
    display: block;
    margin-bottom: 10px;
    font-weight: 800;
    color: var(--dark-text) !important;
    font-size: 1rem;
    text-transform: uppercase;
    letter-spacing: 1px;
}

input, textarea, select {
    width: 100%;
    padding: 16px 20px;
    border: 2px solid var(--dark-input-border) !important;
    border-radius: 16px;
    font-size: 1rem;
    transition: all 0.4s;
    background: var(--dark-input-bg) !important;
    backdrop-filter: blur(10px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1);
    color: var(--dark-text) !important;
}

input::placeholder, textarea::placeholder, select option {
    color: rgba(255, 255, 255, 0.5) !important;
}

input:focus, textarea:focus, select:focus {
    outline: none;
    border-color: var(--primary) !important;
    background: rgba(30, 41, 59, 1) !important;
    box-shadow: 0 0 0 4px rgba(102, 126, 234, 0.15), 0 8px 20px rgba(102, 126, 234, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.3);
    transform: translateY(-3px);
}

.table-container {
    overflow-x: auto;
    border-radius: 20px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1);
    background: var(--dark-table-bg) !important;
    backdrop-filter: blur(20px);
    border: 1px solid var(--dark-table-border) !important;
    margin-bottom: 30px;
}

table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    min-width: 600px;
}

th {
    background: rgba(30, 41, 59, 0.8) !important;
    padding: 20px;
    text-align: right;
    font-weight: 700;
    font-size: 0.95rem;
    letter-spacing: 0.5px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    position: sticky;
    top: 0;
    border-left: none;
    color: var(--dark-text) !important;
}

th:first-child {
    border-top-right-radius: 20px;
}

th:last-child {
    border-top-left-radius: 20px;
}

td {
    padding: 18px 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    transition: all 0.3s;
    background: transparent;
    color: var(--dark-text) !important;
}

tr:last-child td {
    border-bottom: none;
}

tr:hover td {
    background: linear-gradient(90deg, rgba(102, 126, 234, 0.08) 0%, transparent 100%);
    transform: translateX(-5px);
}

.badge {
    padding: 8px 16px;
    border-radius: 50px;
    font-size: 0.875rem;
    font-weight: 900;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    text-transform: uppercase;
    letter-spacing: 1px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.3);
    color: white !important;
}

.badge-success {
    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.badge-warning {
    background: linear-gradient(135deg, #f7971e 0%, #ffd200 100%);
}

.badge-danger {
    background: linear-gradient(135deg, #ee0979 0%, #ff6a00 100%);
}

.badge-info {
    background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.alert {
    padding: 18px 24px;
    border-radius: 16px;
    margin-bottom: 24px;
    display: flex;
    align-items: center;
    gap: 16px;
    font-weight: 700;
    box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1);
    animation: slideDown 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    border-right: 5px solid;
    backdrop-filter: blur(10px);
    color: var(--dark-text) !important;
    background: rgba(30, 41, 59, 0.8) !important;
}

@keyframes slideDown {
    from {
        opacity: 0;
        transform: translateY(-30px) scale(0.9);
    }
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

.alert-success {
    background: linear-gradient(135deg, rgba(17, 153, 142, 0.15) 0%, rgba(56, 239, 125, 0.15) 100%);
    border-color: var(--secondary);
}

.alert-error {
    background: linear-gradient(135deg, rgba(238, 9, 121, 0.15) 0%, rgba(255, 106, 0, 0.15) 100%);
    border-color: var(--danger);
}

.alert-info {
    background: linear-gradient(135deg, rgba(79, 172, 254, 0.15) 0%, rgba(0, 242, 254, 0.15) 100%);
    border-color: var(--info);
}

.modal {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(15, 23, 42, 0.95) !important;
    backdrop-filter: blur(15px) !important;
    z-index: 1000;
    align-items: center;
    justify-content: center;
    animation: fadeIn 0.4s ease;
}

.modal.active {
    display: flex;
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

.modal-content {
    background: var(--dark-card-bg) !important;
    backdrop-filter: blur(20px);
    padding: 35px;
    border-radius: 24px;
    max-width: 600px;
    width: 90%;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 25px 80px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 0 0 1px var(--dark-card-border);
    animation: scaleIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
    border: 1px solid var(--dark-card-border) !important;
    color: var(--dark-text) !important;
}

@keyframes scaleIn {
    from {
        opacity: 0;
        transform: scale(0.7) translateY(30px);
    }
    to {
        opacity: 1;
        transform: scale(1) translateY(0);
    }
}

.modal-close {
    position: absolute;
    top: 20px;
    left: 20px;
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: var(--dark-text) !important;
}

.loading {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(15, 23, 42, 0.95) !important;
    backdrop-filter: blur(15px);
    z-index: 9999;
    align-items: center;
    justify-content: center;
}

.loading.active {
    display: flex;
}

.spinner {
    width: 70px;
    height: 70px;
    border: 7px solid rgba(255, 255, 255, 0.1);
    border-top: 7px solid var(--primary);
    border-right: 7px solid var(--info);
    border-radius: 50%;
    animation: spin 1.2s cubic-bezier(0.5, 0, 0.5, 1) infinite;
    box-shadow: 0 0 30px rgba(102, 126, 234, 0.4), inset 0 0 20px rgba(102, 126, 234, 0.1);
}

@keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

.tabs {
    display: flex;
    gap: 10px;
    margin-bottom: 30px;
    flex-wrap: wrap;
}

.tab-btn {
    padding: 18px 28px;
    border: none;
    background: rgba(30, 41, 59, 0.5) !important;
    backdrop-filter: blur(10px);
    cursor: pointer;
    font-weight: 800;
    font-size: 1rem;
    transition: all 0.4s;
    position: relative;
    text-transform: uppercase;
    letter-spacing: 1px;
    color: var(--dark-label) !important;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1);
    border-radius: 16px;
}

.tab-btn::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 4px;
    background: linear-gradient(135deg, var(--primary) 0%, var(--info) 100%);
    transform: scaleX(0);
    transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    border-radius: 4px 4px 0 0;
}

.tab-btn:hover {
    background: rgba(102, 126, 234, 0.2) !important;
    color: var(--primary) !important;
    transform: translateY(-2px);
}

.tab-btn.active {
    background: linear-gradient(135deg, var(--primary) 0%, #764ba2 100%) !important;
    color: white !important;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.tab-btn.active::after {
    transform: scaleX(1);
}

.tab-content {
    display: none;
    animation: fadeInUp 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.tab-content.active {
    display: block;
}

@keyframes fadeInUp {
    from {
        opacity: 0;
        transform: translateY(30px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

.role-badge {
    padding: 8px 16px;
    border-radius: 50px;
    font-size: 0.875rem;
    font-weight: 900;
    display: inline-block;
    text-transform: uppercase;
    letter-spacing: 1px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.3);
    color: white !important;
}

.role-badge-admin {
    background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
}

.role-badge-manager {
    background: linear-gradient(135deg, var(--primary) 0%, var(--info) 100%);
}

.role-badge-employee {
    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.role-item {
    background: var(--dark-card-bg) !important;
    backdrop-filter: blur(10px);
    border: 2px solid var(--dark-input-border) !important;
    border-radius: 16px;
    padding: 20px;
    margin-bottom: 12px;
    cursor: pointer;
    color: var(--dark-text) !important;
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.role-item:hover {
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%) !important;
    transform: translateX(-8px) scale(1.02);
    border-color: var(--primary) !important;
    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.role-item.selected {
    background: linear-gradient(135deg, var(--primary) 0%, #764ba2 100%) !important;
    color: white !important;
    border-color: var(--primary) !important;
    box-shadow: 0 12px 30px rgba(102, 126, 234, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.3);
    transform: translateX(-8px) scale(1.05);
}

.toast {
    position: fixed;
    top: 30px;
    right: 30px;
    padding: 18px 28px;
    border-radius: 16px;
    color: white !important;
    font-weight: 800;
    z-index: 10000;
    animation: slideInRight 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275), fadeOut 0.4s ease 2.7s forwards;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3);
    backdrop-filter: blur(15px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    max-width: 400px;
}

.toast-success {
    background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
}

.toast-error {
    background: linear-gradient(135deg, #ee0979 0%, #ff6a00 100%);
}

.toast-info {
    background: linear-gradient(135deg, var(--primary) 0%, var(--info) 100%);
}

@keyframes slideInRight {
    from {
        transform: translateX(400px) scale(0.8);
        opacity: 0;
    }
    to {
        transform: translateX(0) scale(1);
        opacity: 1;
    }
}

@keyframes fadeOut {
    from { 
        opacity: 1; 
        transform: translateX(0);
    }
    to { 
        opacity: 0; 
        transform: translateX(400px) scale(0.8);
    }
}

#darkModeToggle {
    display: none !important;
}

.employee-card {
    background: var(--dark-card-bg) !important;
    backdrop-filter: blur(20px);
    border-radius: 20px;
    padding: 25px;
    margin-bottom: 20px;
    border: 1px solid var(--dark-card-border) !important;
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1);
    transition: all 0.3s ease;
    color: var(--dark-text) !important;
}

.employee-card:hover {
    transform: translateY(-10px);
    box-shadow: 0 15px 40px rgba(102, 126, 234, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.2);
}

.navbar {
    background: var(--dark-card-bg) !important;
    backdrop-filter: blur(20px);
    padding: 20px 30px;
    border-radius: 20px;
    margin-bottom: 30px;
    border: 1px solid var(--dark-card-border) !important;
    box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.1);
    color: var(--dark-text) !important;
}

.nav-links {
    display: flex;
    gap: 20px;
    list-style: none;
}

.nav-links a {
    color: var(--dark-text) !important;
    text-decoration: none;
    font-weight: 700;
    padding: 10px 20px;
    border-radius: 12px;
    transition: all 0.3s;
}

.nav-links a:hover {
    background: rgba(102, 126, 234, 0.1);
    transform: translateY(-2px);
}

.header {
    text-align: center;
    padding: 40px 0;
    margin-bottom: 40px;
}

.header h1 {
    font-size: 3rem;
    background: linear-gradient(135deg, var(--primary) 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 20px;
    color: transparent !important;
}

.header p {
    color: var(--dark-label) !important;
    font-size: 1.2rem;
}

.grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 30px;
    margin-bottom: 40px;
}

.footer {
    text-align: center;
    padding: 30px;
    margin-top: 50px;
    background: var(--dark-card-bg) !important;
    backdrop-filter: blur(20px);
    border-radius: 20px;
    border: 1px solid var(--dark-card-border) !important;
    color: var(--dark-label) !important;
}

h1, h2, h3, h4, h5, h6, p, span, label, div {
    color: var(--dark-text) !important;
}

.text-gray-600, .text-gray-700, .text-gray-800 {
    color: var(--dark-label) !important;
}

.text-blue-600 {
    color: #60a5fa !important;
}

.text-green-600 {
    color: #34d399 !important;
}

.text-red-600 {
    color: #f87171 !important;
}

.text-yellow-600 {
    color: #fbbf24 !important;
}

.text-purple-600 {
    color: #a78bfa !important;
}

::-webkit-scrollbar {
    width: 10px;
    height: 10px;
}

::-webkit-scrollbar-track {
    background: rgba(15, 23, 42, 0.5);
}

::-webkit-scrollbar-thumb {
    background: rgba(102, 126, 234, 0.5);
    border-radius: 5px;
}

::-webkit-scrollbar-thumb:hover {
    background: rgba(102, 126, 234, 0.8);
}

[class*="bg-gray-50"], [class*="bg-gray-100"] {
    background: rgba(30, 41, 59, 0.5) !important;
}

[class*="border-gray"] {
    border-color: var(--dark-border) !important;
}

.welcome-page {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100vh;
    overflow: hidden;
    background: linear-gradient(135deg, #000000 0%, #000000 100%);
    z-index: 10000;
}

.welcome-wrapper {
    position: relative;
    width: 100%;
    height: 100%;
}

.video-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
}

.welcome-video {
    width: 120%;
    height: 120%;
    object-fit: cover;
    filter: brightness(0.4);
    animation: videoFadeIn 2s ease-out;
}

.video-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: linear-gradient(135deg, rgba(26, 26, 46, 0.8) 0%, rgba(22, 33, 62, 0.6) 50%, rgba(0, 102, 255, 0.2) 100%);
}

.welcome-content {
    position: relative;
    z-index: 2;
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 30px;
    text-align: center;
    animation: contentFadeIn 1.5s ease-out 0.5s both;
}

.welcome-title {
    color: white;
    font-size: 3.5rem;
    margin-bottom: 30px;
    font-family: 'Cairo', sans-serif;
    font-weight: 800;
    text-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
}

.welcome-title i {
    color: #00d4ff;
    margin-left: 15px;
    animation: pulse 2s infinite;
}

.welcome-message {
    background: rgba(30, 41, 59, 0.8) !important;
    backdrop-filter: blur(20px);
    border-radius: 20px;
    padding: 40px;
    margin-bottom: 40px;
    max-width: 900px;
    min-height: 500px;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
}

.welcome-text {
    color: white !important;
    font-size: 1.8rem;
    line-height: 1.6;
    margin-bottom: 30px;
    font-style: italic;
}

.welcome-text i {
    color: #00d4ff;
    margin: 0 10px;
}

.features-list {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 20px;
    margin-top: 30px;
}

.feature {
    display: flex;
    align-items: center;
    background: rgba(30, 41, 59, 0.6) !important;
    padding: 12px 25px;
    border-radius: 50px;
    color: white !important;
    font-size: 1.1rem;
    transition: all 0.3s ease;
}

.feature:hover {
    background: rgba(0, 212, 255, 0.2) !important;
    transform: translateY(-3px);
}

.feature i {
    color: #00ff88;
    margin-left: 10px;
    font-size: 1.2rem;
}

.start-button {
    background: linear-gradient(135deg, #0066ff 0%, #00d4ff 100%);
    color: white;
    border: none;
    padding: 20px 60px;
    font-size: 1.5rem;
    font-family: 'Cairo', sans-serif;
    font-weight: 700;
    border-radius: 50px;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 10px 30px rgba(0, 102, 255, 0.4);
    display: flex;
    align-items: center;
    gap: 15px;
    animation: buttonGlow 2s infinite alternate;
    margin-bottom: 40px;
}

.start-button:hover {
    transform: translateY(-5px) scale(1.05);
    box-shadow: 0 15px 40px rgba(0, 102, 255, 0.6);
    background: linear-gradient(135deg, #00d4ff 0%, #0066ff 100%);
}

.start-button i {
    font-size: 1.8rem;
}

@keyframes videoFadeIn {
    from {
        opacity: 0;
        transform: scale(1.1);
    }
    to {
        opacity: 1;
        transform: scale(1);
    }
}

@keyframes contentFadeIn {
    from {
        opacity: 0;
        transform: translateY(30px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes pulse {
    0% {
        transform: scale(1);
    }
    50% {
        transform: scale(1.1);
    }
    100% {
        transform: scale(1);
    }
}

@keyframes buttonGlow {
    from {
        box-shadow: 0 10px 30px rgba(0, 102, 255, 0.4);
    }
    to {
        box-shadow: 0 10px 40px rgba(0, 212, 255, 0.6);
    }
}

.permission-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 10px;
    border-bottom: 1px solid var(--dark-input-border);
}

.permission-group {
    margin: 20px 0;
}

.report-box {
    background: var(--dark-input-bg) !important;
    padding: 20px;
    border-radius: 12px;
    border: 1px solid var(--dark-input-border) !important;
}

.empty-state {
    text-align: center;
    padding: 40px;
    color: var(--dark-label) !important;
}

.empty-state i {
    font-size: 48px;
    margin-bottom: 20px;
    color: var(--primary);
}

.employee-section {
    background: var(--dark-card-bg) !important;
    border-radius: 20px;
    padding: 25px;
    margin-bottom: 25px;
    border: 1px solid var(--dark-card-border) !important;
}

.section-title {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1.25rem;
    font-weight: 700;
    margin-bottom: 20px;
    color: var(--dark-text) !important;
}

.promotion-history {
    background: var(--dark-input-bg) !important;
    padding: 15px;
    border-radius: 10px;
    margin-bottom: 10px;
    border: 1px solid var(--dark-input-border) !important;
}

.admin-home-btn {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white !important;
    padding: 10px 20px;
    border-radius: 10px;
    border: none;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-weight: 700;
    transition: all 0.3s;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.admin-home-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
}

.btn-back {
    background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);
    color: white;
    padding: 10px 20px;
    border-radius: 10px;
    border: none;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 20px;
    transition: all 0.3s;
}

.btn-back:hover {
    transform: translateX(-5px);
    box-shadow: 0 5px 15px rgba(0,0,0,0.2);
}

.notifications-container {
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 10001;
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-width: 400px;
}

.notification-item {
    background: var(--dark-card-bg) !important;
    backdrop-filter: blur(20px);
    border-radius: 12px;
    padding: 15px;
    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
    border: 1px solid var(--dark-card-border) !important;
    color: var(--dark-text) !important;
    animation: slideInRight 0.3s ease;
    cursor: pointer;
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;
}

.notification-item:hover {
    transform: translateX(-5px);
    box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3);
}

.notification-item::before {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 5px;
    height: 100%;
    border-top-left-radius: 12px;
    border-bottom-left-radius: 12px;
}

#profilePage .stat-card {
    background: var(--dark-card-bg) !important;
    padding: 1rem;
    border-radius: 0.75rem;
    text-align: center;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3);
    transition: all 0.3s ease;
}

#profilePage .stat-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.4);
}

#profilePage input[disabled] {
    background-color: rgba(30, 41, 59, 0.7) !important;
    cursor: not-allowed;
    opacity: 0.7;
}

#profilePage #currentPhotoContainer {
    padding: 1rem;
    background: rgba(30, 41, 59, 0.5) !important;
    border-radius: 0.75rem;
    margin-bottom: 1rem;
}

.chat-message {
    animation: fadeInUp 0.3s ease-out;
}

#chatMessages::-webkit-scrollbar {
    width: 8px;
}

#chatMessages::-webkit-scrollbar-track {
    background: rgba(30, 41, 59, 0.5);
    border-radius: 4px;
}

#chatMessages::-webkit-scrollbar-thumb {
    background: rgba(102, 126, 234, 0.5);
    border-radius: 4px;
}

#chatMessages::-webkit-scrollbar-thumb:hover {
    background: rgba(102, 126, 234, 0.8);
}

.message-container {
    transition: all 0.3s ease;
    background: var(--dark-card-bg) !important;
    border: 1px solid var(--dark-card-border) !important;
}

.message-container:hover {
    transform: translateY(-2px);
}

#emojiPopup {
    position: fixed;
    top: 140px;
    right: 320px;
    width: 380px;
    height: 480px;
    z-index: 10000;
}

.emoji-dark-container {
    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
    border-radius: 16px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.1);
    height: 100%;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    backdrop-filter: blur(10px);
}

.emoji-dark-header {
    background: rgba(0, 0, 0, 0.4);
    padding: 18px 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.emoji-dark-close {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #fff;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s;
}

.emoji-dark-close:hover {
    background: rgba(239, 68, 68, 0.2);
    border-color: rgba(239, 68, 68, 0.4);
    transform: rotate(90deg);
}

.emoji-dark-tabs {
    display: flex;
    background: rgba(0, 0, 0, 0.3);
    padding: 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.emoji-dark-tab {
    flex: 1;
    background: none;
    border: none;
    color: #9ca3af;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 10px 5px;
    border-radius: 8px;
    gap: 6px;
}

.emoji-dark-tab:hover {
    background: rgba(255, 255, 255, 0.05);
    color: #d1d5db;
}

.emoji-dark-tab.active {
    background: rgba(79, 70, 229, 0.2);
    color: #8b5cf6;
    box-shadow: 0 2px 8px rgba(139, 92, 246, 0.3);
}

.emoji-dark-content {
    flex: 1;
    overflow: hidden;
    padding: 15px;
}

.emoji-tab-content {
    display: none;
    height: 100%;
    animation: fadeIn 0.3s ease;
}

.emoji-tab-content.active {
    display: block;
}

.emoji-dark-grid {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 8px;
    height: 100%;
    overflow-y: auto;
    padding-right: 5px;
}

.emoji-dark-grid::-webkit-scrollbar {
    width: 6px;
}

.emoji-dark-grid::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 10px;
}

.emoji-dark-grid::-webkit-scrollbar-thumb {
    background: linear-gradient(to bottom, #8b5cf6, #6366f1);
    border-radius: 10px;
}

.emoji-dark-grid button {
    width: 52px;
    height: 52px;
    font-size: 22px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
}

.emoji-dark-grid button:hover {
    background: linear-gradient(135deg, #8b5cf6, #6366f1);
    transform: scale(1.15) rotate(5deg);
    border: none;
    box-shadow: 0 5px 15px rgba(139, 92, 246, 0.4);
}

.meeting-item {
    transition: all 0.3s ease;
    border-left: 4px solid #3b82f6;
    background: var(--dark-card-bg) !important;
}

.meeting-item:hover {
    transform: translateX(-5px);
    box-shadow: 0 4px 12px rgba(59, 130, 246, 0.1);
}

@media (max-width: 768px) {
    .container {
        padding: 15px;
    }
    
    .stat-card {
        padding: 25px;
    }
    
    .stat-number {
        font-size: 2.5rem;
    }
    
    .stat-icon {
        font-size: 3rem;
    }
    
    .btn {
        padding: 14px 24px;
        font-size: 0.9rem;
    }
    
    .header h1 {
        font-size: 2rem;
    }
    
    .grid {
        grid-template-columns: 1fr;
    }
    
    .nav-links {
        flex-direction: column;
        gap: 10px;
    }
    
    .welcome-title {
        font-size: 2.5rem;
    }
    
    .welcome-text {
        font-size: 1.4rem;
    }
    
    .welcome-message {
        padding: 25px;
    }
}

@media (max-width: 480px) {
    .stat-card {
        padding: 20px;
    }
    
    .modal-content {
        padding: 25px;
        width: 95%;
    }
    
    .toast {
        right: 15px;
        left: 15px;
        max-width: none;
    }





    /* إصلاح الدائرة العالقة */
.settings-main-btn .settings-badge {
    background: rgba(255, 255, 255, 0.2);
    padding: 8px;
    border-radius: 12px;
    font-size: 20px;
    animation: spin-slow 20s linear infinite;
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
}

/* إصلاح الحركة */
@keyframes spin-slow {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}

/* إزالة تأثير النبض الزائد */
.settings-main-btn {
    animation: pulse-subtle 4s infinite;
}

@keyframes pulse-subtle {
    0% { box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3); }
    50% { box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5); }
    100% { box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3); }
}

/* منع التوقف */
.settings-main-btn:hover .settings-badge {
    animation: spin-fast 1s linear infinite;
}

@keyframes spin-fast {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
}







/* نافذة الإعدادات المنبثقة */
#settingsPopup {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 9999;
    display: none;
}

#settingsPopup.show {
    display: block;
    animation: fadeIn 0.3s ease;
}

.popup-overlay {
    position: absolute;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(3px);
}

.popup-content {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background: white;
    width: 90%;
    max-width: 500px;
    max-height: 80vh;
    border-radius: 15px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    overflow: hidden;
    animation: popupSlide 0.3s ease;
}

@keyframes popupSlide {
    from {
        opacity: 0;
        transform: translate(-50%, -40%);
    }
    to {
        opacity: 1;
        transform: translate(-50%, -50%);
    }
}

.popup-header {
    background: linear-gradient(to right, #667eea, #764ba2);
    color: white;
    padding: 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.popup-header h2 {
    margin: 0;
    font-size: 20px;
    display: flex;
    align-items: center;
}

.popup-close {
    background: rgba(255, 255, 255, 0.2);
    border: none;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    color: white;
    font-size: 20px;
    cursor: pointer;
    transition: 0.3s;
}

.popup-close:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: rotate(90deg);
}

.popup-body {
    padding: 20px;
    max-height: 50vh;
    overflow-y: auto;
}

.settings-group {
    margin-bottom: 25px;
    padding-bottom: 15px;
    border-bottom: 1px solid #eee;
}

.settings-group:last-child {
    border-bottom: none;
}

.settings-group h3 {
    color: #333;
    margin-bottom: 15px;
    font-size: 16px;
    display: flex;
    align-items: center;
}

.setting-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 0;
}

.setting-input {
    padding: 8px 12px;
    border: 1px solid #ddd;
    border-radius: 6px;
    width: 150px;
}

.popup-footer {
    padding: 15px 20px;
    background: #f9f9f9;
    display: flex;
    gap: 10px;
    justify-content: flex-end;
}

/* زر الإعدادات البسيط */
.simple-settings-btn {
    background: #667eea;
    color: white;
    padding: 10px 20px;
    border: none;
    border-radius: 10px;
    cursor: pointer;
    font-size: 14px;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    transition: all 0.3s;
    margin: 5px;
}

.simple-settings-btn:hover {
    background: #5a6fd8;
    transform: translateY(-2px);
    box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
}

/* الوضع الداكن */
.dark .popup-content {
    background: #1e293b;
    color: white;
}

.dark .popup-header {
    background: linear-gradient(to right, #4f46e5, #7c3aed);
}

.dark .popup-body {
    color: #e5e7eb;
}

.dark .settings-group {
    border-bottom-color: #374151;
}

.dark .settings-group h3 {
    color: #e5e7eb;
}

.dark .setting-input {
    background: #374151;
    border-color: #4b5563;
    color: white;
}

.dark .popup-footer {
    background: #111827;
}