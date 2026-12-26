// Knitting Chart Generator - Main Application Script
// Modularized components are split into: constants.js, color-utils.js, filters.js, exporters.js

// Disable p5.js Friendly Error System (FES) to silence false positive warnings and optimize rendering performance
p5.disableFriendlyErrors = true;

// p5.Image variables
let img;
let processedImg;

// HTML Native Element bindings
let fileInput;
let dropzone;
let widthInputVal;
let widthSlider;
let brightnessInputVal;
let brightnessSlider;
let contrastInputVal;
let contrastSlider;
let smoothingInputVal;
let smoothingSlider;
let calcStitchLengthInput;
let calcSkeinLengthInput;
let colorModeSelect;
let colorLevelsInput;
let yarnColor1;
let yarnColor2;
let yarnColor1Hex;
let yarnColor2Hex;
let gridCheckbox;
let btnGenerate;
let btnDownload;
let btnReset;
let btnExportPDF;
let btnExportXLS;
let exportSelect;
let symbolsCheckbox;
let symbolMap = {};

// Custom Palette variables
let paletteSizeInput;
let yarnPickers = [];
let yarnPickerHexes = [];

// New Advanced Features variables
let kuwaharaSlider;
let kuwaharaVal;
let stitchAspectSelect;
let knittingMethodSelect;
let btnCopyInstructions;
let writtenInstructionsTextarea;
let colorDistanceSelect;

let bayerMatrixSelect;
let strayStitchCheckbox;
let histEqCheckbox;
let bilateralSlider;
let bilateralVal;
let morphCleanupSelect;
let rowColorLimitCheckbox;
let rowColorLimitInput;

let algoParamContainer1, algoParamLabel1, algoParamVal1, algoParamSlider1, algoParamHelp1;
let algoParamContainer2, algoParamLabel2, algoParamVal2, algoParamSlider2, algoParamHelp2;

// Settings cache
let currentSettings = {};
let currentLanguage = 'en';
let ALGO_DEFAULTS = {};

// Workspace layout & zoom additions
let viewMode = 'chart';
let baseCanvasWidth = 800;
let baseCanvasHeight = 600;
let zoomLevel = 1.0;
let updateZoom = function() {};

function setup() {
  // Canvas creation (fluidly fit inside viewport frame)
  let viewportFrameEl = document.getElementById('viewport-frame');
  let availW = Math.max(280, (viewportFrameEl ? viewportFrameEl.clientWidth : 800) - 36);
  let availH = Math.max(240, (viewportFrameEl ? viewportFrameEl.clientHeight : 600) - 36);
  let canvasWidth = Math.min(availW, 960);
  let canvasHeight = Math.min(availH, Math.round(canvasWidth * 0.75));
  if (canvasHeight < 240) canvasHeight = 240;

  let canvas = createCanvas(canvasWidth, canvasHeight);
  canvas.parent('canvas-container');

  // Bind Native DOM Inputs
  fileInput = document.getElementById('image-upload');
  dropzone = document.getElementById('dropzone');
  widthInputVal = document.getElementById('chart-width-val');
  widthSlider = document.getElementById('chart-width-slider');
  brightnessInputVal = document.getElementById('chart-brightness-val');
  brightnessSlider = document.getElementById('chart-brightness-slider');
  contrastInputVal = document.getElementById('chart-contrast-val');
  contrastSlider = document.getElementById('chart-contrast-slider');
  smoothingInputVal = document.getElementById('chart-smoothing-val');
  smoothingSlider = document.getElementById('chart-smoothing-slider');
  calcStitchLengthInput = document.getElementById('calc-stitch-length');
  calcSkeinLengthInput = document.getElementById('calc-skein-length');
  colorModeSelect = document.getElementById('color-mode-select');
  colorLevelsInput = document.getElementById('color-levels-input');
  
  // New Advanced Features Bindings
  kuwaharaSlider = document.getElementById('kuwahara-slider');
  kuwaharaVal = document.getElementById('kuwahara-val');
  stitchAspectSelect = document.getElementById('stitch-aspect-select');
  knittingMethodSelect = document.getElementById('knitting-method-select');
  btnCopyInstructions = document.getElementById('btn-copy-instructions');
  writtenInstructionsTextarea = document.getElementById('written-instructions-textarea');
  colorDistanceSelect = document.getElementById('color-distance-select');

  bayerMatrixSelect = document.getElementById('bayer-matrix-select');
  strayStitchCheckbox = document.getElementById('stray-stitch-checkbox');
  histEqCheckbox = document.getElementById('hist-eq-checkbox');
  bilateralSlider = document.getElementById('bilateral-slider');
  bilateralVal = document.getElementById('bilateral-val');
  morphCleanupSelect = document.getElementById('morph-cleanup-select');
  rowColorLimitCheckbox = document.getElementById('row-color-limit-checkbox');
  rowColorLimitInput = document.getElementById('row-color-limit-input');

  algoParamContainer1 = document.getElementById('algo-parameter-container-1');
  algoParamLabel1 = document.getElementById('algo-parameter-label-1');
  algoParamVal1 = document.getElementById('algo-parameter-val-1');
  algoParamSlider1 = document.getElementById('algo-parameter-slider-1');
  algoParamHelp1 = document.getElementById('algo-parameter-help-1');

  algoParamContainer2 = document.getElementById('algo-parameter-container-2');
  algoParamLabel2 = document.getElementById('algo-parameter-label-2');
  algoParamVal2 = document.getElementById('algo-parameter-val-2');
  algoParamSlider2 = document.getElementById('algo-parameter-slider-2');
  algoParamHelp2 = document.getElementById('algo-parameter-help-2');



  
  // Custom Palette Bindings
  paletteSizeInput = document.getElementById('palette-size-input');
  yarnPickers = [];
  yarnPickerHexes = [];
  for (let i = 1; i <= 8; i++) {
    yarnPickers.push(document.getElementById(`yarn-color-${i}`));
    yarnPickerHexes.push(document.getElementById(`yarn-color-${i}-hex`));
  }
  yarnColor1 = yarnPickers[0];
  yarnColor2 = yarnPickers[1];
  yarnColor1Hex = yarnPickerHexes[0];
  yarnColor2Hex = yarnPickerHexes[1];

  gridCheckbox = document.getElementById('grid-checkbox');
  btnGenerate = document.getElementById('btn-generate');
  btnDownload = document.getElementById('btn-download');
  btnReset = document.getElementById('btn-reset');
  btnExportPDF = document.getElementById('btn-export-pdf');
  btnExportXLS = document.getElementById('btn-export-xls');
  exportSelect = document.getElementById('export-select');
  symbolsCheckbox = document.getElementById('symbols-checkbox');

  // Set Default states
  widthInputVal.value = DEFAULTS.OUTPUT_WIDTH;
  widthSlider.value = DEFAULTS.OUTPUT_WIDTH;
  brightnessInputVal.value = 0;
  brightnessSlider.value = 0;
  contrastInputVal.value = 0;
  contrastSlider.value = 0;
  smoothingInputVal.value = 0;
  smoothingSlider.value = 0;
  paletteSizeInput.value = DEFAULTS.PALETTE_SIZE;
  yarnPickers.forEach((picker, i) => {
    picker.value = DEFAULTS.YARN_COLORS[i];
    yarnPickerHexes[i].textContent = DEFAULTS.YARN_COLORS[i].toUpperCase();
  });
  gridCheckbox.checked = DEFAULTS.GRID_ENABLED;
  updateVisiblePalettePickers();

  // Set advanced feature defaults
  kuwaharaSlider.value = 0;
  kuwaharaVal.value = 0;
  stitchAspectSelect.value = "1.0";
  knittingMethodSelect.value = "flat";
  colorDistanceSelect.value = "CIEDE2000";

  if (bayerMatrixSelect) bayerMatrixSelect.value = 4;
  if (strayStitchCheckbox) strayStitchCheckbox.checked = false;
  if (histEqCheckbox) histEqCheckbox.checked = false;
  if (bilateralSlider) { bilateralSlider.value = 0; bilateralVal.value = 0; }
  if (morphCleanupSelect) morphCleanupSelect.value = 'none';
  if (rowColorLimitCheckbox) rowColorLimitCheckbox.checked = false;
  if (rowColorLimitInput) rowColorLimitInput.value = 2;



  // Initialize Settings Cache
  cacheCurrentSettings();

  // Range Slider and input sync - with manual edit interception
  widthInputVal.addEventListener('input', () => {
    widthSlider.value = widthInputVal.value;
  });
  widthInputVal.addEventListener('change', (e) => {
    handleSettingChange(widthInputVal, parseInt(e.target.value), 'width');
  });

  widthSlider.addEventListener('input', () => {
    widthInputVal.value = widthSlider.value;
  });
  widthSlider.addEventListener('change', (e) => {
    handleSettingChange(widthSlider, parseInt(e.target.value), 'width');
  });

  // Yarn Palette sync
  yarnPickers.forEach((picker, index) => {
    picker.addEventListener('input', (e) => {
      yarnPickerHexes[index].textContent = e.target.value.toUpperCase();
    });
    picker.addEventListener('change', (e) => {
      handleSettingChange(picker, e.target.value, `yarnColor${index}`);
    });
  });

  // Palette Size sync
  paletteSizeInput.addEventListener('change', (e) => {
    let val = Math.max(2, Math.min(8, parseInt(e.target.value) || 4));
    paletteSizeInput.value = val;
    handleSettingChange(paletteSizeInput, val, 'paletteSize');
  });

  // Rotate Colors button sync
  let btnRotateColors = document.getElementById('btn-rotate-colors');
  if (btnRotateColors) {
    btnRotateColors.addEventListener('click', () => {
      // Find how many color pickers are currently visible in the DOM
      let activeColorsCount = 2;
      for (let i = 1; i <= 8; i++) {
        let box = document.getElementById(`picker-box-${i}`);
        if (box && box.style.display !== 'none') {
          activeColorsCount = i;
        }
      }
      
      let colors = [];
      for (let i = 0; i < activeColorsCount; i++) {
        colors.push(yarnPickers[i].value);
      }
      
      // Rotate colors (circular shift to the right)
      let lastColor = colors.pop();
      colors.unshift(lastColor);
      
      for (let i = 0; i < activeColorsCount; i++) {
        yarnPickers[i].value = colors[i];
        yarnPickerHexes[i].textContent = colors[i].toUpperCase();
      }
      
      // Re-trigger update and generate chart
      let mode = colorModeSelect.value;
      if (mode === APP_STRINGS.MODE_PALETTE_MAPPING ||
          mode === APP_STRINGS.MODE_SUPERPIXELS ||
          mode === APP_STRINGS.MODE_BILATERAL_MODE ||
          mode === APP_STRINGS.MODE_ANISOTROPIC ||
          mode === APP_STRINGS.MODE_VECTOR_QUANTIZATION) {
        handleSettingChange(paletteSizeInput, activeColorsCount, 'paletteSize');
      } else {
        updateURLParams();
        generateChart();
      }
    });
  }

  // Algorithm select dropdown sync
  colorModeSelect.addEventListener('change', (e) => {
    handleSettingChange(colorModeSelect, e.target.value, 'mode');
  });

  // Levels input sync
  colorLevelsInput.addEventListener('change', (e) => {
    handleSettingChange(colorLevelsInput, parseInt(e.target.value), 'levels');
  });

  // Brightness input & slider sync
  brightnessInputVal.addEventListener('input', () => {
    brightnessSlider.value = brightnessInputVal.value;
  });
  brightnessInputVal.addEventListener('change', (e) => {
    handleSettingChange(brightnessInputVal, parseInt(e.target.value), 'brightness');
  });
  brightnessSlider.addEventListener('input', () => {
    brightnessInputVal.value = brightnessSlider.value;
  });
  brightnessSlider.addEventListener('change', (e) => {
    handleSettingChange(brightnessSlider, parseInt(e.target.value), 'brightness');
  });

  // Contrast input & slider sync
  contrastInputVal.addEventListener('input', () => {
    contrastSlider.value = contrastInputVal.value;
  });
  contrastInputVal.addEventListener('change', (e) => {
    handleSettingChange(contrastInputVal, parseInt(e.target.value), 'contrast');
  });
  contrastSlider.addEventListener('input', () => {
    contrastInputVal.value = contrastSlider.value;
  });
  contrastSlider.addEventListener('change', (e) => {
    handleSettingChange(contrastSlider, parseInt(e.target.value), 'contrast');
  });

  // Smoothing input & slider sync
  smoothingInputVal.addEventListener('input', () => {
    smoothingSlider.value = smoothingInputVal.value;
  });
  smoothingInputVal.addEventListener('change', (e) => {
    handleSettingChange(smoothingInputVal, parseInt(e.target.value), 'smoothing');
  });
  smoothingSlider.addEventListener('input', () => {
    smoothingInputVal.value = smoothingSlider.value;
  });
  smoothingSlider.addEventListener('change', (e) => {
    handleSettingChange(smoothingSlider, parseInt(e.target.value), 'smoothing');
  });

  gridCheckbox.addEventListener('change', () => {
    updateURLParams();
    loop();
  });
  symbolsCheckbox.addEventListener('change', () => {
    updateURLParams();
    if (processedImg) {
      generateWrittenInstructions();
    }
    loop();
  });

  // Yarn Gauge Calculator input listeners
  calcStitchLengthInput.addEventListener('input', () => {
    updateURLParams();
    updateLegend();
  });
  calcSkeinLengthInput.addEventListener('input', () => {
    updateURLParams();
    updateLegend();
  });

  // Algo Parameter 1 input & slider sync
  if (algoParamVal1 && algoParamSlider1) {
    algoParamVal1.addEventListener('input', () => {
      algoParamSlider1.value = algoParamVal1.value;
    });
    algoParamVal1.addEventListener('change', (e) => {
      let val = parseFloat(e.target.value);
      handleSettingChange(algoParamVal1, val, 'algoParam1');
    });
    algoParamSlider1.addEventListener('input', () => {
      algoParamVal1.value = algoParamSlider1.value;
    });
    algoParamSlider1.addEventListener('change', (e) => {
      let val = parseFloat(e.target.value);
      handleSettingChange(algoParamSlider1, val, 'algoParam1');
    });
  }

  // Algo Parameter 2 input & slider sync
  if (algoParamVal2 && algoParamSlider2) {
    algoParamVal2.addEventListener('input', () => {
      algoParamSlider2.value = algoParamVal2.value;
    });
    algoParamVal2.addEventListener('change', (e) => {
      let val = parseFloat(e.target.value);
      handleSettingChange(algoParamVal2, val, 'algoParam2');
    });
    algoParamSlider2.addEventListener('input', () => {
      algoParamVal2.value = algoParamSlider2.value;
    });
    algoParamSlider2.addEventListener('change', (e) => {
      let val = parseFloat(e.target.value);
      handleSettingChange(algoParamSlider2, val, 'algoParam2');
    });
  }

  // Advanced features input listeners
  kuwaharaSlider.addEventListener('input', () => {
    kuwaharaVal.value = kuwaharaSlider.value;
  });
  kuwaharaSlider.addEventListener('change', (e) => {
    handleSettingChange(kuwaharaSlider, parseInt(e.target.value), 'kuwahara');
  });

  stitchAspectSelect.addEventListener('change', () => {
    syncCustomGaugeVisibility();
    updateURLParams();
    loop();
  });

  knittingMethodSelect.addEventListener('change', () => {
    updateURLParams();
    if (processedImg) {
      generateWrittenInstructions();
    }
  });

  colorDistanceSelect.addEventListener('change', (e) => {
    handleSettingChange(colorDistanceSelect, e.target.value, 'colorDistance');
  });



  if (bayerMatrixSelect) {
    bayerMatrixSelect.addEventListener('change', (e) => {
      handleSettingChange(bayerMatrixSelect, parseInt(e.target.value), 'bayerSize');
    });
  }

  if (strayStitchCheckbox) {
    strayStitchCheckbox.addEventListener('change', (e) => {
      handleSettingChange(strayStitchCheckbox, e.target.checked, 'cleanStrays');
    });
  }

  if (histEqCheckbox) {
    histEqCheckbox.addEventListener('change', (e) => {
      handleSettingChange(histEqCheckbox, e.target.checked, 'histEq');
    });
  }

  bilateralSlider.addEventListener('input', () => {
    bilateralVal.value = bilateralSlider.value;
  });
  bilateralSlider.addEventListener('change', (e) => {
    handleSettingChange(bilateralSlider, parseInt(e.target.value), 'bilateral');
  });

  if (morphCleanupSelect) {
    morphCleanupSelect.addEventListener('change', (e) => {
      handleSettingChange(morphCleanupSelect, e.target.value, 'morphCleanup');
    });
  }

  if (rowColorLimitCheckbox) {
    rowColorLimitCheckbox.addEventListener('change', (e) => {
      handleSettingChange(rowColorLimitCheckbox, e.target.checked, 'rowColorLimit');
    });
  }
  if (rowColorLimitInput) {
    rowColorLimitInput.addEventListener('change', (e) => {
      handleSettingChange(rowColorLimitInput, parseInt(e.target.value), 'rowColorMax');
    });
  }





  btnCopyInstructions.addEventListener('click', () => {
    writtenInstructionsTextarea.select();
    navigator.clipboard.writeText(writtenInstructionsTextarea.value);
    const copiedLabel = currentLanguage === 'pl' ? 'Skopiowano!' : 'Copied!';
    const defaultLabel = currentLanguage === 'pl' ? 'Kopiuj tekst' : 'Copy Text';
    btnCopyInstructions.textContent = copiedLabel;
    if (typeof showToast === 'function') {
      showToast(currentLanguage === 'pl' ? 'Instrukcja skopiowana do schowka' : 'Written instructions copied to clipboard', 'success');
    }
    setTimeout(() => {
      btnCopyInstructions.textContent = defaultLabel;
    }, 2000);
  });

  // Action Buttons
  if (btnGenerate) {
    btnGenerate.addEventListener('click', () => {
      handleSettingChange(btnGenerate, null, 'regenerate');
    });
  }
  if (btnDownload) btnDownload.addEventListener('click', saveChart);
  if (btnExportPDF) {
    btnExportPDF.addEventListener('click', () => {
      exportPDF();
      if (typeof showToast === 'function') {
        showToast(currentLanguage === 'pl' ? 'Wyeksportowano wzór PDF' : 'Pattern PDF exported', 'success');
      }
    });
  }
  if (btnExportXLS) {
    btnExportXLS.addEventListener('click', () => {
      exportXLS();
      if (typeof showToast === 'function') {
        showToast(currentLanguage === 'pl' ? 'Wyeksportowano arkusz XLS' : 'Spreadsheet XLS exported', 'success');
      }
    });
  }
  if (btnReset) btnReset.addEventListener('click', handleResetClick);

  if (exportSelect) {
    exportSelect.addEventListener('change', (e) => {
      let val = e.target.value;
      if (val === 'png') {
        saveChart();
      } else if (val === 'pdf') {
        exportPDF();
      } else if (val === 'xls') {
        exportXLS();
      }
      exportSelect.value = '';
    });
  }

  // URL sync event listeners for PDF toggles
  let patternTitleEl = document.getElementById('pdf-pattern-title');
  if (patternTitleEl) {
    patternTitleEl.addEventListener('input', updateURLParams);
  }
  let includeYarnEl = document.getElementById('pdf-include-yarn');
  if (includeYarnEl) {
    includeYarnEl.addEventListener('change', updateURLParams);
  }
  let includeInstructionsEl = document.getElementById('pdf-include-instructions');
  if (includeInstructionsEl) {
    includeInstructionsEl.addEventListener('change', updateURLParams);
  }

  // File Upload Handlers (Standard and drag-and-drop)
  fileInput.addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  });

  if (dropzone) {
    dropzone.addEventListener('click', () => {
      fileInput.click();
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });

    dropzone.addEventListener('dragleave', () => {
      dropzone.classList.remove('dragover');
    });

    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        processUploadedFile(e.dataTransfer.files[0]);
      }
    });
  }

  let canvasPlaceholderBtn = document.getElementById('canvas-placeholder');
  if (canvasPlaceholderBtn) {
    canvasPlaceholderBtn.addEventListener('click', () => {
      fileInput.click();
    });
  }

  // Drag-and-drop support directly on the viewport frame (over blank or active canvas)
  let viewportFrame = document.getElementById('viewport-frame');
  if (viewportFrame) {
    viewportFrame.addEventListener('dragover', (e) => {
      e.preventDefault();
      viewportFrame.classList.add('dragover');
    });

    viewportFrame.addEventListener('dragleave', (e) => {
      if (!viewportFrame.contains(e.relatedTarget)) {
        viewportFrame.classList.remove('dragover');
      }
    });

    viewportFrame.addEventListener('drop', (e) => {
      e.preventDefault();
      viewportFrame.classList.remove('dragover');
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        processUploadedFile(e.dataTransfer.files[0]);
      }
    });
  }

  let btnChangeFile = document.getElementById('btn-change-file');
  if (btnChangeFile) {
    btnChangeFile.addEventListener('click', () => {
      fileInput.click();
    });
  }

  let btnRemoveFile = document.getElementById('btn-remove-file');
  if (btnRemoveFile) {
    btnRemoveFile.addEventListener('click', () => {
      executeRemoveImage();
    });
  }



  // Collapsible Step Cards Event Delegation (Targeting the step header or legend header)
  document.addEventListener('click', (e) => {
    // If the click is on an interactive element (like the copy instructions button), do not toggle collapse
    if (e.target.closest('button, input, select, textarea')) {
      return;
    }
    
    let header = e.target.closest('.step-header, .legend-header');
    if (header) {
      let card = header.closest('.step-card, .legend-card');
      if (card && !card.classList.contains('disabled')) {
        card.classList.toggle('collapsed');
      }
    }
  });

  // Mobile Settings Drawer toggle listeners
  let btnToggleDrawer = document.getElementById('btn-toggle-drawer');
  let btnCloseDrawer = document.getElementById('btn-close-drawer');
  let drawerBackdrop = document.getElementById('drawer-backdrop');
  let sidebarPanel = document.querySelector('.sidebar-panel');

  if (btnToggleDrawer && sidebarPanel && drawerBackdrop) {
    btnToggleDrawer.addEventListener('click', () => {
      sidebarPanel.classList.add('active');
      drawerBackdrop.classList.add('active');
      document.body.classList.add('drawer-open');
    });
  }

  const closeDrawer = () => {
    if (sidebarPanel) sidebarPanel.classList.remove('active');
    if (drawerBackdrop) drawerBackdrop.classList.remove('active');
    document.body.classList.remove('drawer-open');
  };

  if (btnCloseDrawer) {
    btnCloseDrawer.addEventListener('click', closeDrawer);
  }
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener('click', closeDrawer);
  }

  // Desktop Sidebar Collapse toggle logic (CSS rotates SVG chevron)
  let btnToggleSidebarDesktop = document.getElementById('btn-toggle-sidebar-desktop');
  if (btnToggleSidebarDesktop && sidebarPanel) {
    sidebarPanel.addEventListener('transitionend', (e) => {
      if (e.propertyName === 'width') {
        windowResized();
      }
    });

    btnToggleSidebarDesktop.addEventListener('click', () => {
      sidebarPanel.classList.toggle('collapsed');
      let isCollapsed = sidebarPanel.classList.contains('collapsed');
      if (currentLanguage === 'pl') {
        btnToggleSidebarDesktop.title = isCollapsed ? 'Rozwiń panel ustawień' : 'Zwiń panel ustawień';
      } else {
        btnToggleSidebarDesktop.title = isCollapsed ? 'Expand Settings Sidebar' : 'Collapse Settings Sidebar';
      }
    });
  }

  // Canvas Font and alignments
  textFont('JetBrains Mono');
  textAlign(CENTER, CENTER);
  textSize(16);

  // Language Selectors Sync (Desktop header + Mobile bar + Sidebar footer)
  let langSelectDesktop = document.getElementById('lang-select-desktop');
  let langSelectMobile = document.getElementById('lang-select-mobile');
  let langSelectSidebar = document.getElementById('lang-select-sidebar');

  function syncAndSetLanguage(lang, broadcast = true) {
    const normalized = lang === 'pl' ? 'pl' : 'en';
    if (langSelectDesktop) langSelectDesktop.value = normalized;
    if (langSelectMobile) langSelectMobile.value = normalized;
    if (langSelectSidebar) langSelectSidebar.value = normalized;
    try {
      localStorage.setItem('softwear-lang', normalized);
      localStorage.setItem('knitting-chart-lang', normalized);
    } catch (e) {}
    setLanguage(normalized);
    if (broadcast && window.parent && window.parent !== window) {
      try {
        const targetOrigin = typeof window.getSoftwearParentTargetOrigin === 'function'
          ? window.getSoftwearParentTargetOrigin()
          : window.location.origin;
        window.parent.postMessage({ type: 'lang-change', lang: normalized }, targetOrigin);
      } catch (e) {}
    }
  }
  window.syncAndSetLanguage = syncAndSetLanguage;

  [langSelectDesktop, langSelectMobile, langSelectSidebar].forEach(sel => {
    if (sel) {
      sel.addEventListener('change', (e) => syncAndSetLanguage(e.target.value, true));
    }
  });

  // Initialize Searchable Categorized Algorithm Browser
  initAlgorithmBrowser();

  // Initialize Collapsible Bottom Dock (Yarn & Symbols | Written Instructions)
  initWorkspaceDock();

  // Initialize Bilingual Help Modal
  initHelpModal();

  // Initialize Phase 1 Maker & Friction Features (Paste, Sample, Rotate, Custom Gauge, Floats, Paint, Hub Sync)
  initPhase1MakerFeatures();

  // Restore saved language (prefer shared softwear-lang key)
  let savedLang = 'en';
  try { savedLang = localStorage.getItem('softwear-lang') || localStorage.getItem('knitting-chart-lang') || 'en'; } catch (e) {}
  syncAndSetLanguage(savedLang, false);

  // Original vs Chart Tabs
  let btnTabOriginal = document.getElementById('btn-tab-original');
  let btnTabChart = document.getElementById('btn-tab-chart');
  if (btnTabOriginal && btnTabChart) {
    btnTabOriginal.addEventListener('click', () => {
      viewMode = 'original';
      btnTabOriginal.classList.add('active');
      btnTabChart.classList.remove('active');
      redraw();
    });
    btnTabChart.addEventListener('click', () => {
      viewMode = 'chart';
      btnTabChart.classList.add('active');
      btnTabOriginal.classList.remove('active');
      redraw();
    });
  }

  // Canvas Zoom Controls (click zoom % to reset to 100%)
  let zoomInBtn = document.getElementById('btn-zoom-in');
  let zoomOutBtn = document.getElementById('btn-zoom-out');
  let zoomVal = document.getElementById('zoom-val');

  updateZoom = function() {
    let canvasElement = document.querySelector('#canvas-container canvas');
    if (canvasElement) {
      canvasElement.style.width = `${baseCanvasWidth * zoomLevel}px`;
      canvasElement.style.height = `${baseCanvasHeight * zoomLevel}px`;
      canvasElement.style.maxWidth = 'none';
    }
    if (zoomVal) {
      zoomVal.textContent = `${Math.round(zoomLevel * 100)}%`;
    }
  };

  if (zoomInBtn && zoomOutBtn) {
    zoomInBtn.addEventListener('click', () => {
      zoomLevel = Math.min(2.5, zoomLevel + 0.25);
      updateZoom();
    });
    zoomOutBtn.addEventListener('click', () => {
      zoomLevel = Math.max(0.5, zoomLevel - 0.25);
      updateZoom();
    });
  }
  if (zoomVal) {
    zoomVal.addEventListener('click', () => {
      zoomLevel = 1.0;
      updateZoom();
    });
  }

  // Set canvas scale baseline
  baseCanvasWidth = canvasWidth;
  baseCanvasHeight = canvasHeight;
  updateZoom();

  // Initialize algorithm defaults copy
  for (let mode in ALGO_PARAMS) {
    ALGO_DEFAULTS[mode] = {};
    if (ALGO_PARAMS[mode].param1) {
      ALGO_DEFAULTS[mode].param1 = ALGO_PARAMS[mode].param1.value;
    }
    if (ALGO_PARAMS[mode].param2) {
      ALGO_DEFAULTS[mode].param2 = ALGO_PARAMS[mode].param2.value;
    }
  }

  loadSettingsFromURL();
  toggleConditionalFields();
  renderAlgorithmList();
  updateAdvancedPrepBadge();

  // Try to load any saved image from IndexedDB on page load
  getSavedImageFromDB((err, savedBlob) => {
    if (err) {
      console.error("Error reading from IndexedDB:", err);
      return;
    }
    if (savedBlob) {
      executeUpload(savedBlob);
    }
  });
}

// ==========================================================================
// UI ENHANCEMENTS: ALGORITHM BROWSER, ADVANCED PREP BADGE, DOCK, HELP MODAL
// ==========================================================================
let algoActiveCategory = 'all';
let algoSearchQuery = '';

function syncAlgorithmPresetsUI() {
  const selectEl = document.getElementById('color-mode-select');
  if (!selectEl) return;
  const currentVal = selectEl.value;
  let matchedPreset = false;

  document.querySelectorAll('#algo-presets .preset-btn').forEach(btn => {
    const isMatch = btn.getAttribute('data-preset') === currentVal;
    btn.classList.toggle('active', isMatch);
    btn.setAttribute('aria-checked', isMatch ? 'true' : 'false');
    if (isMatch) matchedPreset = true;
  });

  const customPill = document.getElementById('algo-custom-pill');
  if (customPill) {
    if (!matchedPreset && currentVal) {
      const selectedOpt = selectEl.options[selectEl.selectedIndex];
      const displayLabel = selectedOpt ? selectedOpt.textContent.trim() : currentVal;
      customPill.textContent = displayLabel;
      customPill.title = displayLabel;
      customPill.classList.remove('hidden');
    } else {
      customPill.textContent = '';
      customPill.classList.add('hidden');
    }
  }
}

function initAlgorithmBrowser() {
  const searchInput = document.getElementById('algo-search-input');
  const catTabs = document.querySelectorAll('.algo-cat-btn');
  const selectEl = document.getElementById('color-mode-select');
  const moreDetails = document.getElementById('algo-more-details');

  document.querySelectorAll('#algo-presets .preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-preset');
      if (val && selectEl) {
        if (selectEl.value !== val) {
          selectEl.value = val;
          selectEl.dispatchEvent(new Event('change', { bubbles: true }));
        }
        if (moreDetails) moreDetails.open = false;
        renderAlgorithmList();
      }
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      algoSearchQuery = (e.target.value || '').trim().toLowerCase();
      renderAlgorithmList();
    });
  }

  catTabs.forEach(btn => {
    btn.addEventListener('click', () => {
      algoActiveCategory = btn.getAttribute('data-cat') || 'all';
      catTabs.forEach(b => b.classList.toggle('active', b === btn));
      renderAlgorithmList();
    });
  });

  renderAlgorithmList();
}

function renderAlgorithmList() {
  syncAlgorithmPresetsUI();

  const listEl = document.getElementById('algo-list');
  const selectEl = document.getElementById('color-mode-select');
  if (!listEl || !selectEl) return;

  const currentVal = selectEl.value;
  const optgroups = selectEl.querySelectorAll('optgroup');
  const items = [];

  optgroups.forEach(og => {
    const rawCat = og.getAttribute('data-cat-key') || og.getAttribute('label');
    if (!og.getAttribute('data-cat-key')) {
      og.setAttribute('data-cat-key', rawCat);
    }
    const catKey = og.getAttribute('data-cat-key');
    if (algoActiveCategory !== 'all' && catKey !== algoActiveCategory) return;

    og.querySelectorAll('option').forEach(opt => {
      const label = opt.textContent.trim();
      const val = opt.value;
      if (algoSearchQuery && !label.toLowerCase().includes(algoSearchQuery) && !val.toLowerCase().includes(algoSearchQuery)) {
        return;
      }
      items.push({ val, label });
    });
  });

  if (items.length === 0) {
    listEl.innerHTML = `<div class="algo-empty">${currentLanguage === 'pl' ? 'Brak pasujących algorytmów' : 'No matching algorithms'}</div>`;
    return;
  }

  listEl.innerHTML = items.map(item => {
    const isActive = item.val === currentVal;
    const safeVal = item.val.replace(/"/g, '&quot;');
    return `<button type="button" class="algo-option-btn ${isActive ? 'active' : ''}" role="option" aria-selected="${isActive}" data-algo-val="${safeVal}"><span>${item.label}</span></button>`;
  }).join('');

  listEl.querySelectorAll('.algo-option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-algo-val');
      if (val && selectEl.value !== val) {
        selectEl.value = val;
        selectEl.dispatchEvent(new Event('change', { bubbles: true }));
      }
      renderAlgorithmList();
    });
  });
}

function updateAdvancedPrepBadge() {
  const badge = document.getElementById('advanced-prep-badge');
  if (!badge) return;
  let activeCount = 0;
  if (brightnessSlider && parseInt(brightnessSlider.value) !== 0) activeCount++;
  if (contrastSlider && parseInt(contrastSlider.value) !== 0) activeCount++;
  if (strayStitchCheckbox && strayStitchCheckbox.checked) activeCount++;
  if (rowColorLimitCheckbox && rowColorLimitCheckbox.checked) activeCount++;
  if (histEqCheckbox && histEqCheckbox.checked) activeCount++;
  if (smoothingSlider && parseInt(smoothingSlider.value) > 0) activeCount++;
  if (bilateralSlider && parseInt(bilateralSlider.value) > 0) activeCount++;
  if (kuwaharaSlider && parseInt(kuwaharaSlider.value) > 0) activeCount++;
  if (morphCleanupSelect && morphCleanupSelect.value !== 'none') activeCount++;
  if (colorDistanceSelect && colorDistanceSelect.value !== 'CIEDE2000') activeCount++;

  if (activeCount > 0) {
    badge.textContent = String(activeCount);
    badge.classList.remove('hidden');
  } else {
    badge.classList.add('hidden');
  }
}

function initWorkspaceDock() {
  const dock = document.getElementById('workspace-dock');
  const dockHeader = document.getElementById('dock-header');
  const toggleBtn = document.getElementById('btn-toggle-dock');
  const dockTabs = document.querySelectorAll('.dock-tab');
  const dockPanels = {
    yarn: document.getElementById('dock-panel-yarn'),
    instructions: document.getElementById('dock-panel-instructions')
  };

  if (!dock) return;

  const setDockOpen = (open) => {
    dock.classList.toggle('collapsed', !open);
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggleBtn.title = open ? 'Collapse panel' : 'Expand panel';
    }
    requestAnimationFrame(() => windowResized());
  };

  const selectDockTab = (tabName) => {
    dockTabs.forEach(t => {
      const active = t.getAttribute('data-dock-tab') === tabName;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    Object.keys(dockPanels).forEach(k => {
      if (dockPanels[k]) dockPanels[k].classList.toggle('active', k === tabName);
    });
    if (dock.classList.contains('collapsed')) {
      setDockOpen(true);
    }
  };

  dockTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.stopPropagation();
      selectDockTab(tab.getAttribute('data-dock-tab'));
    });
  });

  if (toggleBtn) {
    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setDockOpen(dock.classList.contains('collapsed'));
    });
  }

  if (dockHeader) {
    dockHeader.addEventListener('click', () => {
      setDockOpen(dock.classList.contains('collapsed'));
    });
  }
}

function initHelpModal() {
  const helpModal = document.getElementById('help-modal');
  const closeBtn = document.getElementById('btn-close-modal');
  const triggers = [
    document.getElementById('btn-help'),
    document.getElementById('btn-help-header'),
    document.getElementById('btn-help-mobile')
  ].filter(Boolean);

  if (!helpModal || !closeBtn) return;

  const openModal = () => {
    helpModal.classList.remove('hidden');
    helpModal.offsetHeight;
    helpModal.classList.add('show');
  };

  const closeModal = () => {
    helpModal.classList.remove('show');
    setTimeout(() => {
      if (!helpModal.classList.contains('show')) helpModal.classList.add('hidden');
    }, 220);
  };

  helpModal.querySelectorAll('.help-tab-btn').forEach(tabBtn => {
    tabBtn.addEventListener('click', () => {
      const target = tabBtn.getAttribute('data-help-tab');
      helpModal.querySelectorAll('.help-tab-btn').forEach(b => {
        const on = b === tabBtn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      helpModal.querySelectorAll('.help-panel').forEach(panel => {
        panel.classList.toggle('hidden', panel.id !== `help-panel-${target}`);
      });
    });
  });

  triggers.forEach(btn => btn.addEventListener('click', openModal));
  closeBtn.addEventListener('click', closeModal);
  helpModal.addEventListener('click', (e) => {
    if (e.target === helpModal) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !helpModal.classList.contains('hidden')) {
      closeModal();
      return;
    }
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === '?') {
      e.preventDefault();
      if (helpModal.classList.contains('hidden')) openModal();
      else closeModal();
    }
  });
}

function draw() {
  if (!processedImg) {
    clear();
    return;
  }

  // Clear background with white to match the workspace canvas board
  background(255); 

  if (processedImg) {
    let params = getGridParams();

    let adjustedGrid = [];
    if (symbolsCheckbox.checked) {
      adjustedGrid = getAdjustedSymbols();
    }

    // Render the stitches as a single scaled image (extremely fast!)
    push();
    if (viewMode === 'original' && img) {
      image(img, params.offsetX, params.offsetY, processedImg.width * params.cellSizeX, processedImg.height * params.cellSizeY);
    } else {
      noSmooth();
      image(processedImg, params.offsetX, params.offsetY, processedImg.width * params.cellSizeX, processedImg.height * params.cellSizeY);
    }
    pop();

    // Render grid lines if enabled (much faster than individual cell borders)
    if (viewMode !== 'original' && gridCheckbox.checked) {
      stroke(185, 178, 168); // Soft warm grey stitch outlines
      strokeWeight(0.5);
      
      // Vertical lines
      for (let x = 0; x <= processedImg.width; x++) {
        let lx = params.offsetX + x * params.cellSizeX;
        line(lx, params.offsetY, lx, params.offsetY + processedImg.height * params.cellSizeY);
      }
      
      // Horizontal lines
      for (let y = 0; y <= processedImg.height; y++) {
        let ly = params.offsetY + y * params.cellSizeY;
        line(params.offsetX, ly, params.offsetX + processedImg.width * params.cellSizeX, ly);
      }
    }

    // Render symbols if enabled and cell size is readable
    if (viewMode !== 'original' && symbolsCheckbox.checked && adjustedGrid && params.cellSizeY >= 3 && params.cellSizeX >= 3) {
      processedImg.loadPixels();
      for (let y = 0; y < processedImg.height; y++) {
        if (!adjustedGrid[y]) continue;
        for (let x = 0; x < processedImg.width; x++) {
          let symbol = adjustedGrid[y][x] || 'none';
          if (symbol !== 'none') {
            let cx = params.offsetX + x * params.cellSizeX;
            let cy = params.offsetY + y * params.cellSizeY;
            let idx = (x + y * processedImg.width) * 4;
            let r = processedImg.pixels[idx];
            let g = processedImg.pixels[idx+1];
            let b = processedImg.pixels[idx+2];
            drawStitchSymbol(symbol, cx, cy, params.cellSizeX, params.cellSizeY, r, g, b);
          }
        }
      }
    }


    // Render Fair Isle float warnings if enabled
    if (viewMode !== 'original' && typeof drawFloatWarnings === 'function') {
      drawFloatWarnings(params);
    }

  } else {
    fill(113, 113, 122); // zinc-500 muted text
    noStroke();
    text(APP_STRINGS.CANVAS_EMPTY, width / 2, height / 2);
  }
  
  noLoop(); 
}

function drawStitchSymbol(symbol, cx, cy, szX, szY, r, g, b) {
  push();
  
  // Calculate contrast color: light background -> charcoal symbol; dark background -> white symbol
  let luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  let symbolColor = luminance < 128 ? color(255) : color(44, 53, 49);
  
  stroke(symbolColor);
  fill(symbolColor);
  
  let centerX = cx + szX / 2;
  let centerY = cy + szY / 2;
  let sz = min(szX, szY);
  
  if (symbol === 'purl') {
    // Solid dot in center
    noStroke();
    ellipse(centerX, centerY, Math.max(1.5, sz * 0.22), Math.max(1.5, sz * 0.22));
  } 
  else if (symbol === 'yo') {
    // Open circle in center
    noFill();
    strokeWeight(Math.max(1, sz * 0.08));
    ellipse(centerX, centerY, Math.max(2.5, sz * 0.45), Math.max(2.5, sz * 0.45));
  } 
  else if (symbol === 'k2tog') {
    // Diagonal right-leaning line (bottom-left to top-right)
    noFill();
    strokeWeight(Math.max(1, sz * 0.08));
    let padX = szX * 0.25;
    let padY = szY * 0.25;
    line(cx + padX, cy + szY - padY, cx + szX - padX, cy + padY);
  } 
  else if (symbol === 'ssk') {
    // Diagonal left-leaning line (top-left to bottom-right)
    noFill();
    strokeWeight(Math.max(1, sz * 0.08));
    let padX = szX * 0.25;
    let padY = szY * 0.25;
    line(cx + padX, cy + padY, cx + szX - padX, cy + szY - padY);
  }
  
  pop();
}

function getAdjustedSymbols() {
  if (!processedImg) return [];


  let cols = processedImg.width;
  let rows = processedImg.height;
  let grid = [];
  
  processedImg.loadPixels();
  
  // Step 1: Build the base symbol grid from color pixels
  for (let y = 0; y < rows; y++) {
    let row = [];
    for (let x = 0; x < cols; x++) {
      let idx = (x + y * cols) * 4;
      let r = processedImg.pixels[idx];
      let g = processedImg.pixels[idx+1];
      let b = processedImg.pixels[idx+2];
      let hex = rgbToHex(r, g, b);
      let cellKey = `${x},${y}`;
      let baseSymbol = symbolMap[cellKey] || symbolMap[hex] || 'none';
      row.push(baseSymbol);
    }
    grid.push(row);
  }
  
  // Helpers
  let isDecrease = (sym) => sym === 'k2tog' || sym === 'ssk';
  let isLace = (sym) => sym === 'yo' || isDecrease(sym);
  let isKnitPurl = (sym) => sym === 'none' || sym === 'purl';

  // Step 2: Apply the knitting lace adjustment rules row-by-row
  for (let y = 0; y < rows; y++) {
    let row = grid[y];
    let N = row.length;
    let paired = new Uint8Array(N);
    
    // Pass 1: Resolve adjacent YOs by converting the second one to k2tog to form a valid pair
    for (let x = 0; x < N - 1; x++) {
      if (row[x] === 'yo' && row[x + 1] === 'yo') {
        row[x + 1] = 'k2tog';
        paired[x] = 1;
        paired[x + 1] = 1;
        x++; // Skip checking the newly converted decrease
      }
    }
    
    // Pass 2a: Mark already existing valid pairs
    for (let x = 0; x < N - 1; x++) {
      if (!paired[x] && !paired[x + 1]) {
        let s1 = row[x];
        let s2 = row[x + 1];
        
        let isYoDec = (s1 === 'yo' && isDecrease(s2));
        let isDecYo = (isDecrease(s1) && s2 === 'yo');
        
        if (isYoDec || isDecYo) {
          paired[x] = 1;
          paired[x + 1] = 1;
          x++; // Skip checking the second item of the pair
        }
      }
    }
    
    // Pass 2b: Pair up unpaired decreases and yarnovers by converting adjacent Knit/Purl cells
    for (let x = 0; x < N; x++) {
      if (!paired[x] && isLace(row[x])) {
        let sym = row[x];
        if (sym === 'yo') {
          // Needs a decrease adjacent to it. Prefer converting right neighbor, then left.
          if (x + 1 < N && !paired[x + 1] && isKnitPurl(row[x + 1])) {
            row[x + 1] = 'k2tog';
            paired[x] = 1;
            paired[x + 1] = 1;
          } else if (x - 1 >= 0 && !paired[x - 1] && isKnitPurl(row[x - 1])) {
            row[x - 1] = 'ssk';
            paired[x] = 1;
            paired[x - 1] = 1;
          }
        } else if (isDecrease(sym)) {
          // Needs a YO adjacent to it. Prefer converting right neighbor, then left.
          if (x + 1 < N && !paired[x + 1] && isKnitPurl(row[x + 1])) {
            row[x + 1] = 'yo';
            paired[x] = 1;
            paired[x + 1] = 1;
          } else if (x - 1 >= 0 && !paired[x - 1] && isKnitPurl(row[x - 1])) {
            row[x - 1] = 'yo';
            paired[x] = 1;
            paired[x - 1] = 1;
          }
        }
      }
    }
    
    // Pass 3: Final cleanup - revert any still unpaired lace symbols to 'none'
    for (let x = 0; x < N; x++) {
      if (isLace(row[x]) && !paired[x]) {
        row[x] = 'none';
      }
    }
  }
  
  return grid;
}

function windowResized() {
  let viewportFrameEl = document.getElementById('viewport-frame');
  if (!viewportFrameEl) return;
  let availW = Math.max(240, viewportFrameEl.clientWidth - 36);
  let availH = Math.max(220, viewportFrameEl.clientHeight - 36);
  let canvasWidth = Math.min(availW, 960);
  let canvasHeight = Math.min(availH, Math.round(canvasWidth * 0.75));
  if (canvasHeight < 220) canvasHeight = 220;
  resizeCanvas(canvasWidth, canvasHeight);

  // Update zoom baselines and scale
  baseCanvasWidth = canvasWidth;
  baseCanvasHeight = canvasHeight;
  if (typeof updateZoom === 'function') {
    updateZoom();
  }

  loop();
}




function getGridParams() {
  if (!processedImg) return null;
  let aspect = (typeof getStitchAspectRatio === 'function')
    ? getStitchAspectRatio()
    : ((stitchAspectSelect && parseFloat(stitchAspectSelect.value)) || 1.0);
  let cellW = width / (processedImg.width * aspect);
  let cellH = height / processedImg.height;
  let cellSize = min(cellW, cellH) * 0.88; 
  let cellSizeX = cellSize * aspect;
  let cellSizeY = cellSize;
  let offsetX = (width - processedImg.width * cellSizeX) / 2;
  let offsetY = (height - processedImg.height * cellSizeY) / 2;
  return { cellSize, cellSizeX, cellSizeY, offsetX, offsetY };
}



// ==========================================================================
// WARN AND CONFIRM REGENERATION INTERCEPTORS
// ==========================================================================

function cacheCurrentSettings() {
  currentSettings = {
    width: parseInt(widthInputVal.value),
    color1: yarnColor1.value,
    color2: yarnColor2.value,
    mode: colorModeSelect.value,
    levels: parseInt(colorLevelsInput.value),
    brightness: parseInt(brightnessInputVal.value),
    contrast: parseInt(contrastInputVal.value),
    smoothing: parseInt(smoothingInputVal.value),
    paletteSize: parseInt(paletteSizeInput.value),
    yarnColors: yarnPickers.map(p => p.value),
    kuwahara: parseInt(kuwaharaSlider.value),
    colorDistance: colorDistanceSelect.value,

    bayerSize: bayerMatrixSelect ? parseInt(bayerMatrixSelect.value) : 4,
    cleanStrays: strayStitchCheckbox ? strayStitchCheckbox.checked : false,
    histEq: histEqCheckbox ? histEqCheckbox.checked : false,
    bilateral: bilateralSlider ? parseInt(bilateralSlider.value) : 0,
    morphCleanup: morphCleanupSelect ? morphCleanupSelect.value : 'none',
    rowColorLimit: rowColorLimitCheckbox ? rowColorLimitCheckbox.checked : false,
    rowColorMax: rowColorLimitInput ? parseInt(rowColorLimitInput.value) : 2,
    algoParam1: algoParamVal1 ? parseFloat(algoParamVal1.value) : null,
    algoParam2: algoParamVal2 ? parseFloat(algoParamVal2.value) : null
  };
}

function handleSettingChange(inputEl, value, propertyName) {
  applySettingValue(propertyName, value);
  updateURLParams();
  generateChart();
}

function updateURLParams() {
  let params = new URLSearchParams();

  // Basic settings
  if (widthInputVal) {
    let val = parseInt(widthInputVal.value);
    if (val !== DEFAULTS.OUTPUT_WIDTH) params.set('width', val);
  }
  if (colorModeSelect) {
    let val = colorModeSelect.value;
    if (val !== 'original') params.set('mode', val);
  }
  if (colorLevelsInput) {
    let val = parseInt(colorLevelsInput.value);
    if (val !== 4) params.set('levels', val);
  }
  if (brightnessInputVal) {
    let val = parseInt(brightnessInputVal.value);
    if (val !== 0) params.set('brightness', val);
  }
  if (contrastInputVal) {
    let val = parseInt(contrastInputVal.value);
    if (val !== 0) params.set('contrast', val);
  }
  if (smoothingInputVal) {
    let val = parseInt(smoothingInputVal.value);
    if (val !== 0) params.set('smoothing', val);
  }
  if (paletteSizeInput) {
    let val = parseInt(paletteSizeInput.value);
    if (val !== DEFAULTS.PALETTE_SIZE) params.set('paletteSize', val);
  }
  if (yarnColor1) {
    let val = yarnColor1.value;
    if (val.toLowerCase() !== '#ffffff') params.set('color1', val.replace('#', ''));
  }
  if (yarnColor2) {
    let val = yarnColor2.value;
    if (val.toLowerCase() !== '#000000') params.set('color2', val.replace('#', ''));
  }
  if (kuwaharaSlider) {
    let val = parseInt(kuwaharaSlider.value);
    if (val !== 0) params.set('kuwahara', val);
  }
  if (colorDistanceSelect) {
    let val = colorDistanceSelect.value;
    if (val !== 'CIEDE2000') params.set('colorDistance', val);
  }
  if (bayerMatrixSelect) {
    let val = parseInt(bayerMatrixSelect.value);
    if (val !== 4) params.set('bayerSize', val);
  }

  // Checkboxes (advanced options)
  if (strayStitchCheckbox) {
    let val = strayStitchCheckbox.checked;
    if (val !== false) params.set('cleanStrays', '1');
  }
  if (histEqCheckbox) {
    let val = histEqCheckbox.checked;
    if (val !== false) params.set('histEq', '1');
  }
  if (bilateralSlider) {
    let val = parseInt(bilateralSlider.value);
    if (val !== 0) params.set('bilateral', val);
  }
  if (morphCleanupSelect) {
    let val = morphCleanupSelect.value;
    if (val !== 'none') params.set('morphCleanup', val);
  }
  if (rowColorLimitCheckbox) {
    let val = rowColorLimitCheckbox.checked;
    if (val !== false) params.set('rowColorLimit', '1');
  }
  if (rowColorLimitInput) {
    let val = parseInt(rowColorLimitInput.value);
    if (val !== 2) params.set('rowColorMax', val);
  }

  // Algo parameters
  let mode = colorModeSelect ? colorModeSelect.value : '';
  if (algoParamVal1 && ALGO_PARAMS[mode] && ALGO_PARAMS[mode].param1) {
    let val = parseFloat(algoParamVal1.value);
    let def = ALGO_DEFAULTS[mode] ? ALGO_DEFAULTS[mode].param1 : undefined;
    if (val !== def) params.set('algoParam1', val);
  }
  if (algoParamVal2 && ALGO_PARAMS[mode] && ALGO_PARAMS[mode].param2) {
    let val = parseFloat(algoParamVal2.value);
    let def = ALGO_DEFAULTS[mode] ? ALGO_DEFAULTS[mode].param2 : undefined;
    if (val !== def) params.set('algoParam2', val);
  }

  // Yarn Colors
  if (yarnPickers && yarnPickers.length > 0) {
    let activeColorsCount = paletteSizeInput ? parseInt(paletteSizeInput.value) : yarnPickers.length;
    for (let i = 0; i < activeColorsCount; i++) {
      if (yarnPickers[i]) {
        let val = yarnPickers[i].value;
        let def = DEFAULTS.YARN_COLORS[i];
        if (val.toLowerCase() !== def.toLowerCase()) {
          params.set(`yarnColor${i}`, val.replace('#', ''));
        }
      }
    }
  }

  // Yarn Gauge Calculator
  if (calcStitchLengthInput) {
    let val = parseFloat(calcStitchLengthInput.value);
    if (val !== 3.0) params.set('stitchLength', val);
  }
  if (calcSkeinLengthInput) {
    let val = parseFloat(calcSkeinLengthInput.value);
    if (val !== 200.0) params.set('skeinLength', val);
  }

  // Display Settings
  if (gridCheckbox) {
    let val = gridCheckbox.checked;
    if (val !== DEFAULTS.GRID_ENABLED) params.set('showOutlines', val ? '1' : '0');
  }
  if (symbolsCheckbox) {
    let val = symbolsCheckbox.checked;
    if (val !== false) params.set('showSymbols', '1');
  }
  if (stitchAspectSelect) {
    let val = parseFloat(stitchAspectSelect.value);
    if (val !== 1.0) params.set('aspect', val);
  }
  if (knittingMethodSelect) {
    let val = knittingMethodSelect.value;
    if (val !== 'flat') params.set('knittingMethod', val);
  }

  // PDF Export Toggles
  let patternTitleEl = document.getElementById('pdf-pattern-title');
  if (patternTitleEl) {
    let val = patternTitleEl.value;
    if (val !== 'My Knitting Project') params.set('pdfTitle', val);
  }

  let includeYarnEl = document.getElementById('pdf-include-yarn');
  if (includeYarnEl) {
    let val = includeYarnEl.checked;
    if (val !== true) params.set('pdfYarn', '0');
  }

  let includeInstructionsEl = document.getElementById('pdf-include-instructions');
  if (includeInstructionsEl) {
    let val = includeInstructionsEl.checked;
    if (val !== false) params.set('pdfInstructions', '1');
  }

  // Preserve embedded studio mode flag if active
  if (document.documentElement.getAttribute('data-embed') === 'true') {
    params.set('embed', '1');
  }

  // Replace URL
  let paramStr = params.toString();
  let newUrl = window.location.pathname + (paramStr ? '?' + paramStr : '');
  window.history.replaceState({ path: newUrl }, '', newUrl);
}

function loadSettingsFromURL() {
  let params = new URLSearchParams(window.location.search);
  if (params.toString() === '') return; // No params to load

  // Load basic parameters
  if (params.has('width')) applySettingValue('width', parseInt(params.get('width')));
  if (params.has('mode')) {
    applySettingValue('mode', params.get('mode'));
  }
  if (params.has('levels')) applySettingValue('levels', parseInt(params.get('levels')));
  if (params.has('brightness')) applySettingValue('brightness', parseInt(params.get('brightness')));
  if (params.has('contrast')) applySettingValue('contrast', parseInt(params.get('contrast')));
  if (params.has('smoothing')) applySettingValue('smoothing', parseInt(params.get('smoothing')));
  if (params.has('paletteSize')) {
    applySettingValue('paletteSize', parseInt(params.get('paletteSize')));
  }
  if (params.has('kuwahara')) applySettingValue('kuwahara', parseInt(params.get('kuwahara')));
  if (params.has('colorDistance')) applySettingValue('colorDistance', params.get('colorDistance'));
  if (params.has('bayerSize')) applySettingValue('bayerSize', parseInt(params.get('bayerSize')));

  // Checkboxes
  if (params.has('cleanStrays')) applySettingValue('cleanStrays', params.get('cleanStrays') === '1');
  if (params.has('histEq')) applySettingValue('histEq', params.get('histEq') === '1');
  if (params.has('bilateral')) applySettingValue('bilateral', parseInt(params.get('bilateral')));
  if (params.has('morphCleanup')) applySettingValue('morphCleanup', params.get('morphCleanup'));
  if (params.has('rowColorLimit')) applySettingValue('rowColorLimit', params.get('rowColorLimit') === '1');
  if (params.has('rowColorMax')) applySettingValue('rowColorMax', parseInt(params.get('rowColorMax')));

  // Run toggleConditionalFields so mode layouts are configured before setting parameter inputs
  toggleConditionalFields();

  // Algo parameters
  if (params.has('algoParam1')) applySettingValue('algoParam1', parseFloat(params.get('algoParam1')));
  if (params.has('algoParam2')) applySettingValue('algoParam2', parseFloat(params.get('algoParam2')));

  // Yarn Colors
  for (let i = 0; i < 8; i++) {
    let paramKey = `yarnColor${i}`;
    if (params.has(paramKey)) {
      let hexValue = params.get(paramKey);
      if (!hexValue.startsWith('#')) hexValue = '#' + hexValue;
      applySettingValue(paramKey, hexValue);
    }
  }
  
  if (params.has('color1')) {
    let hexValue = params.get('color1');
    if (!hexValue.startsWith('#')) hexValue = '#' + hexValue;
    applySettingValue('color1', hexValue);
  }
  if (params.has('color2')) {
    let hexValue = params.get('color2');
    if (!hexValue.startsWith('#')) hexValue = '#' + hexValue;
    applySettingValue('color2', hexValue);
  }

  // Yarn Gauge Calculator
  if (params.has('stitchLength') && calcStitchLengthInput) {
    calcStitchLengthInput.value = parseFloat(params.get('stitchLength'));
  }
  if (params.has('skeinLength') && calcSkeinLengthInput) {
    calcSkeinLengthInput.value = parseFloat(params.get('skeinLength'));
  }

  // Display Settings
  if (params.has('showOutlines') && gridCheckbox) {
    gridCheckbox.checked = params.get('showOutlines') === '1';
  }
  if (params.has('showSymbols') && symbolsCheckbox) {
    symbolsCheckbox.checked = params.get('showSymbols') === '1';
  }
  if (params.has('aspect') && stitchAspectSelect) {
    stitchAspectSelect.value = params.get('aspect');
  }
  if (params.has('knittingMethod') && knittingMethodSelect) {
    knittingMethodSelect.value = params.get('knittingMethod');
  }

  // PDF Export Toggles
  let patternTitleEl = document.getElementById('pdf-pattern-title');
  if (params.has('pdfTitle') && patternTitleEl) {
    patternTitleEl.value = params.get('pdfTitle');
  }
  let includeYarnEl = document.getElementById('pdf-include-yarn');
  if (params.has('pdfYarn') && includeYarnEl) {
    includeYarnEl.checked = params.get('pdfYarn') === '1';
  }
  let includeInstructionsEl = document.getElementById('pdf-include-instructions');
  if (params.has('pdfInstructions') && includeInstructionsEl) {
    includeInstructionsEl.checked = params.get('pdfInstructions') === '1';
  }
}

function applySettingValue(propertyName, value) {
  if (propertyName === 'width') {
    widthInputVal.value = value;
    widthSlider.value = value;
  } else if (propertyName === 'color1') {
    yarnColor1.value = value;
    yarnColor1Hex.textContent = value.toUpperCase();
  } else if (propertyName === 'color2') {
    yarnColor2.value = value;
    yarnColor2Hex.textContent = value.toUpperCase();
  } else if (propertyName === 'mode') {
    colorModeSelect.value = value;
    toggleConditionalFields();
    renderAlgorithmList();
  } else if (propertyName === 'levels') {
    colorLevelsInput.value = value;
  } else if (propertyName === 'brightness') {
    brightnessInputVal.value = value;
    brightnessSlider.value = value;
  } else if (propertyName === 'contrast') {
    contrastInputVal.value = value;
    contrastSlider.value = value;
  } else if (propertyName === 'smoothing') {
    smoothingInputVal.value = value;
    smoothingSlider.value = value;
  } else if (propertyName === 'paletteSize') {
    paletteSizeInput.value = value;
    updateVisiblePalettePickers();
  } else if (propertyName.startsWith('yarnColor')) {
    let index = parseInt(propertyName.replace('yarnColor', ''));
    yarnPickers[index].value = value;
    yarnPickerHexes[index].textContent = value.toUpperCase();
  } else if (propertyName === 'kuwahara') {
    kuwaharaSlider.value = value;
    kuwaharaVal.value = value;
  } else if (propertyName === 'colorDistance') {
    colorDistanceSelect.value = value;

  } else if (propertyName === 'bayerSize') {
    if (bayerMatrixSelect) bayerMatrixSelect.value = value;
  } else if (propertyName === 'cleanStrays') {
    if (strayStitchCheckbox) strayStitchCheckbox.checked = value;
  } else if (propertyName === 'histEq') {
    if (histEqCheckbox) histEqCheckbox.checked = value;
  } else if (propertyName === 'bilateral') {
    if (bilateralSlider) { bilateralSlider.value = value; bilateralVal.value = value; }
  } else if (propertyName === 'morphCleanup') {
    if (morphCleanupSelect) morphCleanupSelect.value = value;
  } else if (propertyName === 'rowColorLimit') {
    if (rowColorLimitCheckbox) rowColorLimitCheckbox.checked = value;
  } else if (propertyName === 'rowColorMax') {
    if (rowColorLimitInput) rowColorLimitInput.value = value;
  } else if (propertyName === 'algoParam1') {
    let mode = colorModeSelect.value;
    if (ALGO_PARAMS[mode] && ALGO_PARAMS[mode].param1) {
      ALGO_PARAMS[mode].param1.value = value;
      if (algoParamVal1) algoParamVal1.value = value;
      if (algoParamSlider1) algoParamSlider1.value = value;
    }
  } else if (propertyName === 'algoParam2') {
    let mode = colorModeSelect.value;
    if (ALGO_PARAMS[mode] && ALGO_PARAMS[mode].param2) {
      ALGO_PARAMS[mode].param2.value = value;
      if (algoParamVal2) algoParamVal2.value = value;
      if (algoParamSlider2) algoParamSlider2.value = value;
    }
  }
  updateAdvancedPrepBadge();
}



function handleResetClick() {
  resetApp();
}

// ==========================================================================
// UPLOADER LOGIC
// ==========================================================================

function dataURLtoBlob(dataurl) {
  let arr = dataurl.split(',');
  let mimeMatch = arr[0].match(/:(.*?);/);
  let mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  let bstr = atob(arr[1]);
  let n = bstr.length;
  let u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

function isBase64(str) {
  if (typeof str !== 'string') return false;
  let cleaned = str.trim().replace(/\s/g, '');
  let regex = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
  if (!regex.test(cleaned)) return false;
  try {
    return btoa(atob(cleaned)) === cleaned;
  } catch (err) {
    return false;
  }
}

function processUploadedFile(file) {
  // Check if file is a base64 data URL or raw base64 string
  if (typeof file === 'string') {
    if (file.startsWith('data:')) {
      try {
        let blob = dataURLtoBlob(file);
        let mime = blob.type || 'image/jpeg';
        let ext = mime.split('/')[1] || 'jpg';
        file = new File([blob], "uploaded_image." + ext, { type: mime });
      } catch (e) {
        console.error("Failed to parse base64 data URL:", e);
        alert(APP_STRINGS.ALERT_INVALID_BASE64);
        return;
      }
    } else if (isBase64(file)) {
      try {
        let binary = atob(file.trim().replace(/\s/g, ''));
        let array = [];
        for (let i = 0; i < binary.length; i++) {
          array.push(binary.charCodeAt(i));
        }
        let blob = new Blob([new Uint8Array(array)], { type: 'image/jpeg' });
        file = new File([blob], "uploaded_image.jpg", { type: 'image/jpeg' });
      } catch (e) {
        console.error("Failed to parse raw base64 string:", e);
        alert(APP_STRINGS.ALERT_INVALID_BASE64);
        return;
      }
    } else {
      alert(APP_STRINGS.ALERT_INVALID_FORMAT);
      return;
    }
  }

  let isImage = file.type && file.type.startsWith('image/');
  let isHeic = file.name && (file.name.toLowerCase().endsWith('.heic') || file.name.toLowerCase().endsWith('.heif'));
  
  if (isImage || isHeic) {
    if (isHeic) {
      convertHeicAndUpload(file);
    } else {
      executeUpload(file);
    }
  } else {
    alert(APP_STRINGS.ALERT_WRONG_TYPE);
  }
}

function convertHeicAndUpload(file) {
  showLoader();
  
  if (typeof HeicTo === 'undefined') {
    alert(APP_STRINGS.ALERT_HEIC_NOT_LOADED);
    hideLoader();
    return;
  }
  
  // Explicitly wrap in image/heic blob if type is missing or generic
  let heicBlob = file;
  if (!file.type || file.type === "application/octet-stream" || file.type === "") {
    heicBlob = new Blob([file], { type: "image/heic" });
  }
  
  HeicTo({
    blob: heicBlob,
    type: "image/jpeg",
    quality: 0.8
  })
  .then((conversionResult) => {
    let blob = Array.isArray(conversionResult) ? conversionResult[0] : conversionResult;
    let newFilename = file.name ? (file.name.substring(0, file.name.lastIndexOf('.')) + '.jpg') : 'converted.jpg';
    let convertedFile = new File([blob], newFilename, { type: 'image/jpeg' });
    
    hideLoader();
    executeUpload(convertedFile);
  })
  .catch((error) => {
    console.error("HEIC conversion failed:", error);
    hideLoader();
    alert(APP_STRINGS.ALERT_HEIC_FAILED);
  });
}

function executeUpload(file) {
  // Save image to IndexedDB to persist it across refreshes
  saveImageToDB(file, (err) => {
    if (err) console.error("Error saving image to IndexedDB:", err);
  });

  let reader = new FileReader();
  reader.onload = (e) => {
    loadImage(e.target.result, (loadedImg) => {
      // Downscale image if too large (e.g. max 1000px) to prevent memory & processing lag
      let maxDim = 1000;
      if (loadedImg.width > maxDim || loadedImg.height > maxDim) {
        let scale = maxDim / Math.max(loadedImg.width, loadedImg.height);
        let w = Math.round(loadedImg.width * scale);
        let h = Math.round(loadedImg.height * scale);
        let temp = createImage(w, h);
        temp.copy(loadedImg, 0, 0, loadedImg.width, loadedImg.height, 0, 0, w, h);
        loadedImg = temp;
      }

      img = loadedImg;
      
      processedImg = null;
      
      // Populate Thumbnail details
      document.getElementById('thumbnail-img').src = e.target.result;
      document.getElementById('status-filename').textContent = file.name || (currentLanguage === 'pl' ? 'zapisany_obraz.png' : 'saved_image.png');
      document.getElementById('status-filesize').textContent = formatBytes(file.size);
      
      updateStepCardsState(true);
      generateChart();
    }, (err) => {
      console.error("Image loading error", err);
      alert(APP_STRINGS.ALERT_LOAD_FAILED);
    });
  };
  reader.onerror = (err) => {
    console.error("FileReader error", err);
  };
  reader.readAsDataURL(file);
}

function executeRemoveImage() {
  img = null;
  updateStepCardsState(false);
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  let k = 1024;
  let sizes = ['Bytes', 'KB', 'MB'];
  let i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}




// [NOTE: Image processing filters moved to filters.js]

// ==========================================================================
// CHART GENERATOR ENGINE
// ==========================================================================

function generateChart() {
  if (!img) {
    alert(APP_STRINGS.ALERT_NO_IMAGE);
    return;
  }

  let targetW = parseInt(widthInputVal.value);
  if (isNaN(targetW) || targetW < 10) {
    alert(APP_STRINGS.ALERT_BAD_WIDTH);
    return;
  }

  showLoader();

  setTimeout(() => {


    let ratio = img.height / img.width;
    let targetH = Math.floor(targetW * ratio);

    processedImg = createImage(targetW, targetH);
    processedImg.copy(img, 0, 0, img.width, img.height, 0, 0, targetW, targetH);
    processedImg.loadPixels();

    // Apply Brightness & Contrast pre-processing
    let brightness = parseInt(brightnessInputVal.value) || 0;
    let contrast = parseInt(contrastInputVal.value) || 0;
    applyBrightnessContrast(processedImg, brightness, contrast);

    // Apply Histogram Equalization if enabled
    if (histEqCheckbox && histEqCheckbox.checked) {
      applyHistogramEqualization(processedImg);
    }

    // Apply Bilateral Filter
    let bilateralRadius = bilateralSlider ? parseInt(bilateralSlider.value) : 0;
    if (bilateralRadius > 0) {
      applyBilateralFilter(processedImg, bilateralRadius);
    }

    // Apply Kuwahara Filter
    let kuwaharaRadius = kuwaharaSlider ? parseInt(kuwaharaSlider.value) : 0;
    if (kuwaharaRadius > 0) {
      applyKuwaharaFilter(processedImg, kuwaharaRadius);
    }

    // Apply Anti-Confetti (Smoothing) filter
    let smoothingRadius = parseInt(smoothingInputVal.value) || 0;
    if (smoothingRadius > 0) {
      applySmoothingFilter(processedImg, smoothingRadius);
    }

    // Dithering and color reduction algorithms
    let mode = colorModeSelect.value;
    if (mode === APP_STRINGS.MODE_BW) {
      applyThreshold(processedImg);
    }
    else if (mode === APP_STRINGS.MODE_POSTERIZE) {
      let levels = parseInt(colorLevelsInput.value);
      if (isNaN(levels) || levels < 2) levels = 2;
      applyPosterize(processedImg, levels);
    }
    else if (mode === APP_STRINGS.MODE_KMEANS) {
      let levels = parseInt(colorLevelsInput.value);
      if (isNaN(levels) || levels < 2) levels = 2;
      applyKMeans(processedImg, levels);
    }
    else if (mode === APP_STRINGS.MODE_BAYER) {
      applyBayerDithering(processedImg, false);
    }
    else if (mode === APP_STRINGS.MODE_FLOYD) {
      applyFloydSteinberg(processedImg, true);
    }
    else if (mode === APP_STRINGS.MODE_ATKINSON) {
      applyAtkinson(processedImg, true);
    }
    else if (mode === APP_STRINGS.MODE_STUCKI) {
      applyStucki(processedImg, true);
    }
    else if (mode === APP_STRINGS.MODE_BURKES) {
      applyBurkes(processedImg, true);
    }
    else if (mode === APP_STRINGS.MODE_SIERRA) {
      applySierra(processedImg, true);
    }
    else if (mode === APP_STRINGS.MODE_JJN) {
      applyJJN(processedImg, true);
    } 
    else if (mode === APP_STRINGS.MODE_BLUE_NOISE) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyBlueNoiseDithering(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_PALETTE_MAPPING) {
      applyCustomPaletteMapping(processedImg, getActiveCustomColors());
    } 
    else if (mode === APP_STRINGS.MODE_OCTREE) {
      let levels = parseInt(colorLevelsInput.value);
      if (isNaN(levels) || levels < 2) levels = 2;
      if (levels > 255) levels = 255;
      applyOctreeQuantization(processedImg, levels);
    }
    else if (mode === APP_STRINGS.MODE_BILATERAL_MODE) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyBilateralMode(processedImg, p1, p2, getActiveCustomColors());
    }
    else if (mode === APP_STRINGS.MODE_VECTOR_QUANTIZATION) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyVectorQuantization(processedImg, p1, p2, getActiveCustomColors());
    }
    else if (mode === APP_STRINGS.MODE_HALFTONE) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applyHalftone(processedImg, yarnColor1.value, yarnColor2.value, p1);
    }
    else if (mode === APP_STRINGS.MODE_GLITCH) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyGlitch(processedImg, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_RIPPLE) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applyRippleHalftone(processedImg, yarnColor1.value, yarnColor2.value, p1);
    }
    else if (mode === APP_STRINGS.MODE_HATCH) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applyCrossHatch(processedImg, yarnColor1.value, yarnColor2.value, p1);
    }
    else if (mode === APP_STRINGS.MODE_STENCIL) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applyOffsetStencil(processedImg, yarnColor1.value, yarnColor2.value, yarnPickers[2].value, p1);
    }
    else if (mode === APP_STRINGS.MODE_SHADOW) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applyShadowIllusion(processedImg, yarnColor1.value, yarnColor2.value, p1);
    }
    else if (mode === APP_STRINGS.MODE_BARGELLO) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyBargelloWave(processedImg, yarnColor1.value, yarnColor2.value, yarnPickers[2].value, yarnPickers[3].value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_STAINED_GLASS) {
      applyStainedGlass(processedImg, yarnColor1.value, yarnColor2.value, yarnPickers[2].value, yarnPickers[3].value, yarnPickers[4].value);
    }
    else if (mode === APP_STRINGS.MODE_COMIC) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applyComicHalftone(processedImg, yarnColor1.value, yarnColor2.value, p1);
    }
    else if (mode === APP_STRINGS.MODE_WAVES) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyContourWaves(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_MAZE) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applyTruchetMaze(processedImg, yarnColor1.value, yarnColor2.value, p1);
    }
    else if (mode === APP_STRINGS.MODE_STIPPLING) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applyInkStippling(processedImg, yarnColor1.value, yarnColor2.value, p1);
    }
    else if (mode === APP_STRINGS.MODE_CABLERIB) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applyCableRibIllusion(processedImg, yarnColor1.value, yarnColor2.value, p1);
    }
    else if (mode === APP_STRINGS.MODE_HERRINGBONE) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyHerringboneHatch(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_VORONOI) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applyVoronoiMosaic(processedImg, yarnColor1.value, yarnColor2.value, p1);
    }
    else if (mode === APP_STRINGS.MODE_MOIRE) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applyMoireOpArt(processedImg, yarnColor1.value, yarnColor2.value, p1);
    }
    else if (mode === APP_STRINGS.MODE_SPIRAL) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applySpiralHalftone(processedImg, yarnColor1.value, yarnColor2.value, p1);
    }
    else if (mode === APP_STRINGS.MODE_HOUNDSTOOTH) {
      applyHoundstoothCheck(processedImg, yarnColor1.value, yarnColor2.value);
    }
    else if (mode === APP_STRINGS.MODE_TURING) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applyTuringPattern(processedImg, yarnColor1.value, yarnColor2.value, p1);
    }
    else if (mode === APP_STRINGS.MODE_AUTOMATA) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      applyCellularAutomata(processedImg, yarnColor1.value, yarnColor2.value, p1);
    }
    else if (mode === APP_STRINGS.MODE_LAPLACIAN) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyLaplacianEdge(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_CANNY) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyCannyEdge(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_LOG) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyLaplacianOfGaussian(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_MEDIAN_OTSU) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyMedianOtsu(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_CONTOUR) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyContourTracing(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_DOG) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyDifferenceOfGaussians(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_SOBEL) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applySobelOperator(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_ADAPTIVE_THRESHOLD) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyAdaptiveThresholding(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_HPF) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyHighPassFilter(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_PREWITT) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyPrewittFilter(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_SUPERPIXELS) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applySuperpixels(processedImg, p1, p2, getActiveCustomColors());
    }
    else if (mode === APP_STRINGS.MODE_ANISOTROPIC) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyAnisotropicDiffusion(processedImg, p1, p2, getActiveCustomColors());
    }
    else if (mode === APP_STRINGS.MODE_DOM) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyDifferenceOfMedians(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }
    else if (mode === APP_STRINGS.MODE_RIDGE) {
      let p1 = ALGO_PARAMS[mode].param1.value;
      let p2 = ALGO_PARAMS[mode].param2.value;
      applyBinarizationRidgeDetection(processedImg, yarnColor1.value, yarnColor2.value, p1, p2);
    }

    // Clean Stray Stitches (Confetti Cleaner) if enabled
    if (strayStitchCheckbox && strayStitchCheckbox.checked) {
      applyStrayStitchCleaner(processedImg);
    }

    // Morphological Cleanup
    if (morphCleanupSelect && morphCleanupSelect.value !== 'none') {
      applyMorphologicalCleanup(processedImg, morphCleanupSelect.value);
    }

    // Row-by-Row Color Limit
    if (rowColorLimitCheckbox && rowColorLimitCheckbox.checked) {
      let maxColors = rowColorLimitInput ? parseInt(rowColorLimitInput.value) : 2;
      applyRowColorLimit(processedImg, maxColors);
    }



    // Save current states into setting cache
    cacheCurrentSettings();

    // Enable download button and update chart stats info
    if (btnDownload) btnDownload.removeAttribute('disabled');
    if (btnExportPDF) btnExportPDF.removeAttribute('disabled');
    if (btnExportXLS) btnExportXLS.removeAttribute('disabled');
    ['btn-export-bmp', 'btn-export-svg', 'btn-copy-png'].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.removeAttribute('disabled');
    });
    if (exportSelect) {
      exportSelect.removeAttribute('disabled');
      let wrapper = document.getElementById('export-select-wrapper');
      if (wrapper) wrapper.classList.remove('disabled');
    }
    let infoText = currentLanguage === 'pl'
      ? `${processedImg.width} × ${processedImg.height} oczek`
      : `${processedImg.width} × ${processedImg.height} sts`;
    let infoTag = document.getElementById('chart-info-tag');
    if (infoTag) infoTag.textContent = infoText;

    // Draw & updates the Yarn Legend
    updateLegend();

    // Generate written instructions
    generateWrittenInstructions();

    // Notify Phase 1 maker tools (paint base snapshot, swatches, Fair Isle float analysis)
    if (typeof onChartGeneratedForMakerTools === 'function') {
      onChartGeneratedForMakerTools();
    }

    // Close mobile settings drawer
    let sidebarPanel = document.querySelector('.sidebar-panel');
    let drawerBackdrop = document.getElementById('drawer-backdrop');
    if (sidebarPanel) sidebarPanel.classList.remove('active');
    if (drawerBackdrop) drawerBackdrop.classList.remove('active');

    loop(); 
    hideLoader();
  }, 50);
}

function saveChart() {
  if (processedImg) {
    const mirrorChk = document.getElementById('export-mirror-kh930');
    const shouldMirror = Boolean(mirrorChk && mirrorChk.checked);
    if (shouldMirror) {
      const c = document.createElement('canvas');
      c.width = processedImg.width;
      c.height = processedImg.height;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(processedImg.canvas || processedImg.elt, 0, 0);
      const link = document.createElement('a');
      link.download = `${APP_STRINGS.FILENAME}_kh930_mirrored.png`;
      link.href = c.toDataURL('image/png');
      link.click();
      if (typeof showToast === 'function') {
        showToast(currentLanguage === 'pl' ? 'Wyeksportowano lustrzany schemat PNG (KH-930)' : 'Mirrored KH-930 PNG exported', 'success');
      }
    } else {
      processedImg.save(APP_STRINGS.FILENAME, 'png');
      if (typeof showToast === 'function') {
        showToast(currentLanguage === 'pl' ? 'Wyeksportowano schemat PNG' : 'Chart PNG exported', 'success');
      }
    }
  } else {
    alert(APP_STRINGS.ALERT_NO_CHART);
  }
}


// [NOTE: Exporters moved to exporters.js]


function resetApp() {
  img = null;
  processedImg = null;
  symbolMap = {};
  
  // Reset all DOM structures
  widthInputVal.value = DEFAULTS.OUTPUT_WIDTH;
  widthSlider.value = DEFAULTS.OUTPUT_WIDTH;
  brightnessInputVal.value = 0;
  brightnessSlider.value = 0;
  contrastInputVal.value = 0;
  contrastSlider.value = 0;
  smoothingInputVal.value = 0;
  smoothingSlider.value = 0;
  calcStitchLengthInput.value = 3.0;
  calcSkeinLengthInput.value = 200;
  colorModeSelect.value = APP_STRINGS.MODE_BAYER;
  colorLevelsInput.value = 4;
  
  paletteSizeInput.value = DEFAULTS.PALETTE_SIZE;
  yarnPickers.forEach((picker, i) => {
    picker.value = DEFAULTS.YARN_COLORS[i];
    yarnPickerHexes[i].textContent = DEFAULTS.YARN_COLORS[i].toUpperCase();
  });
  gridCheckbox.checked = DEFAULTS.GRID_ENABLED;
  symbolsCheckbox.checked = false;

  const floatsChk = document.getElementById('floats-checkbox');
  if (floatsChk) floatsChk.checked = false;
  const maxFloatEl = document.getElementById('max-float-input');
  if (maxFloatEl) maxFloatEl.value = 5;
  const mirrorChk = document.getElementById('export-mirror-kh930');
  if (mirrorChk) mirrorChk.checked = false;
  if (typeof setPaintMode === 'function') setPaintMode(false);
  
  updateVisiblePalettePickers();

  // Reset advanced features
  kuwaharaSlider.value = 0;
  kuwaharaVal.value = 0;
  stitchAspectSelect.value = "1.0";
  if (typeof syncCustomGaugeVisibility === 'function') syncCustomGaugeVisibility();
  knittingMethodSelect.value = "flat";
  colorDistanceSelect.value = "CIEDE2000";

  if (bayerMatrixSelect) bayerMatrixSelect.value = 4;
  if (strayStitchCheckbox) strayStitchCheckbox.checked = false;
  if (histEqCheckbox) histEqCheckbox.checked = false;
  if (bilateralSlider) { bilateralSlider.value = 0; bilateralVal.value = 0; }
  if (morphCleanupSelect) morphCleanupSelect.value = 'none';
  if (rowColorLimitCheckbox) rowColorLimitCheckbox.checked = false;
  if (rowColorLimitInput) rowColorLimitInput.value = 2;

  
  let patternTitleInput = document.getElementById('pdf-pattern-title');
  if (patternTitleInput) {
    patternTitleInput.value = "My Knitting Project";
  }

  let includeYarnEl = document.getElementById('pdf-include-yarn');
  if (includeYarnEl) {
    includeYarnEl.checked = true;
  }
  let includeInstructionsEl = document.getElementById('pdf-include-instructions');
  if (includeInstructionsEl) {
    includeInstructionsEl.checked = false;
  }

  // Re-sync cache
  cacheCurrentSettings();
  
  // Clear persistent image from database
  deleteImageFromDB((err) => {
    if (err) console.error("Error deleting image from IndexedDB:", err);
  });
  
  // Clear URL query parameters (preserving embed=1 if embedded)
  let cleanUrl = window.location.pathname + (document.documentElement.getAttribute('data-embed') === 'true' ? '?embed=1' : '');
  window.history.replaceState({ path: cleanUrl }, '', cleanUrl);
  
  toggleConditionalFields();
  renderAlgorithmList();
  updateAdvancedPrepBadge();
  updateStepCardsState(false);

  if (typeof showToast === 'function') {
    showToast(currentLanguage === 'pl' ? 'Zresetowano ustawienia' : 'Settings reset', 'info');
  }
}

function updateStepCardsState(hasImage) {
  if (document.body) {
    document.body.setAttribute('data-has-image', hasImage ? 'true' : 'false');
  }

  let cardUpload = document.getElementById('step-card-upload');
  let cardDimensions = document.getElementById('step-card-dimensions');
  let cardColors = document.getElementById('step-card-colors');
  let cardActions = document.getElementById('step-card-actions');
  let cardWritten = document.getElementById('step-card-written-instructions');
  let dropzoneEl = document.getElementById('dropzone');
  let uploadStatusBox = document.getElementById('upload-status-box');
  let canvasContainer = document.getElementById('canvas-container');
  let canvasEmptyWrapper = document.getElementById('canvas-empty-wrapper');
  let canvasPlaceholder = document.getElementById('canvas-placeholder');
  let btnZoomIn = document.getElementById('btn-zoom-in');
  let btnZoomOut = document.getElementById('btn-zoom-out');

  if (hasImage) {
    if (canvasContainer) canvasContainer.classList.remove('hidden');
    if (canvasEmptyWrapper) canvasEmptyWrapper.classList.add('hidden');
    if (canvasPlaceholder) canvasPlaceholder.classList.add('hidden');
    if (btnZoomIn) btnZoomIn.removeAttribute('disabled');
    if (btnZoomOut) btnZoomOut.removeAttribute('disabled');

    if (cardUpload) cardUpload.classList.add('has-image');
    if (cardDimensions) cardDimensions.classList.remove('disabled', 'collapsed');
    if (cardColors) cardColors.classList.remove('disabled', 'collapsed');
    if (cardActions) cardActions.classList.remove('disabled', 'collapsed');
    if (btnGenerate) btnGenerate.removeAttribute('disabled');

    if (cardWritten) {
      cardWritten.classList.remove('disabled');
      cardWritten.style.opacity = '1';
      cardWritten.style.pointerEvents = 'auto';
    }

    if (dropzoneEl) dropzoneEl.style.display = 'none';
    if (uploadStatusBox) uploadStatusBox.style.display = 'flex';

    requestAnimationFrame(() => windowResized());
  } else {
    if (canvasContainer) canvasContainer.classList.add('hidden');
    if (canvasEmptyWrapper) canvasEmptyWrapper.classList.remove('hidden');
    if (canvasPlaceholder) canvasPlaceholder.classList.remove('hidden');
    if (btnZoomIn) btnZoomIn.setAttribute('disabled', 'true');
    if (btnZoomOut) btnZoomOut.setAttribute('disabled', 'true');
    if (typeof setPaintMode === 'function') setPaintMode(false);
    let floatPill = document.getElementById('float-warning-pill');
    if (floatPill) floatPill.classList.add('hidden');

    if (cardUpload) cardUpload.classList.remove('has-image');
    if (cardDimensions) cardDimensions.classList.add('disabled');
    if (cardColors) cardColors.classList.add('disabled');
    if (cardActions) cardActions.classList.add('disabled');
    if (btnGenerate) btnGenerate.setAttribute('disabled', 'true');
    if (btnDownload) btnDownload.setAttribute('disabled', 'true');
    if (btnExportPDF) btnExportPDF.setAttribute('disabled', 'true');
    if (btnExportXLS) btnExportXLS.setAttribute('disabled', 'true');
    ['btn-export-bmp', 'btn-export-svg', 'btn-copy-png'].forEach(id => {
      const b = document.getElementById(id);
      if (b) b.setAttribute('disabled', 'true');
    });
    if (exportSelect) {
      exportSelect.setAttribute('disabled', 'true');
      let wrapper = document.getElementById('export-select-wrapper');
      if (wrapper) wrapper.classList.add('disabled');
    }

    if (cardWritten) {
      cardWritten.classList.add('disabled');
      cardWritten.style.opacity = '0.5';
      cardWritten.style.pointerEvents = 'none';
      if (writtenInstructionsTextarea) writtenInstructionsTextarea.value = '';
      if (btnCopyInstructions) btnCopyInstructions.setAttribute('disabled', 'true');
    }

    if (dropzoneEl) dropzoneEl.style.display = 'block';
    if (uploadStatusBox) uploadStatusBox.style.display = 'none';
    if (fileInput) fileInput.value = '';

    // Collapse drawers on reset
    let fineTuneDetails = document.getElementById('fine-tune-details');
    if (fineTuneDetails) fineTuneDetails.open = false;
    let exportOptionsDetails = document.getElementById('export-options-details');
    if (exportOptionsDetails) exportOptionsDetails.open = false;
    let algoMoreDetails = document.getElementById('algo-more-details');
    if (algoMoreDetails) algoMoreDetails.open = false;

    // Reset thumbnail and status text
    let thumbImg = document.getElementById('thumbnail-img');
    if (thumbImg) thumbImg.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    let statusFilename = document.getElementById('status-filename');
    if (statusFilename) statusFilename.textContent = '';
    let statusFilesize = document.getElementById('status-filesize');
    if (statusFilesize) statusFilesize.textContent = '';

    let infoTag = document.getElementById('chart-info-tag');
    if (infoTag) infoTag.textContent = currentLanguage === 'pl' ? 'Brak aktywnego schematu' : 'No active chart';
    updateLegend();
    loop();
  }
}

function toggleConditionalFields() {
  let mode = colorModeSelect.value;
  let levelsBox = document.getElementById('levels-container');
  let customPaletteBox = document.getElementById('custom-palette-container');
  let paletteSizeContainer = document.getElementById('palette-size-container');
  let colorDistanceMetricContainer = document.getElementById('color-distance-metric-container');
  let bayerMatrixBox = document.getElementById('bayer-matrix-container');

  if (bayerMatrixBox) {
    bayerMatrixBox.style.display = (mode === APP_STRINGS.MODE_BAYER) ? 'block' : 'none';
  }

  if (mode === APP_STRINGS.MODE_POSTERIZE || mode === APP_STRINGS.MODE_KMEANS || mode === APP_STRINGS.MODE_OCTREE) {
    levelsBox.style.display = 'block';
    customPaletteBox.style.display = 'none';
    if (colorDistanceMetricContainer) colorDistanceMetricContainer.style.display = 'none';
  } else if (
    mode === APP_STRINGS.MODE_FLOYD ||
    mode === APP_STRINGS.MODE_ATKINSON ||
    mode === APP_STRINGS.MODE_STUCKI ||
    mode === APP_STRINGS.MODE_BURKES ||
    mode === APP_STRINGS.MODE_SIERRA ||
    mode === APP_STRINGS.MODE_JJN ||
    mode === APP_STRINGS.MODE_PALETTE_MAPPING ||
    mode === APP_STRINGS.MODE_BAYER ||
    mode === APP_STRINGS.MODE_HALFTONE ||
    mode === APP_STRINGS.MODE_RIPPLE ||
    mode === APP_STRINGS.MODE_HATCH ||
    mode === APP_STRINGS.MODE_STENCIL ||
 
    mode === APP_STRINGS.MODE_SHADOW ||
    mode === APP_STRINGS.MODE_BARGELLO ||
    mode === APP_STRINGS.MODE_STAINED_GLASS ||
    mode === APP_STRINGS.MODE_COMIC ||

    mode === APP_STRINGS.MODE_WAVES ||
    mode === APP_STRINGS.MODE_MAZE ||
    mode === APP_STRINGS.MODE_STIPPLING ||
    mode === APP_STRINGS.MODE_CABLERIB ||
    mode === APP_STRINGS.MODE_HERRINGBONE ||
    mode === APP_STRINGS.MODE_VORONOI ||

    mode === APP_STRINGS.MODE_MOIRE ||
    mode === APP_STRINGS.MODE_SPIRAL ||
    mode === APP_STRINGS.MODE_HOUNDSTOOTH ||
    mode === APP_STRINGS.MODE_TURING ||
    mode === APP_STRINGS.MODE_AUTOMATA ||
    mode === APP_STRINGS.MODE_LAPLACIAN ||
    mode === APP_STRINGS.MODE_CANNY ||
    mode === APP_STRINGS.MODE_LOG ||
    mode === APP_STRINGS.MODE_MEDIAN_OTSU ||
    mode === APP_STRINGS.MODE_CONTOUR ||
    mode === APP_STRINGS.MODE_DOG ||
    mode === APP_STRINGS.MODE_SOBEL ||
    mode === APP_STRINGS.MODE_ADAPTIVE_THRESHOLD ||
    mode === APP_STRINGS.MODE_HPF ||
    mode === APP_STRINGS.MODE_PREWITT ||
    mode === APP_STRINGS.MODE_BLUE_NOISE ||
    mode === APP_STRINGS.MODE_SUPERPIXELS ||
    mode === APP_STRINGS.MODE_BILATERAL_MODE ||
    mode === APP_STRINGS.MODE_ANISOTROPIC ||
    mode === APP_STRINGS.MODE_DOM ||
    mode === APP_STRINGS.MODE_RIDGE ||
    mode === APP_STRINGS.MODE_VECTOR_QUANTIZATION
  ) {
    levelsBox.style.display = 'none';
    customPaletteBox.style.display = 'block';
    if (mode === APP_STRINGS.MODE_PALETTE_MAPPING ||
        mode === APP_STRINGS.MODE_SUPERPIXELS ||
        mode === APP_STRINGS.MODE_BILATERAL_MODE ||
        mode === APP_STRINGS.MODE_ANISOTROPIC ||
        mode === APP_STRINGS.MODE_VECTOR_QUANTIZATION) {
      paletteSizeContainer.style.display = 'flex';
      if (colorDistanceMetricContainer) colorDistanceMetricContainer.style.display = 'block';
      updateVisiblePalettePickers();
    } else {
      paletteSizeContainer.style.display = 'none';
      if (colorDistanceMetricContainer) colorDistanceMetricContainer.style.display = 'none';
      // Configure visible color pickers based on the specific mode
      let maxVisible = 2; // Default for 2-color modes
      if (mode === APP_STRINGS.MODE_STENCIL) {
        maxVisible = 3;
      } else if (mode === APP_STRINGS.MODE_BARGELLO) {
        maxVisible = 4;
      } else if (mode === APP_STRINGS.MODE_STAINED_GLASS) {
        maxVisible = 5;
      }
      
      for (let i = 0; i < 8; i++) {
        let box = document.getElementById(`picker-box-${i + 1}`);
        if (box) box.style.display = (i < maxVisible) ? 'flex' : 'none';
      }
    }
  } else {
    levelsBox.style.display = 'none';
    customPaletteBox.style.display = 'none';
    if (colorDistanceMetricContainer) colorDistanceMetricContainer.style.display = 'none';
  }
  
  // Handle dynamic algorithm parameters visibility & settings
  if (ALGO_PARAMS[mode]) {
    let params = ALGO_PARAMS[mode];
    if (params.param1) {
      if (algoParamContainer1) {
        algoParamContainer1.style.display = 'block';
        
        let label1 = params.param1.label;
        let help1 = params.param1.help;
        if (typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS[currentLanguage] && TRANSLATIONS[currentLanguage].algoParams) {
          label1 = TRANSLATIONS[currentLanguage].algoParams[label1] || label1;
          help1 = TRANSLATIONS[currentLanguage].algoParams[help1] || help1;
        }
        algoParamLabel1.textContent = label1;
        
        algoParamVal1.min = params.param1.min;
        algoParamVal1.max = params.param1.max;
        algoParamVal1.step = params.param1.step;
        algoParamVal1.value = params.param1.value;

        algoParamSlider1.min = params.param1.min;
        algoParamSlider1.max = params.param1.max;
        algoParamSlider1.step = params.param1.step;
        algoParamSlider1.value = params.param1.value;

        if (algoParamHelp1) algoParamHelp1.textContent = help1;
      }
    } else {
      if (algoParamContainer1) algoParamContainer1.style.display = 'none';
    }

    if (params.param2) {
      if (algoParamContainer2) {
        algoParamContainer2.style.display = 'block';
        
        let label2 = params.param2.label;
        let help2 = params.param2.help;
        if (typeof TRANSLATIONS !== 'undefined' && TRANSLATIONS[currentLanguage] && TRANSLATIONS[currentLanguage].algoParams) {
          label2 = TRANSLATIONS[currentLanguage].algoParams[label2] || label2;
          help2 = TRANSLATIONS[currentLanguage].algoParams[help2] || help2;
        }
        algoParamLabel2.textContent = label2;
        
        algoParamVal2.min = params.param2.min;
        algoParamVal2.max = params.param2.max;
        algoParamVal2.step = params.param2.step;
        algoParamVal2.value = params.param2.value;

        algoParamSlider2.min = params.param2.min;
        algoParamSlider2.max = params.param2.max;
        algoParamSlider2.step = params.param2.step;
        algoParamSlider2.value = params.param2.value;

        if (algoParamHelp2) algoParamHelp2.textContent = help2;
      }
    } else {
      if (algoParamContainer2) algoParamContainer2.style.display = 'none';
    }
  } else {
    if (algoParamContainer1) algoParamContainer1.style.display = 'none';
    if (algoParamContainer2) algoParamContainer2.style.display = 'none';
  }

  let wrapper = document.getElementById('mode-settings-wrapper');
  if (wrapper) {
    let hasVisibleSetting = 
      (bayerMatrixBox && bayerMatrixBox.style.display !== 'none') ||
      (levelsBox && levelsBox.style.display !== 'none') ||
      (customPaletteBox && customPaletteBox.style.display !== 'none') ||
      (algoParamContainer1 && algoParamContainer1.style.display !== 'none') ||
      (algoParamContainer2 && algoParamContainer2.style.display !== 'none');
    wrapper.style.display = hasVisibleSetting ? 'flex' : 'none';
  }


}

function updateVisiblePalettePickers() {
  if (!paletteSizeInput) return;
  let numColors = parseInt(paletteSizeInput.value) || 4;
  for (let i = 0; i < 8; i++) {
    let box = document.getElementById(`picker-box-${i + 1}`);
    if (box) {
      if (i < numColors) {
        box.style.display = 'flex';
      } else {
        box.style.display = 'none';
      }
    }
  }
}

function getActiveCustomColors() {
  if (!paletteSizeInput) return [];
  let numColors = parseInt(paletteSizeInput.value) || 4;
  let colors = [];
  for (let i = 0; i < numColors; i++) {
    colors.push(yarnPickers[i].value);
  }
  return colors;
}

function updateLegend() {
  let container = document.getElementById('legend-container');
  let dockYarnCount = document.getElementById('dock-yarn-count');

  if (!processedImg) {
    if (dockYarnCount) dockYarnCount.textContent = '0';
    container.innerHTML = `
      <div class="empty-legend-message">
        <p>${currentLanguage === 'pl' ? "Załaduj obraz, aby obliczyć kolory oczek." : "Upload an image to calculate stitch colors."}</p>
      </div>
    `;
    return;
  }

  processedImg.loadPixels();
  let totalStitches = processedImg.width * processedImg.height;
  let colorCounts = {};

  for (let i = 0; i < processedImg.pixels.length; i += 4) {
    let r = processedImg.pixels[i];
    let g = processedImg.pixels[i + 1];
    let b = processedImg.pixels[i + 2];
    let a = processedImg.pixels[i + 3];

    if (a < 10) continue; 

    let key = `${r},${g},${b}`;
    colorCounts[key] = (colorCounts[key] || 0) + 1;
  }

  let swatches = [];
  for (let rgb in colorCounts) {
    let [r, g, b] = rgb.split(',').map(Number);
    let hex = rgbToHex(r, g, b);
    swatches.push({
      hex: hex,
      count: colorCounts[rgb],
      percent: ((colorCounts[rgb] / totalStitches) * 100).toFixed(1)
    });
  }

  swatches.sort((a, b) => b.count - a.count);
  if (dockYarnCount) dockYarnCount.textContent = String(swatches.length);

  let stitchLength = (calcStitchLengthInput && parseFloat(calcStitchLengthInput.value)) || 3.0;
  let skeinLength = (calcSkeinLengthInput && parseFloat(calcSkeinLengthInput.value)) || 200;

  let html = `<div class="legend-grid">`;
  swatches.forEach(sw => {
    let mappedSymbol = symbolMap[sw.hex] || 'none';
    let sNone = mappedSymbol === 'none' ? 'selected' : '';
    let sPurl = mappedSymbol === 'purl' ? 'selected' : '';
    let sYo = mappedSymbol === 'yo' ? 'selected' : '';
    let sK2tog = mappedSymbol === 'k2tog' ? 'selected' : '';
    let sSsk = mappedSymbol === 'ssk' ? 'selected' : '';

    let totalMeters = (sw.count * stitchLength) / 100;
    let skeins = Math.ceil(totalMeters / skeinLength);

    html += `
      <div class="legend-item">
        <span class="legend-color-box" style="background-color: ${sw.hex}"></span>
        <div class="legend-info">
          <span class="legend-hex">${sw.hex}</span>
          <span class="legend-count">${sw.count.toLocaleString()} ${currentLanguage === 'pl' ? 'o.' : 'sts'} (${sw.percent}%)</span>
          <span class="legend-yards">~${totalMeters.toFixed(1)} m (${skeins} ${currentLanguage === 'pl' ? 'mot.' : (skeins === 1 ? 'skein' : 'skeins')})</span>
        </div>
        <div class="legend-symbol-wrapper" title="${currentLanguage === 'pl' ? 'Przypisz symbol ściegu do tego koloru' : 'Map stitch symbol to this color'}">
          <select class="legend-symbol-select" data-hex="${sw.hex}">
            <option value="none" ${sNone}>${currentLanguage === 'pl' ? 'Prawe (Puste)' : 'Knit (Blank)'}</option>
            <option value="purl" ${sPurl}>${currentLanguage === 'pl' ? 'Lewe (•)' : 'Purl (•)'}</option>
            <option value="yo" ${sYo}>${currentLanguage === 'pl' ? 'Narzut (○)' : 'YO (○)'}</option>
            <option value="k2tog" ${sK2tog}>${currentLanguage === 'pl' ? '2razP (/)' : 'K2Tog (/)'}</option>
            <option value="ssk" ${sSsk}>${currentLanguage === 'pl' ? '2razPl (\\)' : 'SSK (\\)'}</option>
          </select>
        </div>
      </div>
    `;
  });
  html += `</div>`;
  
  container.innerHTML = html;

  // Bind change listeners to symbol dropdowns
  let symbolSelects = container.querySelectorAll('.legend-symbol-select');
  symbolSelects.forEach(select => {
    select.addEventListener('change', (e) => {
      let hex = select.getAttribute('data-hex');
      let val = select.value;
      symbolMap[hex] = val;
      if (val !== 'none') {
        symbolsCheckbox.checked = true;
      }
      generateWrittenInstructions();
      loop(); // Redraw canvas to update symbol overlays
    });
  });
}

function generateWrittenInstructions() {
  if (!processedImg) {
    if (writtenInstructionsTextarea) {
      writtenInstructionsTextarea.value = '';
    }
    if (btnCopyInstructions) {
      btnCopyInstructions.setAttribute('disabled', 'true');
    }
    return;
  }

  let w = processedImg.width;
  let h = processedImg.height;
  
  let isFlat = knittingMethodSelect && knittingMethodSelect.value === 'flat';
  let activeColors = getActiveCustomColors();
  
  processedImg.loadPixels();
  let colorCounts = {};
  for (let idx = 0; idx < processedImg.pixels.length; idx += 4) {
    let r = processedImg.pixels[idx];
    let g = processedImg.pixels[idx + 1];
    let b = processedImg.pixels[idx + 2];
    let hex = rgbToHex(r, g, b).toUpperCase();
    colorCounts[hex] = (colorCounts[hex] || 0) + 1;
  }
  let uniqueHexes = Object.keys(colorCounts).sort((a, b) => colorCounts[b] - colorCounts[a]);
  
  let colorToLetter = {};
  uniqueHexes.forEach((hex, index) => {
    let matchedIndex = activeColors.findIndex(c => c.toUpperCase() === hex);
    if (matchedIndex !== -1) {
      colorToLetter[hex] = String.fromCharCode(65 + matchedIndex);
    } else {
      colorToLetter[hex] = String.fromCharCode(65 + index);
    }
  });

  let adjustedGrid = null;
  if (symbolsCheckbox.checked) {
    adjustedGrid = getAdjustedSymbols();
  }

  let textLines = [];
  textLines.push(currentLanguage === 'pl' ? "LEGENDA KOLORÓW WŁÓCZKI:" : "YARN COLOR KEYS:");
  for (let hex in colorToLetter) {
    textLines.push(currentLanguage === 'pl' ? `  Kolor ${colorToLetter[hex]}: ${hex}` : `  Color ${colorToLetter[hex]}: ${hex}`);
  }
  textLines.push("");
  textLines.push(currentLanguage === 'pl' 
    ? `METODA: ${isFlat ? 'Płasko (tam i z powrotem)' : 'Okrągło (w koło)'}` 
    : `METHOD: ${isFlat ? 'Flat (Back & Forth)' : 'Circular (In the Round)'}`);
  textLines.push("");

  for (let rowIdx = 0; rowIdx < h; rowIdx++) {
    let y = h - 1 - rowIdx;
    let rowNum = rowIdx + 1;
    let isRS = !isFlat || (rowNum % 2 !== 0);
    let rowLabel = "";
    if (isFlat) {
      rowLabel = isRS 
        ? (currentLanguage === 'pl' ? "PS" : "RS") 
        : (currentLanguage === 'pl' ? "LS" : "WS");
    } else {
      rowLabel = currentLanguage === 'pl' ? "Okrążenie" : "Round";
    }
    
    let stitches = [];
    let startX = isRS ? (w - 1) : 0;
    let endX = isRS ? -1 : w;
    let stepX = isRS ? -1 : 1;
    
    for (let x = startX; x !== endX; x += stepX) {
      let idx = (x + y * w) * 4;
      let r = processedImg.pixels[idx];
      let g = processedImg.pixels[idx + 1];
      let b = processedImg.pixels[idx + 2];
      let hex = rgbToHex(r, g, b).toUpperCase();
      let letter = colorToLetter[hex] || 'A';
      
      let symbol = (adjustedGrid && adjustedGrid[y]) ? (adjustedGrid[y][x] || 'none') : 'none';
      let stitchName = "K";
      
      if (isRS) {
        if (symbol === 'purl') stitchName = "P";
        else if (symbol === 'yo') stitchName = "YO";
        else if (symbol === 'k2tog') stitchName = "K2Tog";
        else if (symbol === 'ssk') stitchName = "SSK";
      } else {
        if (symbol === 'none') stitchName = "P";
        else if (symbol === 'purl') stitchName = "K";
        else if (symbol === 'yo') stitchName = "YO";
        else if (symbol === 'k2tog') stitchName = "SSK";
        else if (symbol === 'ssk') stitchName = "K2Tog";
      }
      
      stitches.push({ letter, stitchName });
    }
    
    let compressed = [];
    let current = stitches[0];
    let count = 1;
    
    for (let i = 1; i < stitches.length; i++) {
      if (stitches[i].letter === current.letter && stitches[i].stitchName === current.stitchName) {
        count++;
      } else {
        compressed.push({ letter: current.letter, stitchName: current.stitchName, count });
        current = stitches[i];
        count = 1;
      }
    }
    if (current) {
      compressed.push({ letter: current.letter, stitchName: current.stitchName, count });
    }
    
    let rowStrs = compressed.map(c => {
      let mappedStitch = c.stitchName;
      if (currentLanguage === 'pl') {
        if (c.stitchName === 'K') mappedStitch = 'P';
        else if (c.stitchName === 'P') mappedStitch = 'L';
        else if (c.stitchName === 'YO') mappedStitch = 'N';
        else if (c.stitchName === 'K2Tog') mappedStitch = '2razP';
        else if (c.stitchName === 'SSK') mappedStitch = '2razPl';
      }
      return currentLanguage === 'pl' 
        ? `${mappedStitch}${c.count} w ${c.letter}`
        : `${mappedStitch}${c.count} in ${c.letter}`;
    });
    
    let prefix = isFlat 
      ? (currentLanguage === 'pl' ? `Rząd ${rowNum} (${rowLabel}):` : `Row ${rowNum} (${rowLabel}):`) 
      : (currentLanguage === 'pl' ? `Okrążenie ${rowNum}:` : `Round ${rowNum}:`);
    textLines.push(`${prefix} ${rowStrs.join(', ')}`);
  }

  let instructionsText = textLines.join('\n');
  if (writtenInstructionsTextarea) {
    writtenInstructionsTextarea.value = instructionsText;
  }
  if (btnCopyInstructions) {
    btnCopyInstructions.removeAttribute('disabled');
  }
}


// [NOTE: Color utilities moved to color-utils.js]


function showLoader() {
  let loader = document.getElementById('loading-overlay');
  if (loader) loader.style.display = 'flex';
}

function hideLoader() {
  let loader = document.getElementById('loading-overlay');
  if (loader) loader.style.display = 'none';
}

function setLanguage(lang) {
  currentLanguage = lang;
  
  // Update APP_STRINGS dynamic alerts
  let dict = TRANSLATIONS[lang];
  if (dict) {
    if (dict.alerts) {
      for (let k in dict.alerts) {
        APP_STRINGS[k] = dict.alerts[k];
      }
    }
    
    // Translate standard DOM elements by ID
    for (let id in dict) {
      if (id === 'selects' || id === 'algoParams' || id === 'alerts' || id === 'placeholders' || id === 'tips') continue;
      let el = document.getElementById(id);
      if (el) {
        // If it's a button or contains HTML we use innerHTML, otherwise textContent
        if (id.startsWith('btn-') || id === 'btn-generate') {
          el.innerHTML = dict[id];
        } else {
          el.textContent = dict[id];
        }
      }
    }

    // Translate inline field tooltips
    if (dict.tips) {
      document.querySelectorAll('[data-tip-i18n]').forEach(el => {
        const key = el.getAttribute('data-tip-i18n');
        if (key && dict.tips[key]) el.setAttribute('data-tip', dict.tips[key]);
      });
    }
    
    // Translate placeholders
    if (dict.placeholders) {
      for (let id in dict.placeholders) {
        let el = document.getElementById(id);
        if (el) {
          el.setAttribute('placeholder', dict.placeholders[id]);
        }
      }
    }
    
    // Translate Select elements (options and optgroups)
    if (dict.selects) {
      for (let selectId in dict.selects) {
        let selectEl = document.getElementById(selectId);
        if (selectEl) {
          let selectDict = dict.selects[selectId];
          
          // Translate options
          let options = selectEl.querySelectorAll('option');
          options.forEach(opt => {
            let val = opt.value;
            if (selectDict[val]) {
              opt.textContent = selectDict[val];
            }
          });
          
          // Translate optgroups if any
          let optgroups = selectEl.querySelectorAll('optgroup');
          optgroups.forEach(og => {
            let label = og.getAttribute('label');
            if (selectDict[label]) {
              og.setAttribute('label', selectDict[label]);
            }
          });
        }
      }
    }
  }
  
  // Re-trigger dynamic configurations, algorithm browser, legends, written instructions
  toggleConditionalFields();
  renderAlgorithmList();
  if (processedImg) {
    updateLegend();
    generateWrittenInstructions();
    
    let infoText = lang === 'pl' ? `${processedImg.width} × ${processedImg.height} oczek` : `${processedImg.width} × ${processedImg.height} sts`;
    let infoTag = document.getElementById('chart-info-tag');
    if (infoTag) infoTag.textContent = infoText;
  } else {
    // Redraw empty legend message
    updateLegend();
    
    // Reset chart info tag to localized "No active chart"
    let infoTag = document.getElementById('chart-info-tag');
    if (infoTag) {
      infoTag.textContent = lang === 'pl' ? 'Brak aktywnego schematu' : 'No active chart';
    }
  }
  
  // Update desktop toggle sidebar button title translation
  let btnToggleSidebarDesktop = document.getElementById('btn-toggle-sidebar-desktop');
  let sidebarPanelElement = document.querySelector('.sidebar-panel');
  if (btnToggleSidebarDesktop && sidebarPanelElement) {
    let isCollapsed = sidebarPanelElement.classList.contains('collapsed');
    if (lang === 'pl') {
      btnToggleSidebarDesktop.title = isCollapsed ? 'Rozwiń panel ustawień' : 'Zwiń panel ustawień';
    } else {
      btnToggleSidebarDesktop.title = isCollapsed ? 'Expand Settings Sidebar' : 'Collapse Settings Sidebar';
    }
  }
  
  // Redraw canvas
  redraw();
}

// ==========================================================================
// INDEXEDDB FILE SAVING UTILITIES
// ==========================================================================
const DB_NAME = 'KnittingChartGeneratorDB';
const DB_VERSION = 1;
const STORE_NAME = 'images';
const KEY_NAME = 'uploadedImage';

function initIndexedDB(callback) {
  let request = indexedDB.open(DB_NAME, DB_VERSION);
  request.onupgradeneeded = (e) => {
    let db = e.target.result;
    if (!db.objectStoreNames.contains(STORE_NAME)) {
      db.createObjectStore(STORE_NAME);
    }
  };
  request.onsuccess = (e) => {
    callback(null, e.target.result);
  };
  request.onerror = (e) => {
    callback(e.target.error, null);
  };
}

function saveImageToDB(fileBlob, callback) {
  initIndexedDB((err, db) => {
    if (err) {
      if (callback) callback(err);
      return;
    }
    let tx = db.transaction(STORE_NAME, 'readwrite');
    let store = tx.objectStore(STORE_NAME);
    let request = store.put(fileBlob, KEY_NAME);
    request.onsuccess = () => {
      if (callback) callback(null);
    };
    request.onerror = (e) => {
      if (callback) callback(e.target.error);
    };
  });
}

function getSavedImageFromDB(callback) {
  initIndexedDB((err, db) => {
    if (err) {
      callback(err, null);
      return;
    }
    let tx = db.transaction(STORE_NAME, 'readonly');
    let store = tx.objectStore(STORE_NAME);
    let request = store.get(KEY_NAME);
    request.onsuccess = (e) => {
      callback(null, e.target.result || null);
    };
    request.onerror = (e) => {
      callback(e.target.error, null);
    };
  });
}

function deleteImageFromDB(callback) {
  initIndexedDB((err, db) => {
    if (err) {
      if (callback) callback(err);
      return;
    }
    let tx = db.transaction(STORE_NAME, 'readwrite');
    let store = tx.objectStore(STORE_NAME);
    let request = store.delete(KEY_NAME);
    request.onsuccess = () => {
      if (callback) callback(null);
    };
    request.onerror = (e) => {
      if (callback) callback(e.target.error);
    };
  });
}

// ==========================================================================
// PHASE 1 MAKER & FRICTION FEATURES
// (Custom Gauge, Fair Isle Floats, Stitch Painting, Rotate 90°, Sample, Paste, Hub Sync)
// ==========================================================================
let paintModeActive = false;
let paintBrushRgb = [0, 0, 0];
let paintBasePixels = null;
let paintUndoStack = [];
let paintRedoStack = [];
let paintIsDragging = false;
let paintStrokeBefore = null;
let paintStrokeDirty = false;
let cachedFloatRuns = [];
let cachedMaxFloat = 0;

function getStitchAspectRatio() {
  const sel = document.getElementById('stitch-aspect-select');
  if (!sel) return 1.0;
  if (sel.value === 'custom') {
    const stsEl = document.getElementById('custom-gauge-sts');
    const rowsEl = document.getElementById('custom-gauge-rows');
    const sts = Math.max(1, parseFloat(stsEl ? stsEl.value : 24) || 24);
    const rows = Math.max(1, parseFloat(rowsEl ? rowsEl.value : 32) || 32);
    return Math.max(0.4, Math.min(3.0, rows / sts));
  }
  const parsed = parseFloat(sel.value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1.0;
}
window.getStitchAspectRatio = getStitchAspectRatio;

function syncCustomGaugeVisibility() {
  const sel = document.getElementById('stitch-aspect-select');
  const box = document.getElementById('custom-gauge-inputs');
  if (box && sel) {
    box.classList.toggle('hidden', sel.value !== 'custom');
  }
}

function getMaxFloatThreshold() {
  const el = document.getElementById('max-float-input');
  const val = parseInt(el ? el.value : 5, 10);
  return Number.isFinite(val) ? Math.max(2, Math.min(20, val)) : 5;
}

function analyzeLongFloats() {
  cachedFloatRuns = [];
  cachedMaxFloat = 0;
  if (!processedImg) return;
  processedImg.loadPixels();
  const w = processedImg.width;
  const h = processedImg.height;
  const px = processedImg.pixels;
  const limit = getMaxFloatThreshold();

  for (let y = 0; y < h; y++) {
    let runStart = 0;
    let prevKey = -1;
    for (let x = 0; x <= w; x++) {
      let key = -2;
      if (x < w) {
        const idx = (x + y * w) * 4;
        key = (px[idx] << 16) | (px[idx + 1] << 8) | px[idx + 2];
      }
      if (key !== prevKey) {
        if (x > runStart && prevKey >= 0) {
          const runLen = x - runStart;
          if (runLen > cachedMaxFloat) cachedMaxFloat = runLen;
          if (runLen > limit) {
            cachedFloatRuns.push({ y, x0: runStart, len: runLen });
          }
        }
        runStart = x;
        prevKey = key;
      }
    }
  }
  updateFloatWarningBadge();
}

function updateFloatWarningBadge() {
  const pill = document.getElementById('float-warning-pill');
  const chk = document.getElementById('floats-checkbox');
  if (!pill) return;
  if (!processedImg || !chk || !chk.checked) {
    pill.classList.add('hidden');
    return;
  }
  const limit = getMaxFloatThreshold();
  const hasLong = cachedFloatRuns.length > 0;
  pill.classList.remove('hidden');
  pill.classList.toggle('has-warning', hasLong);
  if (hasLong) {
    pill.textContent = currentLanguage === 'pl'
      ? `Nitki >${limit}: ${cachedFloatRuns.length} (maks. ${cachedMaxFloat})`
      : `Floats >${limit}: ${cachedFloatRuns.length} (max ${cachedMaxFloat})`;
  } else {
    pill.textContent = currentLanguage === 'pl'
      ? `Nitki OK (≤${limit})`
      : `Floats OK (≤${limit})`;
  }
}

function drawFloatWarnings(params) {
  const chk = document.getElementById('floats-checkbox');
  if (!chk || !chk.checked || !params || cachedFloatRuns.length === 0) return;
  push();
  noStroke();
  for (let i = 0; i < cachedFloatRuns.length; i++) {
    const run = cachedFloatRuns[i];
    const rx = params.offsetX + run.x0 * params.cellSizeX;
    const ry = params.offsetY + run.y * params.cellSizeY;
    const rw = run.len * params.cellSizeX;
    const rh = params.cellSizeY;
    fill(239, 68, 68, 95);
    rect(rx, ry, rw, rh);
    stroke(239, 68, 68, 220);
    strokeWeight(Math.max(1, Math.min(2, rh * 0.2)));
    line(rx + 1, ry + rh * 0.5, rx + rw - 1, ry + rh * 0.5);
    noStroke();
  }
  pop();
}

function rgbToHexStr(r, g, b) {
  return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function hexStrToRgb(hex) {
  const clean = (hex || '#000000').replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function extractChartPaletteColors(maxColors = 16) {
  const counts = new Map();
  if (processedImg) {
    processedImg.loadPixels();
    const px = processedImg.pixels;
    for (let i = 0; i < px.length; i += 4) {
      const hex = rgbToHexStr(px[i], px[i + 1], px[i + 2]);
      counts.set(hex, (counts.get(hex) || 0) + 1);
    }
  }
  const sorted = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxColors)
    .map(([hex]) => hex);
  if (sorted.length === 0) return ['#000000', '#FFFFFF'];
  return sorted;
}

function refreshPaintSwatches() {
  const container = document.getElementById('paint-swatches');
  if (!container) return;
  const colors = extractChartPaletteColors(14);
  const activeHex = rgbToHexStr(paintBrushRgb[0], paintBrushRgb[1], paintBrushRgb[2]);
  if (!colors.includes(activeHex)) {
    paintBrushRgb = hexStrToRgb(colors[0]);
  }
  const currentHex = rgbToHexStr(paintBrushRgb[0], paintBrushRgb[1], paintBrushRgb[2]);

  container.innerHTML = colors.map(hex => {
    const active = hex === currentHex;
    return `<button type="button" class="paint-swatch-btn ${active ? 'active' : ''}" data-hex="${hex}" title="${hex}" aria-label="${hex}" style="background:${hex};"></button>`;
  }).join('');

  container.querySelectorAll('.paint-swatch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const hex = btn.getAttribute('data-hex');
      if (!hex) return;
      paintBrushRgb = hexStrToRgb(hex);
      container.querySelectorAll('.paint-swatch-btn').forEach(b => b.classList.toggle('active', b === btn));
    });
  });
}

function updatePaintHistoryButtons() {
  const btnUndo = document.getElementById('btn-paint-undo');
  const btnRedo = document.getElementById('btn-paint-redo');
  const btnReset = document.getElementById('btn-paint-reset');
  if (btnUndo) btnUndo.disabled = paintUndoStack.length === 0;
  if (btnRedo) btnRedo.disabled = paintRedoStack.length === 0;
  if (btnReset) btnReset.disabled = paintUndoStack.length === 0;
}

function snapshotProcessedPixels() {
  if (!processedImg) return null;
  processedImg.loadPixels();
  return new Uint8ClampedArray(processedImg.pixels);
}

function restoreProcessedPixels(buf) {
  if (!processedImg || !buf) return;
  processedImg.loadPixels();
  processedImg.pixels.set(buf);
  processedImg.updatePixels();
  analyzeLongFloats();
  updateLegend();
  generateWrittenInstructions();
  loop();
}

function setPaintMode(active) {
  paintModeActive = Boolean(active && processedImg);
  const bar = document.getElementById('paint-mode-bar');
  const btn = document.getElementById('btn-paint-mode');
  const container = document.getElementById('canvas-container');
  if (bar) bar.classList.toggle('hidden', !paintModeActive);
  if (btn) btn.classList.toggle('active', paintModeActive);
  if (container) container.classList.toggle('paint-cursor', paintModeActive);

  if (paintModeActive) {
    // Ensure chart view is active while painting
    viewMode = 'chart';
    const btnChart = document.getElementById('btn-tab-chart');
    const btnOrig = document.getElementById('btn-tab-original');
    if (btnChart) btnChart.classList.add('active');
    if (btnOrig) btnOrig.classList.remove('active');
    refreshPaintSwatches();
    updatePaintHistoryButtons();
    loop();
  }
}

function onChartGeneratedForMakerTools() {
  paintBasePixels = snapshotProcessedPixels();
  paintUndoStack = [];
  paintRedoStack = [];
  updatePaintHistoryButtons();
  refreshPaintSwatches();
  analyzeLongFloats();
}

function paintAtClientPos(clientX, clientY) {
  if (!paintModeActive || !processedImg || viewMode !== 'chart') return;
  const cnvEl = document.querySelector('#canvas-container canvas');
  if (!cnvEl) return;
  const rect = cnvEl.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;

  const canvasX = ((clientX - rect.left) / rect.width) * width;
  const canvasY = ((clientY - rect.top) / rect.height) * height;
  const params = getGridParams();
  if (!params) return;

  const gx = Math.floor((canvasX - params.offsetX) / params.cellSizeX);
  const gy = Math.floor((canvasY - params.offsetY) / params.cellSizeY);
  if (gx < 0 || gy < 0 || gx >= processedImg.width || gy >= processedImg.height) return;

  processedImg.loadPixels();
  const idx = (gx + gy * processedImg.width) * 4;
  if (
    processedImg.pixels[idx] === paintBrushRgb[0] &&
    processedImg.pixels[idx + 1] === paintBrushRgb[1] &&
    processedImg.pixels[idx + 2] === paintBrushRgb[2]
  ) {
    return;
  }

  processedImg.pixels[idx] = paintBrushRgb[0];
  processedImg.pixels[idx + 1] = paintBrushRgb[1];
  processedImg.pixels[idx + 2] = paintBrushRgb[2];
  processedImg.pixels[idx + 3] = 255;
  processedImg.updatePixels();
  paintStrokeDirty = true;
  analyzeLongFloats();
  loop();
}

function finishPaintStroke() {
  if (!paintIsDragging) return;
  paintIsDragging = false;
  if (paintStrokeDirty && paintStrokeBefore) {
    paintUndoStack.push(paintStrokeBefore);
    if (paintUndoStack.length > 40) paintUndoStack.shift();
    paintRedoStack = [];
    updatePaintHistoryButtons();
    updateLegend();
    generateWrittenInstructions();
  }
  paintStrokeBefore = null;
  paintStrokeDirty = false;
}

function undoPaintEdit() {
  if (paintUndoStack.length === 0 || !processedImg) return;
  paintRedoStack.push(snapshotProcessedPixels());
  restoreProcessedPixels(paintUndoStack.pop());
  updatePaintHistoryButtons();
}

function redoPaintEdit() {
  if (paintRedoStack.length === 0 || !processedImg) return;
  paintUndoStack.push(snapshotProcessedPixels());
  restoreProcessedPixels(paintRedoStack.pop());
  updatePaintHistoryButtons();
}

function resetPaintEdits() {
  if (!paintBasePixels || !processedImg) return;
  paintUndoStack = [];
  paintRedoStack = [];
  restoreProcessedPixels(new Uint8ClampedArray(paintBasePixels));
  updatePaintHistoryButtons();
  if (typeof showToast === 'function') {
    showToast(currentLanguage === 'pl' ? 'Przywrócono wygenerowany schemat' : 'Reverted manual stitch edits', 'info');
  }
}

function rotateLoadedImage90() {
  if (!img) return;
  const srcCanvas = img.canvas || img.elt;
  if (!srcCanvas) return;
  const rotCanvas = document.createElement('canvas');
  rotCanvas.width = img.height;
  rotCanvas.height = img.width;
  const ctx = rotCanvas.getContext('2d');
  ctx.translate(rotCanvas.width, 0);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(srcCanvas, 0, 0);

  const curFilename = (document.getElementById('status-filename') && document.getElementById('status-filename').textContent) || 'rotated.png';
  rotCanvas.toBlob((blob) => {
    if (!blob) return;
    blob.name = curFilename;
    executeUpload(blob);
    if (typeof showToast === 'function') {
      showToast(currentLanguage === 'pl' ? 'Obrócono obraz o 90°' : 'Rotated image 90°', 'info');
    }
  }, 'image/png');
}

function loadSampleMotif() {
  // Generate a crisp built-in Nordic star / botanical colorwork motif on the fly
  const c = document.createElement('canvas');
  c.width = 240;
  c.height = 240;
  const ctx = c.getContext('2d');

  // Deep indigo background
  ctx.fillStyle = '#1f2a44';
  ctx.fillRect(0, 0, 240, 240);

  // Subtle cream border frame
  ctx.strokeStyle = '#f7efe3';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 204, 204);

  // Rose-blossom outer diamond
  ctx.fillStyle = '#d9487b';
  ctx.beginPath();
  ctx.moveTo(120, 34);
  ctx.lineTo(206, 120);
  ctx.lineTo(120, 206);
  ctx.lineTo(34, 120);
  ctx.closePath();
  ctx.fill();

  // Warm cream 8-point Nordic star
  ctx.fillStyle = '#fdf8f0';
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8 - Math.PI / 2;
    const rad = i % 2 === 0 ? 74 : 28;
    const x = 120 + Math.cos(angle) * rad;
    const y = 120 + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();

  // Center jewel
  ctx.fillStyle = '#1f2a44';
  ctx.beginPath();
  ctx.arc(120, 120, 16, 0, Math.PI * 2);
  ctx.fill();

  c.toBlob((blob) => {
    if (!blob) return;
    blob.name = 'nordic-star-sample.png';
    if (widthSlider && widthInputVal) {
      widthSlider.value = 64;
      widthInputVal.value = 64;
    }
    executeUpload(blob);
  }, 'image/png');
}

function initPhase1MakerFeatures() {
  // 1. Custom swatch gauge inputs
  syncCustomGaugeVisibility();
  ['custom-gauge-sts', 'custom-gauge-rows'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => {
        if (processedImg) loop();
      });
    }
  });

  // 2. Fair Isle floats toggle & max float input
  const floatsChk = document.getElementById('floats-checkbox');
  if (floatsChk) {
    floatsChk.addEventListener('change', () => {
      analyzeLongFloats();
      loop();
    });
  }
  const maxFloatInput = document.getElementById('max-float-input');
  if (maxFloatInput) {
    maxFloatInput.addEventListener('input', () => {
      analyzeLongFloats();
      loop();
    });
  }

  // 3. Rotate 90° & Try-a-Sample buttons + extra machine/vector exporters
  const btnRotate = document.getElementById('btn-rotate-image');
  if (btnRotate) btnRotate.addEventListener('click', rotateLoadedImage90);

  const btnSample = document.getElementById('btn-try-sample');
  if (btnSample) btnSample.addEventListener('click', loadSampleMotif);

  const btnBmp = document.getElementById('btn-export-bmp');
  if (btnBmp && typeof export1BitBMP === 'function') btnBmp.addEventListener('click', export1BitBMP);

  const btnSvg = document.getElementById('btn-export-svg');
  if (btnSvg && typeof exportChartSVG === 'function') btnSvg.addEventListener('click', exportChartSVG);

  const btnCopyPng = document.getElementById('btn-copy-png');
  if (btnCopyPng && typeof copyChartPNG === 'function') btnCopyPng.addEventListener('click', copyChartPNG);

  // 4. Clipboard paste (Ctrl+V / Cmd+V)
  window.addEventListener('paste', (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type && items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          processUploadedFile(file);
          if (typeof showToast === 'function') {
            showToast(currentLanguage === 'pl' ? 'Wklejono obraz ze schowka' : 'Pasted image from clipboard', 'success');
          }
          return;
        }
      }
    }
  });

  // 5. Stitch Painting Mode controls & canvas listeners
  const btnPaint = document.getElementById('btn-paint-mode');
  if (btnPaint) {
    btnPaint.addEventListener('click', () => setPaintMode(!paintModeActive));
  }
  const btnPaintDone = document.getElementById('btn-paint-done');
  if (btnPaintDone) btnPaintDone.addEventListener('click', () => setPaintMode(false));

  const btnPaintUndo = document.getElementById('btn-paint-undo');
  if (btnPaintUndo) btnPaintUndo.addEventListener('click', undoPaintEdit);

  const btnPaintRedo = document.getElementById('btn-paint-redo');
  if (btnPaintRedo) btnPaintRedo.addEventListener('click', redoPaintEdit);

  const btnPaintReset = document.getElementById('btn-paint-reset');
  if (btnPaintReset) btnPaintReset.addEventListener('click', resetPaintEdits);

  const canvasContainer = document.getElementById('canvas-container');
  if (canvasContainer) {
    canvasContainer.addEventListener('mousedown', (e) => {
      if (!paintModeActive || e.button !== 0) return;
      paintIsDragging = true;
      paintStrokeBefore = snapshotProcessedPixels();
      paintStrokeDirty = false;
      paintAtClientPos(e.clientX, e.clientY);
    });
    canvasContainer.addEventListener('mousemove', (e) => {
      if (!paintIsDragging) return;
      paintAtClientPos(e.clientX, e.clientY);
    });
    canvasContainer.addEventListener('touchstart', (e) => {
      if (!paintModeActive || !e.touches || !e.touches[0]) return;
      e.preventDefault();
      paintIsDragging = true;
      paintStrokeBefore = snapshotProcessedPixels();
      paintStrokeDirty = false;
      paintAtClientPos(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
    canvasContainer.addEventListener('touchmove', (e) => {
      if (!paintIsDragging || !e.touches || !e.touches[0]) return;
      e.preventDefault();
      paintAtClientPos(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: false });
  }
  window.addEventListener('mouseup', finishPaintStroke);
  window.addEventListener('touchend', finishPaintStroke);

  window.addEventListener('keydown', (e) => {
    if (!paintModeActive) return;
    const isMod = e.ctrlKey || e.metaKey;
    if (isMod && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) redoPaintEdit();
      else undoPaintEdit();
    } else if (isMod && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      redoPaintEdit();
    }
  });

  // 6. Hub postMessage listeners (language sync + cross-tool image handoff)
  window.addEventListener('message', (event) => {
    const trusted = typeof window.isTrustedSoftwearOrigin === 'function'
      ? window.isTrustedSoftwearOrigin(event.origin)
      : (event.origin === window.location.origin || event.origin === 'https://softwear-lab.github.io');
    if (!trusted) return;
    if (!event.data || typeof event.data !== 'object') return;
    if (event.data.type === 'lang-change' && (event.data.lang === 'en' || event.data.lang === 'pl')) {
      if (event.data.lang !== currentLanguage && typeof window.syncAndSetLanguage === 'function') {
        window.syncAndSetLanguage(event.data.lang, false);
      }
    } else if (
      event.data.type === 'load-external-image' &&
      typeof event.data.dataUrl === 'string' &&
      event.data.dataUrl.startsWith('data:image/')
    ) {
      try {
        const blob = dataURLtoBlob(event.data.dataUrl);
        blob.name = event.data.filename || 'handoff-pattern.png';
        if (event.data.preferOriginal && colorModeSelect) {
          colorModeSelect.value = 'Original Colors';
          toggleConditionalFields();
          renderAlgorithmList();
        }
        if (event.data.cols && widthSlider && widthInputVal) {
          const targetW = Math.max(10, Math.min(300, parseInt(event.data.cols, 10) || 60));
          widthSlider.value = targetW;
          widthInputVal.value = targetW;
        }
        executeUpload(blob);
        if (typeof showToast === 'function') {
          showToast(
            currentLanguage === 'pl' ? 'Wczytano wzór z innego narzędzia' : 'Loaded pattern from studio tool',
            'success'
          );
        }
      } catch (err) {
        console.error('External image handoff error:', err);
      }
    }
  });
}

