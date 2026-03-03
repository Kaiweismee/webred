// 定義變數
let influencersData = [];
let currentCategory = 'all';

// DOM 元素
const container = document.getElementById('influencer-container');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const categoryBtn = document.getElementById('categoryBtn');
const categoryDropdown = document.getElementById('categoryDropdown');
const resultCountSpan = document.querySelector('.result-count');

// 1. 初始化：讀取 JSON
async function init() {
    try {
        // ★ 請確認你的 json 檔案名稱是否正確，且與 index.html 同層
        const response = await fetch('../member.json');
        if (!response.ok) throw new Error("讀取失敗");
        
        influencersData = await response.json();
        
        // 資料讀取後，渲染畫面與選單
        renderInfluencers(influencersData);
        generateCategoryOptions();
    } catch (error) {
        console.error(error);
        container.innerHTML = '<p style="text-align:center; padding:20px;">資料載入失敗，請確認已使用 Live Server 開啟。</p>';
    }
}

// 2. ★關鍵★ 生成與原本排版一模一樣的 HTML
function generateCardHTML(item) {
    return `
    <div class="influencer-card">
        <div class="card-left">
            <div class="avatar-box">
                <img src="${item.avatar}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/80'">
            </div>
            <div class="info-content">
                <h3>${item.name}</h3>
                <div class="info-row">網紅類型：${item.category}</div>
                <div class="info-row">總追蹤數：${item.totalFans}</div>
                
                <div class="platform-badge">
                    <i class="fa-brands fa-youtube" style="color:red;"></i> 
                    ${item.platforms[0].count}
                </div>

                <a href="${item.link}" target="_blank" class="search-similar">
                    <i class="fa-solid fa-magnifying-glass"></i> 找相似
                </a>
            </div>
            <button class="fav-btn"><i class="fa-regular fa-bookmark"></i></button>
        </div>

        <div class="card-right">
            <div class="stat-row">
                <span>互動率 <i class="fa-regular fa-circle-question"></i></span>
                <span class="stat-val">${item.metrics.engagement}</span>
            </div>
            <div class="stat-row">
                <span>觀看率 <i class="fa-regular fa-circle-question"></i></span>
                <span class="stat-val">${item.metrics.viewRate}</span>
            </div>
            <div class="stat-row">
                <span>漲粉率 <i class="fa-regular fa-circle-question"></i></span>
                <span class="stat-val">${item.metrics.growth}</span>
            </div>
            
            <div class="placeholder-boxes">
                <span></span><span></span><span></span>
            </div>
        </div>
    </div>
    `;
}

// 3. 渲染畫面
function renderInfluencers(data) {
    container.innerHTML = '';
    // 更新筆數
    if (resultCountSpan) resultCountSpan.textContent = `共 ${data.length} 筆`;

    if (data.length === 0) {
        container.innerHTML = '<div style="text-align:center; padding:40px; width:100%;">查無符合資料</div>';
        return;
    }
    container.innerHTML = data.map(item => generateCardHTML(item)).join('');
}

// 4. 搜尋與篩選邏輯
function performSearch() {
    const query = searchInput.value.trim().toLowerCase();
    
    const filtered = influencersData.filter(item => {
        const matchText = item.name.toLowerCase().includes(query) || 
                          item.keywords.some(k => k.toLowerCase().includes(query));
        const matchCat = currentCategory === 'all' || item.category === currentCategory;
        return matchText && matchCat;
    });
    
    renderInfluencers(filtered);
}

// 5. 產生下拉選單
function generateCategoryOptions() {
    const categories = [...new Set(influencersData.map(item => item.category))];
    categories.forEach(cat => {
        const div = document.createElement('div');
        div.className = 'dropdown-item';
        div.textContent = cat;
        div.onclick = () => {
            currentCategory = cat;
            document.getElementById('categoryBtnText').textContent = cat;
            categoryDropdown.style.display = 'none';
            performSearch();
        };
        categoryDropdown.appendChild(div);
    });
}

// 事件監聽
searchBtn.addEventListener('click', performSearch);
searchInput.addEventListener('keyup', (e) => { if(e.key === 'Enter') performSearch(); });
categoryBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isVisible = categoryDropdown.style.display === 'block';
    categoryDropdown.style.display = isVisible ? 'none' : 'block';
});
document.addEventListener('click', () => categoryDropdown.style.display = 'none');

// 啟動
init();