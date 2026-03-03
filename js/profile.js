// 1. 頁面載入時：讀取資料並填入
       document.addEventListener('DOMContentLoaded', () => {
           const session = JSON.parse(localStorage.getItem(SESSION_KEY));
           if (!session) return;

           // 從資料庫抓取完整資料 (因為 session 可能只存了少部分)
           const usersDB = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
           const currentUser = usersDB.find(u => u.id === session.id);

           if (currentUser) {
               // 填入資料 (如果該欄位沒有資料，就保持空白)
               document.getElementById('p-email').value = currentUser.email || '';
               document.getElementById('p-username').value = currentUser.username || '';
               document.getElementById('p-phone').value = currentUser.phone || '';
               document.getElementById('p-country').value = currentUser.country || 'TW';
               document.getElementById('p-company').value = currentUser.company || '';
               document.getElementById('p-jobtitle').value = currentUser.jobTitle || '';
               document.getElementById('p-industry').value = currentUser.industry || '';
               document.getElementById('p-company-phone').value = currentUser.companyPhone || '';
               document.getElementById('p-address').value = currentUser.address || '';
           }
       });

       // 2. 表單送出時：儲存資料
       function saveProfile(event) {
           event.preventDefault(); // 防止頁面刷新

           const session = JSON.parse(localStorage.getItem(SESSION_KEY));
           let usersDB = JSON.parse(localStorage.getItem(USERS_KEY)) || [];
           
           // 找到目前使用者的索引位置
           const index = usersDB.findIndex(u => u.id === session.id);

           if (index !== -1) {
               // 更新該使用者的資料
               usersDB[index].username = document.getElementById('p-username').value;
               usersDB[index].phone = document.getElementById('p-phone').value;
               usersDB[index].country = document.getElementById('p-country').value;
               usersDB[index].company = document.getElementById('p-company').value;
               usersDB[index].jobTitle = document.getElementById('p-jobtitle').value;
               usersDB[index].industry = document.getElementById('p-industry').value;
               usersDB[index].companyPhone = document.getElementById('p-company-phone').value;
               usersDB[index].address = document.getElementById('p-address').value;

               // 存回 LocalStorage
               localStorage.setItem(USERS_KEY, JSON.stringify(usersDB));

               // 同步更新 Session 裡的 username (這樣右上角頭像才會變)
               session.username = usersDB[index].username;
               localStorage.setItem(SESSION_KEY, JSON.stringify(session));

               // 更新右上角頭像顯示
               checkAuth();

               alert('個人資料已更新成功！');
           }
       }
       // =========================================
//  Auth.js - 模擬身分驗證邏輯 (使用 LocalStorage)
//  ⚠️ 警告：僅供演示，真實專案請勿將密碼存於 LocalStorage
// =========================================

const USERS_KEY = 'app_users_db';      // 存放所有註冊使用者的資料庫 Key
const SESSION_KEY = 'current_user_session'; // 存放目前登入使用者的 Key

// --- 1. 工具函式：顯示錯誤訊息 ---
function showError(message) {
    const errorBox = document.getElementById('error-box');
    if (errorBox) {
        errorBox.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> ${message}`;
        errorBox.style.display = 'flex';
    }
}

// --- 2. 註冊功能 (Register) ---
function handleRegister(event) {
    event.preventDefault(); // 阻止表單預設送出行為

    const usernameInput = document.getElementById('reg-username');
    const emailInput = document.getElementById('reg-email');
    const passwordInput = document.getElementById('reg-password');
    const confirmPasswordInput = document.getElementById('reg-confirm-password');

    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    // 基本驗證
    if (!username || !email || !password) {
        showError('請填寫所有欄位');
        return;
    }

    if (password !== confirmPassword) {
        showError('兩次輸入的密碼不一致');
        return;
    }

    if (password.length < 6) {
        showError('密碼長度至少需要 6 個字元');
        return;
    }

    // 讀取現有使用者資料庫
    let usersDB = JSON.parse(localStorage.getItem(USERS_KEY)) || [];

    // 檢查 Email 是否已被註冊
    const userExists = usersDB.some(user => user.email === email);
    if (userExists) {
        showError('此 Email 已經被註冊過了');
        return;
    }

    // 建立新使用者物件
    const newUser = {
        id: Date.now(), // 用時間戳記當作簡易 ID
        username: username,
        email: email,
        password: password // ⚠️ 危險：明文儲存密碼
    };

    // 存入資料庫
    usersDB.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(usersDB));

    alert('註冊成功！請使用新帳號登入。');
    window.location.href = 'login.html'; // 跳轉到登入頁
}

// --- 3. 登入功能 (Login) ---
function handleLogin(event) {
    event.preventDefault();

    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        showError('請輸入 Email 和密碼');
        return;
    }

    // 讀取使用者資料庫
    const usersDB = JSON.parse(localStorage.getItem(USERS_KEY)) || [];

    // 尋找匹配的使用者
    // ⚠️ 危險：這裡直接比對明文密碼
    const validUser = usersDB.find(user => user.email === email && user.password === password);

    if (validUser) {
        // 登入成功：建立 Session (這裡只存必要資訊，不存密碼)
        const sessionData = {
            id: validUser.id,
            username: validUser.username,
            email: validUser.email,
            loginTime: Date.now()
        };
        localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));

        // 跳轉到首頁
        window.location.href = '../index.html';
    } else {
        showError('登入失敗，Email 或密碼錯誤');
    }
}

// --- 4. 登出功能 (Logout) ---
function handleLogout() {
    if (confirm('確定要登出嗎？')) {
        localStorage.removeItem(SESSION_KEY); // 清除 Session
        window.location.href = 'login.html'; // 回到登入頁
    }
}

// --- 5. 權限檢查與 UI 更新 (Check Auth & Update UI) ---
function checkAuth() {
    const sessionStr = localStorage.getItem(SESSION_KEY);
    
    // 1. 如果沒有 Session 資料，代表沒登入 -> 踢回登入頁
    if (!sessionStr) {
        window.location.href = 'login.html';
        return;
    } 

    // 2. 已登入 -> 更新介面資訊
    const userData = JSON.parse(sessionStr);
    console.log(`歡迎回來，${userData.username}`);

    // --- 【新增】更新右上角頭像 ---
    const avatarEl = document.getElementById('current-user-avatar');
    if (avatarEl) {
        // 抓取使用者名稱的第一個字 (例如 "Kevin" -> "K", "王小明" -> "王")
        const firstChar = userData.username.charAt(0).toUpperCase();
        avatarEl.textContent = firstChar;
        
        // (選用) 滑鼠移上去時顯示完整名字
        avatarEl.title = `目前登入：${userData.username}`;
    }
}