document.addEventListener('DOMContentLoaded', function() {
    // 获取所有侧边栏项目
    const sidebarItems = document.querySelectorAll('.cursor-pointer');
    
    // 为每个项目添加点击事件
    sidebarItems.forEach(item => {
        item.addEventListener('click', function() {
            // 获取项目文本
            const itemText = this.textContent.trim();
            
            // 移除Q:前缀（如果有）
            const question = itemText.replace(/^Q:/, '').trim();
            
            // 将项目文本作为问题发送到AI
            sendToAI(question);
            
            // 高亮选中的项目
            sidebarItems.forEach(i => i.classList.remove('bg-light-blue/30'));
            this.classList.add('bg-light-blue/30');
        });
    });
    
    // 处理表单提交
    const chatForm = document.getElementById('chat-form');
    if (chatForm) {
        chatForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const userInput = document.getElementById('user-input');
            const question = userInput.value.trim();
            
            if (question) {
                sendToAI(question);
                userInput.value = '';
            }
        });
    }
    
    // 发送问题到AI的函数
    async function sendToAI(question) {
        // 创建用户消息气泡
        const chatContainer = document.getElementById('chat-container');
        const userMessage = document.createElement('div');
        userMessage.className = 'flex items-start justify-end mb-6 message-appear';
        userMessage.innerHTML = `
            <div class="bg-gradient-to-r from-primary to-secondary text-white p-4 rounded-2xl rounded-tr-none shadow-md max-w-[85%] bubble user-bubble young-border scale-hover">
                <p class="text-sm">${question}</p>
                <div class="mt-2 text-xs text-white/70">刚刚</div>
            </div>
            <img src="https://picsum.photos/seed/user-tea/50/50" alt="用户头像" class="h-10 w-10 rounded-full object-cover young-border">
        `;
        chatContainer.appendChild(userMessage);
        
        // 创建AI正在思考的消息
        const aiMessage = document.createElement('div');
        aiMessage.className = 'flex items-start mb-6 message-appear';
        aiMessage.innerHTML = `
            <img src="https://picsum.photos/seed/ai-tea/50/50" alt="AI助手头像" class="h-10 w-10 rounded-full object-cover young-border">
            <div class="bg-white p-4 rounded-2xl rounded-tl-none shadow-md max-w-[85%] bubble ai-bubble young-border scale-hover">
                <div class="flex items-center mb-2">
                    <span class="inline-block h-2 w-2 rounded-full bg-young-green mr-2"></span>
                    <span class="text-xs text-gray-500">茶小韵</span>
                </div>
                <p class="text-sm typing-animation">思考中...</p>
            </div>
        `;
        chatContainer.appendChild(aiMessage);
        
        // 滚动到底部
        chatContainer.scrollTop = chatContainer.scrollHeight;
        
        // 调用DeepSeek API
        const answer = await callDeepSeekAPI(question);
        
        // 更新消息内容
        const pElement = aiMessage.querySelector('p');
        pElement.textContent = answer;
        pElement.classList.remove('typing-animation');
        
        // 滚动到底部
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }
    
    // 调用DeepSeek API
    async function callDeepSeekAPI(question) {
        try {
            const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer sk-70bb5ce7333341fe9b16903d3dc25141' // 替换为您的API密钥
                },
                body: JSON.stringify({
                    model: 'deepseek-chat',
                    messages: [
                        {
                            role: 'system',
                            content: '你是乌东村茶文化专家，提供关于乌东村茶文化的专业、简洁的回答，不要使用情景剧形式。回答应包含以下方面：1. 基本信息 2. 历史渊源 3. 文化特色 4. 相关习俗 5. 推荐体验。保持回答客观、专业，避免虚构情景。'
                        },
                        {
                            role: 'user',
                            content: question
                        }
                    ],
                    temperature: 0.7,
                    max_tokens: 1000
                })
            });
            
            if (!response.ok) {
                throw new Error('API请求失败');
            }
            
            const data = await response.json();
            return data.choices[0].message.content;
        } catch (error) {
            console.error('调用DeepSeek API时出错:', error);
            return '抱歉，我现在无法回答您的问题。请稍后再试。';
        }
    }
});
