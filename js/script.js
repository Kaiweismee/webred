// =========================================
//  1. 全域設定與變數
// =========================================
const FAV_KEY = 'my_influencer_favorites'; 
let allInfluencersData = []; 
let currentCategory = 'all'; 
let currentSort = 'default'; // ★ 新增：目前的排序狀態

// =========================================
//  ★ 新增工具：數值轉換函式 (讓電腦看得懂 "4.84萬" 和 "3.2%")
// =========================================
function parseFansCount(val) {
    if (!val) return 0;
    let str = val.toString().trim();
    if (str.includes('萬')) {
        return parseFloat(str.replace('萬', '')) * 10000;
    }
    return parseFloat(str.replace(/,/g, '')) || 0;
}

function parseRate(val) {
    if (!val) return 0;
    return parseFloat(val.toString().replace('%', '')) || 0;
}

// =========================================
//  2. 核心功能：收藏 / 取消收藏 (完全不動)
// =========================================
function toggleFavorite(btn, influencerData) {
    let favorites = JSON.parse(localStorage.getItem(FAV_KEY)) || [];
    const index = favorites.findIndex(item => item.name === influencerData.name);

    if (index === -1) {
        favorites.push(influencerData);
        btn.classList.add('active'); 
        const icon = btn.querySelector('i');
        if(icon) {
            icon.classList.remove('fa-regular');
            icon.classList.add('fa-solid');
        }
    } else {
        favorites.splice(index, 1);
        btn.classList.remove('active');
        const icon = btn.querySelector('i');
        if(icon) {
            icon.classList.remove('fa-solid');
            icon.classList.add('fa-regular');
        }
    }
    localStorage.setItem(FAV_KEY, JSON.stringify(favorites));

    if (document.getElementById('favorites-container')) {
        renderFavorites();
    }
}

// =========================================
//  3. 功能 A：搜尋結果頁渲染 (完全不動排版，只加入照片邏輯)
// =========================================
function renderInfluencers(data) {
    const container = document.getElementById('influencer-container');
    if (!container) return; 

    const countSpan = document.querySelector('.result-count');
    if (countSpan) countSpan.textContent = `共 ${data.length} 筆`;

    container.innerHTML = '';
    
    if (data.length === 0) {
        container.innerHTML = '<div style="width:100%; text-align:center; padding:40px; color:#666;">找不到符合條件的網紅</div>';
        return;
    }

    const favorites = JSON.parse(localStorage.getItem(FAV_KEY)) || [];

    data.forEach(item => {
        const isFavorited = favorites.some(fav => fav.name === item.name);
        const activeClass = isFavorited ? 'active' : '';
        const iconClass = isFavorited ? 'fa-solid' : 'fa-regular';

        const fansCount = item.totalFans || item.fans || item.followers || '暫無資料';
        const typeName = item.category || item.type || '綜合';
        const avatarSrc = item.avatar || 'https://placehold.co/100';
        const itemString = JSON.stringify(item).replace(/"/g, '&quot;');

        // ★★★ 新增邏輯：處理 3 張縮圖 (posts) ★★★
        let postHtml = '';
        const posts = item.posts || []; // 從資料中讀取 posts 陣列，沒有就給空陣列
        
        // 固定跑 3 次迴圈，確保一定有三個格子
        for (let i = 0; i < 3; i++) {
            if (posts[i]) {
                // 情境 A：有照片 -> 將照片設為背景，並加上 cover 屬性確保填滿
                postHtml += `<div class="post-thumb" style="background-image: url('${posts[i]}'); background-size: cover; background-position: center;"></div>`;
            } else {
                // 情境 B：沒照片 -> 顯示原本的灰色空框
                postHtml += `<div class="post-thumb"></div>`;
            }
        }
        // ★★★ 處理結束 ★★★

        const card = `
        <div class="influencer-card">
            <div class="card-main-info">
                <div class="avatar-wrapper">
                    <img src="${avatarSrc}" alt="${item.name}">
                </div>
                <div class="info-content">
                    <h3 class="influencer-name">${item.name}</h3>
                    <div class="influencer-meta">
                        <span>網紅類型：${typeName}</span>
                        <span>總追蹤數：${fansCount}</span>
                    </div>
                    <div class="platform-stats">
                        <span class="p-badge yt"><i class="fa-brands fa-youtube"></i> ${fansCount}</span>
                    </div>
                    <a href="#" class="btn-find-similar"><i class="fa-solid fa-magnifying-glass"></i> 找相似</a>
                </div>
            </div>

            <div class="card-metrics-panel">
                 <div class="metric-row"><span>互動率 <i class="fa-regular fa-circle-question"></i></span> <span class="m-value">${item.metrics?.engagement || '3.2%'}</span></div>
                 <div class="metric-row"><span>觀看率 <i class="fa-regular fa-circle-question"></i></span> <span class="m-value">${item.metrics?.viewRate || '15.4%'}</span></div>
                 <div class="metric-row"><span>漲粉率 <i class="fa-regular fa-circle-question"></i></span> <span class="m-value">${item.metrics?.growth || '1.2%'}</span></div>
                 
                 <div class="recent-posts">
                     ${postHtml}
                 </div>
            </div>

            <button class="btn-bookmark ${activeClass}" onclick="toggleFavorite(this, ${itemString})">
                <i class="${iconClass} fa-bookmark"></i>
            </button>
        </div>
        `;
        container.innerHTML += card;
    });
}

// =========================================
//  4. 功能 B：我的最愛頁渲染 (完全不動)
// =========================================
function renderFavorites() {
    const container = document.getElementById('favorites-container');
    if (!container) return;

    const isInSubfolder = window.location.pathname.includes('/html/');
    const pathPrefix = isInSubfolder ? '../' : '';
    const favorites = JSON.parse(localStorage.getItem(FAV_KEY)) || [];

    if (favorites.length === 0) {
        container.innerHTML = `
            <div style="text-align:center; padding:60px; color:#94a3b8; width:100%;">
                <i class="fa-regular fa-folder-open" style="font-size: 40px; margin-bottom: 15px; display:block;"></i>
                目前沒有收藏任何網紅，快去搜尋頁逛逛吧！
            </div>`;
        return;
    }

    container.innerHTML = '';
    
    favorites.forEach(item => {
        const fansCount = item.totalFans || item.fans || item.followers || '暫無資料';
        const typeName = item.category || item.type || '綜合';
        let avatarSrc = item.avatar || 'https://placehold.co/100';
        
        if (!avatarSrc.startsWith('http')) {
            avatarSrc = pathPrefix + avatarSrc;
        }

        const itemString = JSON.stringify(item).replace(/"/g, '&quot;');
        
        const card = `
        <div class="influencer-card">
            <div class="card-main-info">
                <div class="avatar-wrapper">
                    <img src="${avatarSrc}" alt="${item.name}">
                </div>
                <div class="info-content">
                    <h3 class="influencer-name">${item.name}</h3>
                    <div class="influencer-meta">
                        <span>網紅類型：${typeName}</span>
                        <span>總追蹤數：${fansCount}</span>
                    </div>
                </div>
            </div>
            
            <button class="btn-bookmark active" onclick="toggleFavorite(this, ${itemString})">
                <i class="fa-solid fa-bookmark"></i>
            </button>
        </div>
        `;
        container.innerHTML += card;
    });
}

// =========================================
//  5. ★ 修改：搜尋與篩選邏輯 (加入排序功能)
// =========================================
function performSearch() {
    const input = document.getElementById('searchInput');
    if (!input) return;

    const query = input.value.trim().toLowerCase();

    // 1. 先篩選 (關鍵字、類型、名稱)
    let filteredData = allInfluencersData.filter(item => {
        const matchName = item.name.toLowerCase().includes(query);
        const matchKeyword = item.keywords ? item.keywords.some(k => k.toLowerCase().includes(query)) : false;
        
        const isTextMatch = query === '' || matchName || matchKeyword;
        const isCategoryMatch = currentCategory === 'all' || item.category === currentCategory;

        return isTextMatch && isCategoryMatch;
    });

    // 2. ★ 再排序 (根據 currentSort)
    if (currentSort !== 'default') {
        filteredData.sort((a, b) => {
            // 解析追蹤數
            const fansA = parseFansCount(a.totalFans);
            const fansB = parseFansCount(b.totalFans);
            
            // 解析互動率 (安全讀取 metrics)
            const engageA = parseRate(a.metrics?.engagement);
            const engageB = parseRate(b.metrics?.engagement);

            switch (currentSort) {
                case 'fans-desc': return fansB - fansA; // 追蹤數高到低
                case 'fans-asc':  return fansA - fansB; // 追蹤數低到高
                case 'engage-desc': return engageB - engageA; // 互動率高到低
                case 'engage-asc':  return engageA - engageB; // 互動率低到高
                default: return 0;
            }
        });
    }

    renderInfluencers(filteredData);
}

// 產生類型選單
function generateCategoryOptions() {
    const dropdown = document.getElementById('categoryDropdown');
    const btnText = document.getElementById('categoryBtnText');
    if (!dropdown) return;
    const categories = ['all', ...new Set(allInfluencersData.map(item => item.category))];
    dropdown.innerHTML = '';
    categories.forEach(cat => {
        const div = document.createElement('div');
        div.className = 'dropdown-item';
        div.textContent = cat === 'all' ? '全部類型' : cat;
        div.addEventListener('click', () => {
            currentCategory = cat;
            if (btnText) btnText.textContent = cat === 'all' ? '類型' : cat;
            dropdown.style.display = 'none';
            performSearch();
        });
        dropdown.appendChild(div);
    });
}

// =========================================
//  6. 初始化 (整合事件)
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    
    // --- 搜尋結果頁邏輯 ---
    if (document.getElementById('influencer-container')) {
        const searchBtn = document.getElementById('searchBtn');
        const searchInput = document.getElementById('searchInput');
        
        // 綁定搜尋按鈕
        if(searchBtn) searchBtn.addEventListener('click', performSearch);
        if(searchInput) searchInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') performSearch();
        });
        
        // ★ 下拉選單開關控制 (類型、追蹤數、互動率)
        const setupDropdownToggle = (btnId, dropdownId) => {
            const btn = document.getElementById(btnId);
            const dropdown = document.getElementById(dropdownId);
            if(btn && dropdown) {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    // 關閉其他選單
                    document.querySelectorAll('.dropdown-menu').forEach(d => {
                        if(d !== dropdown) d.style.display = 'none';
                    });
                    dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
                });
            }
        };

        setupDropdownToggle('categoryBtn', 'categoryDropdown');
        setupDropdownToggle('fansBtn', 'fansDropdown'); // 追蹤數選單
        setupDropdownToggle('engageBtn', 'engageDropdown'); // 互動率選單

        // 點擊空白處關閉選單
        document.addEventListener('click', () => {
            document.querySelectorAll('.dropdown-menu').forEach(d => {
                d.style.display = 'none';
            });
        });

        // ★ 綁定排序選項點擊事件
        const bindSortEvent = (dropdownId, btnTextId, label) => {
            document.querySelectorAll(`#${dropdownId} .dropdown-item`).forEach(item => {
                item.addEventListener('click', () => {
                    const sortType = item.dataset.sort;
                    currentSort = sortType;
                    
                    // 更新按鈕文字
                    const btnText = document.getElementById(btnTextId);
                    if(btnText) {
                        if (sortType.includes('desc')) btnText.textContent = `${label} (高→低)`;
                        else if (sortType.includes('asc')) btnText.textContent = `${label} (低→高)`;
                        else btnText.textContent = label;
                    }
                    
                    // 關閉選單並執行搜尋
                    document.getElementById(dropdownId).style.display = 'none';
                    performSearch();
                });
            });
        };

        bindSortEvent('fansDropdown', 'fansBtnText', '追蹤數');
        bindSortEvent('engageDropdown', 'engageBtnText', '互動率');

        // 讀取資料
        fetch('member.json') 
            .then(res => res.json())
            .then(data => {
                allInfluencersData = data; 
                renderInfluencers(data);   
                generateCategoryOptions(); 
            })
            .catch(err => console.error('讀取 member.json 失敗:', err));
    }

    // --- 我的最愛頁邏輯 ---
    if (document.getElementById('favorites-container')) {
        renderFavorites();
    }
});