if (typeof checkAuth === 'function') checkAuth();

    function toggleDetail(id) {
        const wrapper = document.getElementById(`wrapper-${id}`);
        if (wrapper) wrapper.classList.toggle('active');
    }

    // 單筆解鎖
    function unlockHistoryItem(id, event) {
        event.stopPropagation(); 
        if (confirm('確定要支付 $99 解鎖此筆歷史紀錄嗎？')) {
            let unlockedList = JSON.parse(localStorage.getItem('unlocked_search_ids')) || [];
            if (!unlockedList.includes(id)) {
                unlockedList.push(id);
                localStorage.setItem('unlocked_search_ids', JSON.stringify(unlockedList));
            }
            renderHistory();
            setTimeout(() => {
                const wrapper = document.getElementById(`wrapper-${id}`);
                if (wrapper && !wrapper.classList.contains('active')) wrapper.classList.add('active');
            }, 100);
            alert('解鎖成功！');
        }
    }

    function calculateLevel(metrics) {
        const eng = parseFloat(metrics?.engagement) || 0;
        const grow = parseFloat(metrics?.growth) || 0;
        const score = (eng * 0.7) + (grow * 0.3);
        if (score >= 4.0) return 'A';
        if (score >= 2.5) return 'B';
        if (score >= 1.0) return 'C';
        return 'D';
    }

    document.addEventListener('DOMContentLoaded', () => {
        renderHistory();
    });

    function renderHistory() {
        const container = document.getElementById('history-list-container');
        const history = JSON.parse(localStorage.getItem('ai_search_history')) || [];
        const unlockedList = JSON.parse(localStorage.getItem('unlocked_search_ids')) || [];

        if (history.length === 0) {
            container.innerHTML = `<div class="empty-msg"><i class="fa-regular fa-folder-open" style="font-size: 48px; margin-bottom: 15px;"></i><p>目前還沒有搜尋紀錄</p></div>`;
            return;
        }

        container.innerHTML = '';

        history.forEach((record, idx) => {
            const tagsHtml = record.tags && record.tags.length > 0
                ? record.tags.map(t => `<span class="h-tag">#${t}</span>`).join('')
                : '';

            const isUnlocked = unlockedList.includes(record.id);

            // ★ 修改點：改成 history-list-view (直式排列)
            let detailHtml = '<div class="history-list-view">';
            const results = record.results || [];
            
            results.forEach((item, index) => {
                // 鎖定判斷：沒解鎖 且 第4筆以後
                const isLocked = !isUnlocked && index >= 3;
                const showOverlay = !isUnlocked && index === 3; 
                
                let avatarSrc = item.avatar || 'https://placehold.co/100';
                if (!avatarSrc.startsWith('http') && !avatarSrc.startsWith('../')) avatarSrc = '../' + avatarSrc;

                const level = item.level || (item.metrics ? calculateLevel(item.metrics) : 'B');
                let finalLevel = level;
                if (item.metrics && parseFloat(item.metrics.engagement) > 5.0) finalLevel = 'S';

                const lockClass = isLocked ? 'locked' : '';
                
                const overlayHtml = showOverlay ? `
                    <div class="lock-overlay">
                        <div class="lock-content">
                            <div class="lock-icon-circle"><i class="fa-solid fa-lock"></i></div>
                            <div class="lock-title">單次付費解鎖</div>
                            <p class="lock-desc">支付 $99 查看剩餘 ${results.length - 3} 筆</p>
                            <button class="btn-unlock" onclick="unlockHistoryItem(${record.id}, event)">立即解鎖</button>
                        </div>
                    </div>
                ` : '';

                // ★ 使用與搜尋頁完全一致的卡片結構 (長條形)
                detailHtml += `
                <article class="influencer-card ${lockClass}">
                    ${overlayHtml}
                    <div class="card-main-info">
                        <div class="avatar-wrapper">
                            <img src="${avatarSrc}" alt="${item.name}">
                        </div>
                        <div class="info-content">
                            <h3 class="influencer-name">${item.name}</h3>
                            <div class="influencer-meta">
                                <span class="category">類型：${item.category || '綜合'}</span>
                                <span class="total-fans">追蹤：${item.totalFans || 'N/A'}</span>
                            </div>
                            <div class="ai-score-row">
                                <span class="score-item ai-score"><i class="fa-solid fa-fire"></i> AI 契合度：${item.matchScore || 0}分</span>
                                <span class="divider">|</span>
                                <span class="score-item potential-level">網紅潛力等級：<span class="level-text level-${finalLevel}">${finalLevel}</span></span>
                            </div>
                        </div>
                    </div>
                    <div class="card-metrics-panel">
                        <div class="metric-row"><span>互動率</span> <span class="m-value">${item.metrics?.engagement || '-'}</span></div>
                        <div class="metric-row"><span>觀看率</span> <span class="m-value">${item.metrics?.viewRate || '-'}</span></div>
                    </div>
                </article>
                `;
            });
            detailHtml += '</div>';

            const itemHtml = `
            <div class="history-item-wrapper" id="wrapper-${record.id}">
                <div class="h-summary" onclick="toggleDetail(${record.id})">
                    <div class="h-main">
                        <div class="h-title">${record.productName}</div>
                        <div class="h-tags">${tagsHtml}</div>
                        <div class="h-meta">
                            <span><i class="fa-regular fa-calendar"></i> ${record.date}</span>
                            <span><i class="fa-solid fa-user-group"></i> 找到 ${record.count} 位人選</span>
                            ${isUnlocked ? '<span style="color:#10b981; font-weight:bold;"><i class="fa-solid fa-check"></i> 已解鎖</span>' : '<span style="color:#f59e0b;"><i class="fa-solid fa-lock"></i> 未解鎖</span>'}
                        </div>
                    </div>
                    <div style="display:flex; align-items:center;">
                         <div class="h-arrow"><i class="fa-solid fa-chevron-down"></i></div>
                         <div class="btn-delete-wrap">
                             <button class="btn-delete" onclick="deleteHistory(${idx}, event)"><i class="fa-solid fa-xmark"></i></button>
                         </div>
                    </div>
                </div>
                <div class="h-expansion">
                    ${detailHtml}
                </div>
            </div>
            `;
            container.innerHTML += itemHtml;
        });
    }

    function deleteHistory(index, event) {
        event.stopPropagation();
        if(confirm('確定要刪除這筆紀錄嗎？')) {
            let history = JSON.parse(localStorage.getItem('ai_search_history')) || [];
            history.splice(index, 1);
            localStorage.setItem('ai_search_history', JSON.stringify(history));
            renderHistory();
        }
    }

    function clearAllHistory() {
        if(confirm('確定要清空所有搜尋紀錄嗎？')) {
            localStorage.removeItem('ai_search_history');
            renderHistory();
        }
    }