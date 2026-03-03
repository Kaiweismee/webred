// =========================================
//  AI 智能媒合邏輯 (修正版 - 完整資料同步)
// =========================================

let styleTags = [];
let currentSearchId = null; 

document.addEventListener('DOMContentLoaded', () => {
    // 綁定輸入框
    const styleInput = document.getElementById('ai-style-input');
    if (styleInput) {
        styleInput.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault(); 
                const val = this.value.trim();
                if (val && !styleTags.includes(val)) addTag(val);
                this.value = ''; 
            }
        });
    }
});

function addTag(text) { styleTags.push(text); renderTags(); }
function removeTag(index) { styleTags.splice(index, 1); renderTags(); }

function renderTags() {
    const container = document.getElementById('style-tag-container');
    const input = document.getElementById('ai-style-input');
    if(!container) return;
    Array.from(container.children).forEach(child => { if (child.id !== 'ai-style-input') child.remove(); });
    styleTags.forEach((tag, index) => {
        const tagEl = document.createElement('div');
        tagEl.className = 'tag-pill';
        tagEl.innerHTML = `${tag} <span class="tag-remove" onclick="removeTag(${index})"><i class="fa-solid fa-xmark"></i></span>`;
        container.insertBefore(tagEl, input);
    });
}

// =========================================
//  核心功能：處理 AI 表單送出
// =========================================
function handleAISubmit(event) {
    event.preventDefault(); 

    const productName = document.getElementById('ai-product-name').value.trim();
    const productDesc = document.getElementById('ai-product-desc').value.trim();
    
    if (!productName || !productDesc) { alert("請填寫產品名稱與介紹！"); return; }

    const btn = document.getElementById('btn-start-ai');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> AI 深度運算中...';
    btn.disabled = true;

    const resultWrapper = document.getElementById('ai-results-wrapper');
    if(resultWrapper) resultWrapper.style.display = 'none';

    const tagsString = styleTags.join(' ');
    const analysisText = `${productName} ${tagsString} ${productDesc}`.toLowerCase();

    // 產生本次搜尋 ID
    currentSearchId = Date.now();

    fetch('../member.json')
        .then(res => res.json())
        .then(data => {
            let scoredData = data.map(influencer => {
                // 1. 先計算原始分數 (Raw Score)
                let rawScore = 0;
                
                // 關鍵字命中 (+5)
                if (influencer.keywords) {
                    influencer.keywords.forEach(kw => { 
                        if (analysisText.includes(kw.toLowerCase())) rawScore += 5; 
                    });
                }
                
                // 風格標籤命中 (+10)
                styleTags.forEach(tag => { 
                    if (influencer.keywords && influencer.keywords.join(',').includes(tag)) rawScore += 10; 
                });
                
                // 類別命中 (+8)
                if (analysisText.includes(influencer.category)) rawScore += 8;
                
                // 隨機波動 (+1~3)
                rawScore += Math.floor(Math.random() * 3) + 1;

                // 2. ★ 轉換為 1~10 分制 ★
                // 說明：這裡除以 6，代表原始分數要累積到 60 分才會變成 10 分
                let finalScore = Math.ceil(rawScore / 6);

                // 3. ★ 限制範圍 (Clamp) ★
                if (finalScore > 10) finalScore = 10; // 超過 10 算 10 分
                if (finalScore < 1) finalScore = 1;   // 最低 1 分
                
                return { ...influencer, matchScore: finalScore };
            });

            scoredData.sort((a, b) => b.matchScore - a.matchScore);
            const finalResults = scoredData.slice(0, 15);

            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.disabled = false;

                // 1. 渲染畫面
                renderAIResults(finalResults, currentSearchId);
                
                // ★ 更新暫存，修復解鎖 BUG
                localStorage.setItem('current_ai_results', JSON.stringify(finalResults));
                localStorage.setItem('current_search_id', currentSearchId);

                // 2. 儲存到歷史紀錄
                saveToHistory(currentSearchId, productName, productDesc, styleTags, finalResults);
            }, 1000);
        })
        .catch(err => {
            console.error(err);
            btn.innerHTML = originalText;
            btn.disabled = false;
        });
}

// =========================================
//  單次付費解鎖 (無刷新版)
// =========================================
function handleSingleUnlock() {
    const searchId = currentSearchId || localStorage.getItem('current_search_id');

    if (confirm('確定要支付 $99 解鎖「這一次」的分析報告嗎？')) {
        let unlockedList = JSON.parse(localStorage.getItem('unlocked_search_ids')) || [];
        
        if (!unlockedList.includes(Number(searchId))) {
            unlockedList.push(Number(searchId));
            localStorage.setItem('unlocked_search_ids', JSON.stringify(unlockedList));
        }
        
        const cachedResults = JSON.parse(localStorage.getItem('current_ai_results'));

        if (cachedResults) {
            renderAIResults(cachedResults, searchId);
            alert('解鎖成功！內容已展開。');
        } else {
            location.reload();
        }
    }
}

function calculatePotentialLevel(metrics) {
    const engagement = parseFloat(metrics?.engagement) || 0;
    const growth = parseFloat(metrics?.growth) || 0;
    const score = (engagement * 0.7) + (growth * 0.3);
    if (score >= 4.0) return 'A'; 
    if (score >= 2.5) return 'B'; 
    if (score >= 1.0) return 'C'; 
    return 'D';                   
}

function renderAIResults(data, searchId) {
    const container = document.getElementById('influencer-container'); 
    const wrapper = document.getElementById('ai-results-wrapper');
    const countLabel = document.getElementById('ai-result-count');

    if (!container || !wrapper) return;

    container.innerHTML = ''; 
    if(countLabel) countLabel.textContent = `AI 推薦結果：共 ${data.length} 筆`;

    const unlockedList = JSON.parse(localStorage.getItem('unlocked_search_ids')) || [];
    const isUnlocked = unlockedList.includes(Number(searchId));

    data.forEach((item, index) => {
        const isLocked = !isUnlocked && index >= 3;
        const showOverlay = !isUnlocked && index === 3;

        let avatarSrc = item.avatar || 'https://placehold.co/100';
        if (!avatarSrc.startsWith('http') && !avatarSrc.startsWith('../')) {
            avatarSrc = '../' + avatarSrc;
        }

        const level = item.level || calculatePotentialLevel(item.metrics);
        let finalLevel = level;
        // 注意：這裡還是保留了 S 級的判斷，如果您也不想要 S 級，可以把下面這行刪掉
        if (parseFloat(item.metrics?.engagement) > 5.0) finalLevel = 'S'; 

        const fansCount = item.totalFans || item.fans || '暫無資料';
        const typeName = item.category || '綜合';
        const lockClass = isLocked ? 'locked' : '';

        const overlayHtml = showOverlay ? `
            <div class="lock-overlay">
                <div class="lock-content">
                    <div class="lock-icon-circle"><i class="fa-solid fa-lock"></i></div>
                    <div class="lock-title">單次付費解鎖</div>
                    <p class="lock-desc">支付 $99 解鎖此份報告剩餘 ${data.length - 3} 筆資料</p>
                    <button class="btn-unlock" onclick="handleSingleUnlock()">立即解鎖</button>
                </div>
            </div>
        ` : '';

        const card = `
        <article class="influencer-card ${lockClass}">
            ${overlayHtml}
            <div class="card-main-info">
                <div class="avatar-wrapper">
                    <img src="${avatarSrc}" alt="${item.name}">
                </div>
                <div class="info-content">
                    <h3 class="influencer-name">${item.name}</h3>
                    <div class="influencer-meta">
                        <span class="category">類型：${typeName}</span>
                        <span class="total-fans">追蹤：${fansCount}</span>
                    </div>
                    <div class="ai-score-row">
                        <span class="score-item ai-score"><i class="fa-solid fa-fire"></i> AI 契合度：${item.matchScore}分</span>
                        <span class="divider">|</span>
                        <span class="score-item potential-level"><i class="fa-solid fa-chart-line"></i> 網紅潛力等級：<span class="level-text level-${finalLevel}">${finalLevel}</span></span>
                    </div>
                </div>
            </div>
            <div class="card-metrics-panel">
                <div class="metric-row"><span>互動率</span> <span class="m-value">${item.metrics?.engagement || '-'}</span></div>
                <div class="metric-row"><span>觀看率</span> <span class="m-value">${item.metrics?.viewRate || '-'}</span></div>
            </div>
        </article>
        `;
        container.innerHTML += card;
    });

    wrapper.style.display = 'block';
    if (!isUnlocked) wrapper.scrollIntoView({ behavior: 'smooth' });
}

// =========================================
//  ★ 關鍵修正：存完整的資料物件
// =========================================
function saveToHistory(id, productName, productDesc, tags, results) {
    let history = JSON.parse(localStorage.getItem('ai_search_history')) || [];
    
    const newRecord = {
        id: id,
        date: new Date().toLocaleString(), 
        productName: productName,
        desc: productDesc,
        tags: tags, 
        count: results.length, 
        results: results 
    };

    history.unshift(newRecord);
    if (history.length > 20) history = history.slice(0, 20);
    localStorage.setItem('ai_search_history', JSON.stringify(history));
}