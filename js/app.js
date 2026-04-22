/**
 * 主应用逻辑 v9
 * 倒数第四个版本
 */
let uploadedImages = [];
let backgroundImage = null;
let imageIdCounter = 0;
let defaultBgImage = null;
let watermarkEnabled = false;
let watermarkDataUrl = null;

// 预加载固定底图（桌面底图.jpg，与 index.html 同目录）
(function preloadDefaultBg() {
    const path = '底图.jpg';
    const reader = new FileReader();
    fetch(path).then(r => r.blob()).then(blob => {
        reader.onload = (e) => {
            defaultBgImage = { name: '底图.jpg', dataUrl: e.target.result };
            backgroundImage = defaultBgImage;
        };
        reader.readAsDataURL(blob);
    }).catch(() => {
        const x = new XMLHttpRequest();
        x.open('GET', path, true);
        x.responseType = 'blob';
        x.onload = () => {
            reader.onload = (e) => {
                defaultBgImage = { name: '底图.jpg', dataUrl: e.target.result };
                backgroundImage = defaultBgImage;
            };
            reader.readAsDataURL(x.response);
        };
        x.send();
    });
})();

document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    fileInput.addEventListener('change', (e) => { handleFiles(e.target.files); fileInput.value = ''; });
    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => { dropZone.classList.remove('drag-over'); });
    dropZone.addEventListener('drop', (e) => { e.preventDefault(); dropZone.classList.remove('drag-over'); handleFiles(e.dataTransfer.files); });

    const bgDropZone = document.getElementById('bgDropZone');
    const bgFileInput = document.getElementById('bgFileInput');
    bgFileInput.addEventListener('change', (e) => { handleBgFile(e.target.files[0]); bgFileInput.value = ''; });
    bgDropZone.addEventListener('dragover', (e) => { e.preventDefault(); bgDropZone.classList.add('drag-over'); });
    bgDropZone.addEventListener('dragleave', () => { bgDropZone.classList.remove('drag-over'); });
    bgDropZone.addEventListener('drop', (e) => { e.preventDefault(); bgDropZone.classList.remove('drag-over'); if (e.dataTransfer.files[0]) handleBgFile(e.dataTransfer.files[0]); });

    console.log('🎓 申诉案例海报生成器已就绪');
});

// 预加载水印图
(function preloadWatermark() {
    fetch('水印.png').then(r => r.blob()).then(blob => {
        const reader = new FileReader();
        reader.onload = (e) => { watermarkDataUrl = e.target.result; };
        reader.readAsDataURL(blob);
    }).catch(() => {});
})();

function handleFiles(fileList) {
    Array.from(fileList).forEach(file => {
        if (!file.type.startsWith('image/')) return;
        const reader = new FileReader();
        reader.onload = (e) => { uploadedImages.push({ id: ++imageIdCounter, name: file.name, dataUrl: e.target.result }); renderThumbList(); };
        reader.readAsDataURL(file);
    });
}

function renderThumbList() {
    document.getElementById('screenshotPreviewList').innerHTML = uploadedImages.map(img => `
        <div class="screenshot-thumb">
            <img src="${img.dataUrl}" alt="${img.name}">
            <button class="remove-btn" onclick="removeImage(${img.id})">×</button>
        </div>
    `).join('');
}

function removeImage(id) { uploadedImages = uploadedImages.filter(img => img.id !== id); renderThumbList(); }

function handleBgFile(file) {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => { backgroundImage = { name: file.name, dataUrl: e.target.result }; renderBgPreview(); };
    reader.readAsDataURL(file);
}

function renderBgPreview() {
    const container = document.getElementById('bgPreviewWrap');
    if (!backgroundImage) { 
        container.style.display = 'none';
        container.innerHTML = '';
        return; 
    }
    container.style.display = 'block';
    container.innerHTML = `
        <img id="bgPreviewImg" src="${backgroundImage.dataUrl}" alt="${backgroundImage.name}">
        <button type="button" class="remove-bg-btn" onclick="event.stopPropagation(); removeBgImage()">× 移除背景图</button>
    `;
}

function removeBgImage() { backgroundImage = defaultBgImage; renderBgPreview(); }

function rewriteCrisis() {
    const el = document.getElementById('crisis');
    if (!el.value.trim()) { alert('请先填写危机情况'); return; }
    const r = AIWriter.rewriteCrisis(el.value);
    el.value = r.rewritten;
    if (!AIWriter.checkCompliance(r.rewritten).passed) showComplianceAlert(AIWriter.checkCompliance(r.rewritten).violations);
}

function rewriteSolution() {
    const el = document.getElementById('solution');
    if (!el.value.trim()) { alert('请先填写处理过程'); return; }
    const r = AIWriter.rewriteSolution(el.value);
    el.value = r.rewritten;
    if (!AIWriter.checkCompliance(r.rewritten).passed) showComplianceAlert(AIWriter.checkCompliance(r.rewritten).violations);
}

function showComplianceAlert(violations) {
    document.getElementById('complianceMessage').innerHTML = `<ul style="text-align:left;padding-left:20px;">${violations.map(v => `<li style="margin:6px 0;">${v.message}</li>`).join('')}</ul>`;
    document.getElementById('complianceAlert').style.display = 'block';
    document.getElementById('complianceOverlay').style.display = 'block';
}
function closeComplianceAlert() {
    document.getElementById('complianceAlert').style.display = 'none';
    document.getElementById('complianceOverlay').style.display = 'none';
}

function collectFormData() {
    return {
        school:      document.getElementById('school').value.trim(),
        crisis:      document.getElementById('crisis').value.trim(),
        solution:    document.getElementById('solution').value.trim(),
        result:      document.getElementById('result').value.trim(),
        images:      uploadedImages.map(img => img.dataUrl),
        bgImage:     backgroundImage ? backgroundImage.dataUrl : null,
        watermark:   watermarkEnabled && watermarkDataUrl
    };
}

function generatePreview() {
    const d = collectFormData();
    if (!d.school || !d.crisis || !d.solution || !d.result) { alert('请填写所有必填字段'); return; }
    const comp = AIWriter.checkCompliance(d.crisis + ' ' + d.solution + ' ' + d.result);
    if (!comp.passed) { showComplianceAlert(comp.violations); return; }
    document.getElementById('posterPreview').innerHTML = renderPoster(d);
    if (d.bgImage) adjustBgLayerHeight();
}

function esc(text) { const d = document.createElement('div'); d.textContent = text; return d.innerHTML; }

function adjustBgLayerHeight() {
    requestAnimationFrame(() => {
        const bgLayer = document.querySelector('.poster-bg-layer');
        if (!bgLayer) return;
        const tmp = new Image();
        tmp.onload = () => {
            requestAnimationFrame(() => {
                bgLayer.style.height = tmp.height + 'px';
            });
        };
        tmp.src = backgroundImage.dataUrl;
    });
}

function toggleWatermark() {
    watermarkEnabled = document.getElementById('watermarkEnabled').checked;
}

function renderPoster(d) {
    const bgLayerHtml = d.bgImage ? `<div class="poster-bg-layer" style="background-image: url('${d.bgImage}');"></div>` : '';
    const imgHtml = renderScreenshots(d.images, d.watermark);

    return `
    <div class="poster">
        ${bgLayerHtml}
        <div class="poster-content">
            <div style="text-align:center"><div class="poster-school-box">${esc(d.school)}</div></div>
            <div class="poster-card crisis-card">
                <div class="card-title-white">危机情况</div>
                <div class="card-body-black">${esc(d.crisis)}</div>
            </div>
            <div class="poster-card solution-card">
                <div class="card-title-white">危机处理</div>
                <div class="card-body-black">${esc(d.solution)}</div>
            </div>
            ${imgHtml}
            <div class="poster-footer">
                <p>信赖源于专业·万能班长申诉·毕业护航</p>
            </div>
        </div>
    </div>`;
}

function renderScreenshots(images, watermark) {
    if (!images.length) return '';
    const cols = images.length === 1 ? 'cols-1' : 'cols-2';
    return `<div class="poster-screenshots"><div class="img-grid ${cols}">${images.map(src => `<img src="${src}" alt="证明材料">`).join('')}</div>${watermark ? `<div class="poster-watermark-layer"><img src="${watermark}" alt=""></div>` : ''}</div>`;
}

async function downloadPoster() {
    const poster = document.querySelector('.poster');
    if (!poster) { alert('请先生成海报预览'); return; }
    if (typeof html2canvas === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
        script.onload = () => doDownload(poster);
        script.onerror = () => alert('html2canvas 加载失败');
        document.head.appendChild(script);
    } else { doDownload(poster); }
}

function doDownload(el) {
    html2canvas(el, { scale: 2, useCORS: true, backgroundColor: null }).then(canvas => {
        const link = document.createElement('a');
        link.download = `申诉案例_${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    }).catch(err => { console.error(err); alert('导出失败'); });
}

window.rewriteCrisis = rewriteCrisis;
window.rewriteSolution = rewriteSolution;
window.generatePreview = generatePreview;
window.downloadPoster = downloadPoster;
window.closeComplianceAlert = closeComplianceAlert;
window.removeImage = removeImage;
window.removeBgImage = removeBgImage;
window.adjustBgLayerHeight = adjustBgLayerHeight;
window.toggleWatermark = toggleWatermark;
