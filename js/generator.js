// ===== GENERATOR.JS (POKROČILÉ ROZVRŽENÍ SYMBOLŮ V2) ===== //

const SYMBOL_LAYOUTS = {
    '7': [
        { x: 20, y: 18 }, { x: 20, y: 48 }, { x: 20, y: 78 },
        { x: 80, y: 18 }, { x: 80, y: 48 }, { x: 80, y: 78 },
        { x: 50, y: 4.5 }
    ],
    '8': [
        { x: 20, y: 14 }, { x: 20, y: 36 }, { x: 20, y: 58 }, { x: 20, y: 80 },
        { x: 80, y: 14 }, { x: 80, y: 36 }, { x: 80, y: 58 }, { x: 80, y: 80 }
    ],
    '9': [
        { x: 20, y: 12 }, { x: 20, y: 36 }, { x: 20, y: 60 }, { x: 20, y: 84 },
        { x: 80, y: 12 }, { x: 80, y: 36 }, { x: 80, y: 60 }, { x: 80, y: 84 },
        { x: 50, y: 4.5 }
    ],
    '10': [
        { x: 20, y: 8 }, { x: 20, y: 27 }, { x: 20, y: 46 }, { x: 20, y: 65 }, { x: 20, y: 84 },
        { x: 80, y: 8 }, { x: 80, y: 27 }, { x: 80, y: 46 }, { x: 80, y: 65 }, { x: 80, y: 84 }
    ],
    'Eso': [ { x: 20, y: 4.5 }, { x: 80, y: 4.5 } ],
    'Král': [ { x: 20, y: 4.5 }, { x: 80, y: 4.5 } ],
    'Svršek': [ { x: 20, y: 4.5 } ],
    'Spodek': [ { x: 20, y: 82.5 } ],
    // Aliasy
    'A': [ { x: 20, y: 4.5 }, { x: 80, y: 4.5 } ],
    'K': [ { x: 20, y: 4.5 }, { x: 80, y: 4.5 } ],
    'Q': [ { x: 20, y: 4.5 } ],
    'J': [ { x: 20, y: 82.5 } ]
};

function renderGrid() {
    const grid = document.getElementById('cards-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const scaleUi = 3.8; 

    AppState.cards.forEach(card => {
        const cardEl = document.createElement('div');
        cardEl.className = 'preview-card';
        if (AppState.activeCardId === card.id) cardEl.classList.add('active');
        if (card.isLocked) cardEl.classList.add('is-locked');
        cardEl.id = 'card-el-' + card.id;
        cardEl.style.width = (AppState.cardWidth * scaleUi) + 'px';
        cardEl.style.height = (AppState.cardHeight * scaleUi) + 'px';
        cardEl.style.borderRadius = (AppState.cardRadius * scaleUi) + 'px';

        // VRSTVA 0: ILUSTRACE
        const bgLayer = document.createElement('div');
        bgLayer.className = 'card-bg';
        if (card.image) {
            const img = document.createElement('img');
            img.src = card.image;
            const c = card.crop;
            img.style.transform = `translate(calc(-50% + ${c.x}px), calc(-50% + ${c.y}px)) scale(${c.scale * c.stretchX}, ${c.scale * c.stretchY})`;
            bgLayer.appendChild(img);
        }
        cardEl.appendChild(bgLayer);

        // VRSTVA 1: GLOBÁLNÍ LOGO
        if (AppState.globalLogo.image) {
            const logo = document.createElement('div');
            logo.className = 'card-logo';
            logo.style.backgroundImage = `url(${AppState.globalLogo.image})`;
            logo.style.opacity = AppState.globalLogo.opacity;
            const l = AppState.globalLogo;
            logo.style.transform = `translate(calc(-50% + ${l.x}px), calc(-50% + ${l.y}px)) scale(${l.scale * l.stretchX}, ${l.scale * l.stretchY})`;
            cardEl.appendChild(logo);
        }

        // VRSTVA 2: GLOBÁLNÍ RÁM (s prioritou barvy)
        const overlay = document.createElement('div');
        overlay.className = 'card-overlay';
        cardEl.appendChild(overlay); 
        
        // Priorita: Pokud má barva definované ohraničení (width > 0), použijeme ho. Jinak globální.
        const suit = card.id.split('_')[0];
        const sS = AppState.suitSettings[suit];
        const gO = AppState.globalOverlay;
        
        // Rozhodnutí o parametrech (fallback na global)
        const activeBorderWidth = (sS && sS.borderWidth > 0) ? sS.borderWidth : gO.borderWidth;
        const activeBorderColor = (sS && sS.borderWidth > 0) ? sS.borderColor : gO.borderColor;
        const activeInset = (sS && sS.borderWidth > 0) ? sS.inset : gO.inset;
        const activeBorderRadius = (sS && sS.borderWidth > 0) ? sS.borderRadius : gO.borderRadius;
        
        overlay.style.opacity = gO.opacity; // Opacity a image zůstávají globální/logické
        
        // Aplikace barvy a šířky ohraničení
        overlay.style.border = (activeBorderWidth > 0) ? `${activeBorderWidth * scaleUi}px solid ${activeBorderColor}` : 'none';
        overlay.style.boxSizing = 'border-box';

        // Aplikace Insetu (v mm přepočítané na px)
        const insetPx = activeInset * (scaleUi * 3.78);
        const brPx = activeBorderRadius * (scaleUi * 3.78);
        
        overlay.style.top = insetPx + 'px';
        overlay.style.left = insetPx + 'px';
        overlay.style.width = `calc(100% - ${2 * insetPx}px)`;
        overlay.style.height = `calc(100% - ${2 * insetPx}px)`;
        overlay.style.borderRadius = brPx + 'px';
        overlay.style.transform = 'none';

        if (gO.image) {
            overlay.style.backgroundImage = `url(${gO.image})`;
            overlay.style.transform = `translate(${gO.x * scaleUi}px, ${gO.y * scaleUi}px) scale(${gO.scale * gO.stretchX}, ${gO.scale * gO.stretchY})`;
            overlay.style.transformOrigin = 'center';
        } else {
            overlay.style.backgroundImage = 'none';
        }
        
        // VRSTVA 3: DYNAMICKÉ SYMBOLY
        if (AppState.showSymbols) drawSymbols(cardEl, card);

        const label = document.createElement('div');
        label.className = 'card-label'; label.innerText = card.label;
        cardEl.appendChild(label);

        const dropZone = document.createElement('div');
        dropZone.className = 'drop-zone-overlay';
        cardEl.appendChild(dropZone);

        cardEl.addEventListener('mousedown', (e) => setActiveCard(card.id, e));
        cardEl.addEventListener('dragover', (e) => { e.preventDefault(); cardEl.classList.add('drag-over'); });
        cardEl.addEventListener('dragleave', () => cardEl.classList.remove('drag-over'));
        cardEl.addEventListener('drop', (e) => handleImageDrop(card.id, e));
        grid.appendChild(cardEl);
    });
}

function drawSymbols(cardEl, card) {
    const symbolsCont = document.createElement('div');
    symbolsCont.className = 'card-symbols';
    
    const parts = card.id.split('_');
    const suit = parts[0];
    const val = parts[1];
    
    // Konfigurace Barvy (Suit)
    const suitCfg = AppState.suitSettings[suit] || { opacity: 1, scale: 0.18, color: '#fff', offsetY:0, spacingY:1, columnX:0 };
    
    // Konfigurace Hodnoty (Value) - Globální nebo Individuální
    let valCfg = AppState.valueSettings[val] || { offsetY:0, spacingY:1, columnX:0, scale: null, opacity: null };
    if (card.symbolOverride) valCfg = card.symbolOverride;

    const layout = SYMBOL_LAYOUTS[val] || [];
    if (layout.length === 0) console.warn("No layout for val:", val, "cardId:", card.id);

    layout.forEach(pos => {
        const symbol = document.createElement('div');
        symbol.className = 'symbol-instance';
        symbol.style.position = 'absolute';
        
        // KOMBINACE TRANSFORMACÍ (Global + Value + Suit) nebo Individuální Override
        let fScale, fOpacity, fOffsetX, fOffsetY, fSpacingY, fColumnX;
        const gS = AppState.globalSymbolSettings;

        if (card.symbolOverride) {
            // TOTÁLNÍ IZOLACE: Pokud existuje override (zámek/vlastní), ignorujeme suit-level posuny
            fScale    = card.symbolOverride.scale;
            fOpacity  = card.symbolOverride.opacity;
            fOffsetX  = card.symbolOverride.offsetX || 0;
            fOffsetY  = card.symbolOverride.offsetY;
            fSpacingY = card.symbolOverride.spacingY;
            fColumnX  = card.symbolOverride.columnX;
        } else {
            // STANDARDNÍ KOMBINACE: Globální * (Hodnota + Barva)
            // Scale a Opacity jsou multiplikativní pro globální level
            const baseScale = (valCfg.scale !== null && valCfg.scale !== undefined) ? valCfg.scale : suitCfg.scale;
            fScale = baseScale * gS.scale;
            
            const baseOpacity = (valCfg.opacity !== null && valCfg.opacity !== undefined) ? valCfg.opacity : suitCfg.opacity;
            fOpacity = baseOpacity * gS.opacity;

            // Offsety jsou aditivní
            fOffsetX  = (valCfg.offsetX || 0) + (suitCfg.offsetX || 0) + gS.offsetX;
            fOffsetY  = (valCfg.offsetY || 0) + (suitCfg.offsetY || 0) + gS.offsetY;
            
            // Spacing je multiplikativní
            fSpacingY = (valCfg.spacingY !== undefined ? valCfg.spacingY : 1) * (suitCfg.spacingY !== undefined ? suitCfg.spacingY : 1) * gS.spacingY;
            
            // Kolony jsou aditivní
            fColumnX  = (valCfg.columnX || 0) + (suitCfg.columnX || 0) + gS.columnX;
        }

        // --- VÝPOČET FINÁLNÍ POZICE ---
        // Y: Relativně k polovině karty (50%)
        let finalY = 50 + (pos.y - 50) * fSpacingY + (fOffsetY / AppState.cardHeight * 100);
        
        // X: Relativně k šířce karty
        let finalX = pos.x + (fOffsetX / AppState.cardWidth * 100);
        
        // X: Výpočet symetrie kolem 50% (pro vícesloupcové rozvržení)
        if (pos.x < 45) finalX -= (fColumnX / AppState.cardWidth * 100);
        else if (pos.x > 55) finalX += (fColumnX / AppState.cardWidth * 100);

        symbol.style.left = finalX + '%';
        symbol.style.top = finalY + '%';
        symbol.style.transform = 'translate(-50%, -50%)'; // Klíč k dokonalému centrování
        
        symbol.style.opacity = fOpacity;
        
        if (suitCfg.image) {
            const img = document.createElement('img');
            img.src = suitCfg.image;
            img.style.width = (fScale * 600) + 'px'; 
            symbol.appendChild(img);
        } else {
            const iconMap = { 'Srdce':'♥', 'Piky':'♠', 'Kule':'♦', 'Žaludy':'♣', 
                             'zelene':'♠', 'kule':'♦', 'zaludy':'♣', 'srdce':'♥' };
            symbol.innerText = iconMap[suit] || iconMap[suit.toLowerCase()] || '';
            symbol.style.color = suitCfg.color;
            symbol.style.fontSize = (fScale * 300) + 'px';
        }
        symbolsCont.appendChild(symbol);
    });

    cardEl.appendChild(symbolsCont);
}

// --- LAYOUT HANDLERS ---

function handleLayoutValueChange() {
    renderUIFromState(); // Načte hodnoty ze stavu do sliderů pro nově vybranou hodnotu
}

function updateLayoutParam(param, value) {
    const valSelect = document.getElementById('layout-value-select');
    if(!valSelect) return;
    const val = valSelect.value;
    const cfg = AppState.valueSettings[val];
    if (!cfg) return;
    
    const v = parseFloat(value);
    if (param === 'offsetX') cfg.offsetX = v;
    else if (param === 'offsetY') cfg.offsetY = v;
    else if (param === 'spacingY') cfg.spacingY = v / 100;
    else if (param === 'columnX') cfg.columnX = v;
    
    saveState();
    renderGrid();
}

function toggleIndividualOverride(enabled) {
    if (!AppState.activeCardId) return;
    const card = AppState.cards.find(c => c.id === AppState.activeCardId);
    if (!card) return;

    if (enabled) {
        const parts = card.id.split('_');
        const suit = parts[0];
        const val = parts[1] || '7';
        const globalVal = AppState.valueSettings[val] || {offsetY:0, spacingY:1, columnX:0};
        const globalSuit = AppState.suitSettings[suit] || {scale: 0.18, opacity: 1, offsetY:0, spacingY:1, columnX:0};
        card.symbolOverride = { 
            offsetX: globalVal.offsetX || 0,
            offsetY: globalVal.offsetY,
            spacingY: globalVal.spacingY,
            columnX: globalVal.columnX,
            scale: globalSuit.scale, 
            opacity: globalSuit.opacity 
        }; 
    } else {
        card.symbolOverride = null;
    }
    saveState();
    renderUIFromState();
    renderGrid();
}

function updateIndividualParam(param, value) {
    if (!AppState.activeCardId) return;
    const card = AppState.cards.find(c => c.id === AppState.activeCardId);
    if (!card || !card.symbolOverride) return;

    const val = parseFloat(value);
    if (param === 'scale') card.symbolOverride.scale = val / 100;
    else if (param === 'opacity') card.symbolOverride.opacity = val / 100;
    else if (param === 'spacingY') card.symbolOverride.spacingY = val / 100;
    else if (['offsetX', 'offsetY', 'columnX'].includes(param)) card.symbolOverride[param] = val;
    
    saveState();
    renderGrid();
}

function resetIndividualLayout() {
    toggleIndividualOverride(false);
}

// --- SUIT HANDLERS ---

function handleSuitUpload(suit, event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => { AppState.suitSettings[suit].image = e.target.result; saveState(); renderGrid(); };
        reader.readAsDataURL(file);
    }
}

function updateSuitParam(suit, param, value) {
    if (param === 'scale') {
        AppState.suitSettings[suit].scale = parseFloat(value) / 100;
    } else if (param === 'opacity') {
        AppState.suitSettings[suit].opacity = parseFloat(value) / 100;
    } else if (param === 'spacingY') {
        AppState.suitSettings[suit].spacingY = parseFloat(value) / 100;
    } else if (['borderColor'].includes(param)) {
        AppState.suitSettings[suit][param] = value;
    } else if (['offsetX', 'offsetY', 'columnX', 'borderWidth', 'inset', 'borderRadius'].includes(param)) {
        AppState.suitSettings[suit][param] = parseFloat(value);
    }
    saveState();
    renderGrid();
}

function updateGlobalSymbolParam(param, value) {
    const gs = AppState.globalSymbolSettings;
    if (param === 'scale' || param === 'opacity' || param === 'spacingY') {
        gs[param] = parseFloat(value) / 100;
    } else {
        gs[param] = parseFloat(value);
    }
    saveState();
    renderGrid();
}

// --- STANDARD HANDLERS ---

function handleOverlayUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => { AppState.globalOverlay.image = e.target.result; renderGrid(); };
        reader.readAsDataURL(file);
    }
}

function updateOverlay() {
    AppState.globalOverlay.opacity = (parseFloat(document.getElementById('overlay-opacity').value) || 0) / 100;
    AppState.globalOverlay.x = parseFloat(document.getElementById('overlay-x').value) || 0;
    AppState.globalOverlay.y = parseFloat(document.getElementById('overlay-y').value) || 0;
    AppState.globalOverlay.scale = (parseFloat(document.getElementById('overlay-scale').value) || 100) / 100;
    saveState(); renderGrid();
}

function updateGlobalOverlayParam(param, value) {
    if (param === 'opacity') {
        AppState.globalOverlay.opacity = parseFloat(value) / 100;
    } else if (param === 'scale') {
        AppState.globalOverlay.scale = parseFloat(value) / 100;
    } else if (param === 'borderWidth' || param === 'inset' || param === 'borderRadius') {
        AppState.globalOverlay[param] = parseFloat(value);
    } else if (param === 'borderColor') {
        AppState.globalOverlay[param] = value;
    } else { // For x, y, stretchX, stretchY
        AppState.globalOverlay[param] = parseFloat(value);
    }
    saveState(); 
    renderGrid();
}

function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => { AppState.globalLogo.image = e.target.result; renderGrid(); };
        reader.readAsDataURL(file);
    }
}

function updateLogo() {
    const l = AppState.globalLogo;
    l.opacity = document.getElementById('logo-opacity').value / 100;
    l.x = parseFloat(document.getElementById('logo-x').value) || 0;
    l.y = parseFloat(document.getElementById('logo-y').value) || 0;
    l.scale = (parseFloat(document.getElementById('logo-zoom').value) || 30) / 100;
    renderGrid();
}

function toggleSymbols(show) { AppState.showSymbols = show; renderGrid(); }

function fillActiveCard() {
    if (!AppState.activeCardId) return;
    const card = AppState.cards.find(c => c.id === AppState.activeCardId);
    if (!card || !card.image) return;
    const img = new Image();
    img.src = card.image;
    img.onload = () => {
        const targetW = AppState.cardWidth; const targetH = AppState.cardHeight;
        const ratioImg = img.naturalWidth / img.naturalHeight;
        const ratioTarget = targetW / targetH;
        let finalScale = (ratioImg > ratioTarget) ? (targetH * 3.8 / img.naturalHeight) : (targetW * 3.8 / img.naturalWidth);
        card.crop.scale = finalScale; card.crop.x = 0; card.crop.y = 0;
        saveState(); renderUIFromState();
    };
}

function updateGlobalDimensions() {
    AppState.cardWidth = parseFloat(document.getElementById('card-width').value) || 63;
    AppState.cardHeight = parseFloat(document.getElementById('card-height').value) || 88;
    AppState.cardRadius = parseFloat(document.getElementById('card-radius').value) || 4;
    saveState(); renderGrid();
}

function toggleCardLock(locked) {
    if (!AppState.activeCardId) return;
    const card = AppState.cards.find(c => c.id === AppState.activeCardId);
    if (card) {
        card.isLocked = locked;
        // Pokud zamykáme a karta nemá vlastní override, vytvoříme snapshot globálního nastavení,
        // aby byla chráněna před budoucími hromadnými změnami.
        if (locked && !card.symbolOverride) {
            const parts = card.id.split('_');
            const suit = parts[0];
            const val = parts[1] || '7';
            const vS = AppState.valueSettings[val] || {offsetY:0, spacingY:1, columnX:0};
            const sS = AppState.suitSettings[suit] || {scale: 0.18, opacity: 1, offsetY:0, spacingY:1, columnX:0};
            
            // Snapshot musí být kombinací obou (Value + Suit) pro zachování aktuálního vzhledu
            card.symbolOverride = {
                 offsetY: vS.offsetY + sS.offsetY,
                 spacingY: vS.spacingY * sS.spacingY,
                 columnX: vS.columnX + sS.columnX,
                 scale: (vS.scale !== null && vS.scale !== undefined) ? vS.scale : sS.scale,
                 opacity: (vS.opacity !== null && vS.opacity !== undefined) ? vS.opacity : sS.opacity
            };
        }
        saveState();
        renderUIFromState();
    }
}

async function exportSingleCard() {
    if (!AppState.activeCardId) return;
    const cardEl = document.getElementById('card-el-' + AppState.activeCardId);
    if (!cardEl) return;

    try {
        // html2canvas bere element a vytvoří z něj canvas
        const canvas = await html2canvas(cardEl, {
            backgroundColor: null,
            scale: 4, // Vysoká kvalita pro tisk
            useCORS: true
        });
        
        const link = document.createElement('a');
        link.download = `karta_${AppState.activeCardId}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch (err) {
        console.error("Export selhal:", err);
        alert("Při exportu karty došlo k chybě.");
    }
}

function setActiveCard(id, e) {
    AppState.activeCardId = id;
    document.querySelectorAll('.preview-card').forEach(el => el.classList.remove('active'));
    document.getElementById('card-el-' + id).classList.add('active');
    renderUIFromState(); 
}

function handleImageDrop(cardId, e) {
    e.preventDefault();
    const card = AppState.cards.find(c => c.id === cardId);
    if (!card || card.isLocked) {
        if (card && card.isLocked) alert("Tato karta je zamčená. Pro změnu obrázku ji nejdříve odemkněte.");
        return;
    }
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (ev) => {
            card.image = ev.target.result; 
            card.crop = { x: 0, y: 0, scale: 1, stretchX: 1, stretchY: 1 }; 
            AppState.activeCardId = cardId; // Nastavíme jako aktivní, aby se UI chytlo
            saveState(); 
            renderUIFromState(); 
        };
        reader.readAsDataURL(file);
    }
}

function updateGlobalStretch() {
    const sx = (parseFloat(document.getElementById('global-stretch-x').value) || 100) / 100;
    const sy = (parseFloat(document.getElementById('global-stretch-y').value) || 100) / 100;
    AppState.cards.forEach(card => { 
        if (!card.isLocked) {
           card.crop.stretchX = sx; card.crop.stretchY = sy; 
        }
    });
    saveState(); renderGrid();
}

function updateGlobalZoom() {
    const zoom = (parseFloat(document.getElementById('global-zoom').value) || 100) / 100;
    AppState.cards.forEach(card => { 
        if (!card.isLocked) {
            card.crop.scale = zoom; 
        }
    });
    saveState(); renderGrid();
}

function handleIndividualImageUpload(event) {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/') && AppState.activeCardId) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const card = AppState.cards.find(c => c.id === AppState.activeCardId);
            if (card) {
                card.image = e.target.result;
                card.crop = { x: 0, y: 0, scale: 1, stretchX: 1, stretchY: 1 };
                saveState();
                renderUIFromState();
            }
        };
        reader.readAsDataURL(file);
    }
}

function updateIndividualImageParam(param, value) {
    if (!AppState.activeCardId) return;
    const card = AppState.cards.find(c => c.id === AppState.activeCardId);
    if (!card || !card.image) return;
    
    let val = parseFloat(value);
    if (param === 'scale') card.crop.scale = val / 100;
    if (param === 'x') card.crop.x = val;
    if (param === 'y') card.crop.y = val;
    
    saveState();
    renderGrid();
}

function resetIndividualImage() {
    if (!AppState.activeCardId) return;
    const card = AppState.cards.find(c => c.id === AppState.activeCardId);
    if (card) {
        card.image = null;
        saveState();
        renderUIFromState();
    }
}

function renderUIFromState() {
    // 1. ZÁKLADNÍ NASTAVENÍ PROJEKTU
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    const setChecked = (id, val) => { const el = document.getElementById(id); if (el) el.checked = val; };

    setVal('project-name', AppState.projectName);
    setVal('game-mode-select', AppState.gameMode);
    setChecked('show-symbols', AppState.showSymbols);
    setVal('card-width', AppState.cardWidth);
    setVal('card-height', AppState.cardHeight);
    setVal('card-radius', AppState.cardRadius);

    // 1b. GLOBÁLNÍ SYMBOLY
    const gS = AppState.globalSymbolSettings;
    setVal('global-sym-scale', Math.round(gS.scale * 100));
    setVal('global-sym-opacity', Math.round(gS.opacity * 100));
    setVal('global-sym-offsetX', gS.offsetX);
    setVal('global-sym-offsetY', gS.offsetY);
    setVal('global-sym-spacingY', Math.round(gS.spacingY * 100));
    setVal('global-sym-columnX', gS.columnX);

    // 2. GLOBÁLNÍ OVERLAY (VRSTVA 2)
    const gO = AppState.globalOverlay;
    setVal('overlay-opacity', Math.round(gO.opacity * 100));
    setVal('overlay-x', gO.x);
    setVal('overlay-y', gO.y);
    setVal('overlay-scale', Math.round(gO.scale * 100));
    setVal('overlay-border-color', gO.borderColor);
    setVal('overlay-border-width', gO.borderWidth);
    setVal('overlay-inset', gO.inset);
    setVal('overlay-border-radius', gO.borderRadius);

    // 3. GLOBÁLNÍ LOGO (VRSTVA 1)
    const gL = AppState.globalLogo;
    setVal('logo-opacity', Math.round(gL.opacity * 100));

    // 4. PER-SUIT NASTAVENÍ (SYMBOLŮ A OHRANIČENÍ)
    ['Srdce', 'Piky', 'Kule', 'Žaludy'].forEach(suit => {
        const s = AppState.suitSettings[suit];
        if (!s) return;
        const p = `suit-${suit}-`;
        setVal(p + 'scale', Math.round(s.scale * 100));
        setVal(p + 'opacity', Math.round(s.opacity * 100));
        setVal(p + 'offsetX', s.offsetX);
        setVal(p + 'offsetY', s.offsetY);
        setVal(p + 'spacingY', s.spacingY * 100);
        setVal(p + 'columnX', s.columnX);
        setVal(p + 'borderColor', s.borderColor);
        setVal(p + 'borderWidth', s.borderWidth);
        setVal(p + 'inset', s.inset);
        setVal(p + 'borderRadius', s.borderRadius);
    });

    // 5. GLOBÁLNÍ ROZVRŽENÍ HODNOT
    const valSelect = document.getElementById('layout-value-select');
    if (valSelect) {
        const v = AppState.valueSettings[valSelect.value];
        if (v) {
            setVal('layout-offset-x', v.offsetX);
            setVal('layout-offset-y', v.offsetY);
            setVal('layout-spacing-y', Math.round(v.spacingY * 100));
            setVal('layout-column-x', v.columnX);
        }
    }

    // 6. INDIVIDUÁLNÍ NASTAVENÍ KARTY
    const indPanel = document.getElementById('individual-layout-panel');
    if (AppState.activeCardId) {
        const card = AppState.cards.find(c => c.id === AppState.activeCardId);
        if (card) {
            indPanel.style.display = 'block';
            const labelEl = document.getElementById('active-card-label');
            if (labelEl) labelEl.innerText = card.label;
            
            const lockBtn = document.getElementById('card-lock-btn');
            if (lockBtn) {
                lockBtn.classList.toggle('locked', card.isLocked);
                lockBtn.innerText = card.isLocked ? '🔒 Odemknout kartu' : '🔓 Zamknout kartu';
            }

            setChecked('individual-override-toggle', !!card.symbolOverride);
            const overrideToggle = document.getElementById('individual-override-toggle');
            if (overrideToggle) overrideToggle.disabled = card.isLocked;

            const uploadBtn = document.querySelector('#individual-card-image-section .upload-btn');
            if (uploadBtn) {
                uploadBtn.style.opacity = card.isLocked ? 0.3 : 1;
                uploadBtn.style.pointerEvents = card.isLocked ? 'none' : 'auto';
            }

            const ctrls = document.getElementById('individual-layout-controls');
            if (ctrls) {
                ctrls.style.opacity = (card.symbolOverride && !card.isLocked) ? 1 : 0.5;
                ctrls.style.pointerEvents = (card.symbolOverride && !card.isLocked) ? 'auto' : 'none';
            }

            if (card.symbolOverride) {
                setVal('ind-scale', Math.round(card.symbolOverride.scale * 100));
                setVal('ind-offset-x', card.symbolOverride.offsetX);
                setVal('ind-offset-y', card.symbolOverride.offsetY);
                setVal('ind-spacing-y', Math.round(card.symbolOverride.spacingY * 100));
                setVal('ind-column-x', card.symbolOverride.columnX);
                setVal('ind-opacity', Math.round(card.symbolOverride.opacity * 100));
            }

            // Sync individuální ilustrace
            const imgControls = document.getElementById('ind-img-controls');
            if (imgControls) {
                imgControls.style.display = card.image ? 'block' : 'none';
                if (card.image) {
                    setVal('ind-img-scale', Math.round(card.crop.scale * 100));
                    setVal('ind-img-x', card.crop.x);
                    setVal('ind-img-y', card.crop.y);
                    imgControls.style.opacity = card.isLocked ? 0.5 : 1;
                    imgControls.style.pointerEvents = card.isLocked ? 'none' : 'auto';
                }
            }
        }
    } else {
        indPanel.style.display = 'none';
    }

    // 7. GLOBÁLNÍ DEFORMACE (SAMPLE Z PRVNÍ KARTY)
    if (AppState.cards.length > 0) {
        const sample = AppState.cards[0].crop;
        setVal('global-stretch-x', Math.round(sample.stretchX * 100));
        setVal('global-stretch-y', Math.round(sample.stretchY * 100));
        setVal('global-zoom', Math.round(sample.scale * 100));
    }

    renderGrid();
}
