/**
 * AI 文案改写引擎
 * 包含：危机情况改写、处理过程改写、结果标签生成、合规过滤
 */

// ========================================
// 1️⃣ 敏感词库 + 替换策略
// ========================================
const sensitiveWords = {
    // ❌ 禁止词汇
    forbidden: [
        '包过', '保过', '100%成功', '百分之百', '一定成功', '必过', '稳过',
        '内部关系', '内部渠道', '内部人员', '搞定内部',
        '保证撤销', '保证通过', '绝对成功', '肯定能过'
    ],
    
    // 🔄 替换词汇
    replacements: {
        '包过': '专业支持',
        '保过': '成功案例',
        '保证通过': '提供专业支持',
        '一定成功': '提升成功概率',
        '必过': '全力协助',
        '稳过': '丰富经验',
        '内部关系': '专业团队',
        '保证撤销': '协助申诉'
    }
};

// ========================================
// 2️⃣ 合规检查函数
// ========================================
function checkCompliance(text) {
    const violations = [];
    
    // 检查禁止词汇
    sensitiveWords.forbidden.forEach(word => {
        if (text.includes(word)) {
            violations.push({
                type: 'forbidden',
                word: word,
                message: `检测到禁止词汇："${word}"，请修改`
            });
        }
    });
    
    return {
        passed: violations.length === 0,
        violations: violations
    };
}

// ========================================
// 3️⃣ 自动替换函数
// ========================================
function autoReplaceSensitive(text) {
    let result = text;
    
    Object.keys(sensitiveWords.replacements).forEach(forbidden => {
        const replacement = sensitiveWords.replacements[forbidden];
        const regex = new RegExp(forbidden, 'g');
        result = result.replace(regex, replacement);
    });
    
    return result;
}

// ========================================
// 4️⃣ 危机情况改写
// ========================================
function rewriteCrisis(originalCrisis) {
    // Prompt 模板逻辑（前端模拟）
    const prompt = `你是留学申诉案例文案专家，请将用户输入的危机情况改写为适合海报展示的专业表达。

要求：
1. 保留关键时间节点
2. 描述客观，不夸张、不情绪化
3. 用词简洁清晰
4. 长度控制在1-2句话
5. 不出现保证性结果（如"必过""稳过"）

输入：
${originalCrisis}

输出格式：直接输出改写后的文本`;

    // 模拟 AI 改写（实际项目中调用 API）
    let rewritten = originalCrisis;
    
    // 自动合规替换
    rewritten = autoReplaceSensitive(rewritten);
    
    // 简单的格式优化
    rewritten = rewritten
        .replace(/\s+/g, ' ')  // 压缩多余空格
        .trim();
    
    // 确保不过长
    if (rewritten.length > 80) {
        rewritten = rewritten.substring(0, 77) + '...';
    }
    
    return {
        original: originalCrisis,
        rewritten: rewritten,
        prompt: prompt
    };
}

// ========================================
// 5️⃣ 处理过程改写
// ========================================
function rewriteSolution(originalSolution) {
    const prompt = `请将以下申诉处理过程改写为专业、可信的海报文案。

要求：
1. 包含"第一时间响应"的表述
2. 体现"分析情况 / 制定方案"的过程
3. 强调"协助准备材料"
4. 结尾可提结果，但不夸张
5. 语气专业、克制
6. 控制在1-2句话

输入：
${originalSolution}

输出：改写后的文本`;

    let rewritten = originalSolution;
    
    // 自动合规替换
    rewritten = autoReplaceSensitive(rewritten);
    
    // 确保包含关键要素（如果没有，补充框架）
    if (!rewritten.includes('第一时间') && !rewritten.includes('及时')) {
        rewritten = '申诉团队第一时间响应，' + rewritten;
    }
    
    if (!rewritten.includes('材料') && !rewritten.includes('方案')) {
        rewritten = rewritten + '，并协助准备完整申诉材料。';
    }
    
    rewritten = rewritten.trim();
    
    return {
        original: originalSolution,
        rewritten: rewritten,
        prompt: prompt
    };
}

// ========================================
// 6️⃣ 结果标签生成
// ========================================
function rewriteResult(originalResult) {
    const prompt = `请将申诉结果改写为简洁有力的展示文案。

要求：
1. 表达结果清晰（如"成功免除迟交处罚"）
2. 不得包含保证性或夸张承诺
3. 控制在10字以内（用于海报标签）

输入：
${originalResult}

输出：标签式短语`;

    let rewritten = originalResult;
    
    // 自动合规替换
    rewritten = autoReplaceSensitive(rewritten);
    
    // 提取核心结果词
    const resultPatterns = [
        '成功免除',
        '申诉成功',
        '申请通过',
        '结果更新',
        '处罚撤销'
    ];
    
    // 如果原始输入过长，提取关键词
    if (rewritten.length > 12) {
        for (let pattern of resultPatterns) {
            if (rewritten.includes(pattern)) {
                rewritten = pattern + '处罚';
                break;
            }
        }
    }
    
    return {
        original: originalResult,
        rewritten: rewritten,
        prompt: prompt
    };
}

// ========================================
// 7️⃣ 学校信息标准化
// ========================================
function formatSchoolInfo(country, school) {
    return `${country}｜${school}`;
}

// ========================================
// 8️⃣ 导出模块
// ========================================
window.AIWriter = {
    checkCompliance,
    autoReplaceSensitive,
    rewriteCrisis,
    rewriteSolution,
    rewriteResult,
    formatSchoolInfo
};
