/* script.js — ULTRA PRO v6.8.5 Часть 1 */
document.addEventListener("DOMContentLoaded", () => {
	const lens = document.getElementById('glass-lens');
	const selectBase = document.getElementById('select-base');
	const selectColor = document.getElementById('select-color');
	
	const rangeScale = document.getElementById('range-scale');
	const rangeChroma = document.getElementById('range-chroma');
	const rangeFreq = document.getElementById('range-freq');
	const rangeNoiseFreq = document.getElementById('range-noise-freq');
	const rangeNoiseOct = document.getElementById('range-noise-oct');
	
	const valScale = document.getElementById('val-scale');
	const valChroma = document.getElementById('val-chroma');
	const valFreq = document.getElementById('val-freq');
	const valNoiseFreq = document.getElementById('val-noise-freq');
	const valNoiseOct = document.getElementById('val-noise-oct');
	
	// Ссылки на кастомные тумблеры верхней панели (5 штук)
	const chkChroma = document.getElementById('chk-chroma-custom');
	const chkBlur = document.getElementById('chk-blur-custom');
	const chkNoise = document.getElementById('chk-noise-custom');
	const chkDyn = document.getElementById('chk-dyn-custom');
	const chkAniso = document.getElementById('chk-aniso-custom');
	
	// Ссылки на тумблеры нижней веб-зоны
	const webAnisoToggle = document.getElementById('web-aniso-toggle');
	const webRayToggle = document.getElementById('web-ray-toggle');
	
	const groupChromaScale = document.getElementById('group-chroma-scale');
	const groupWaveFreq = document.getElementById('group-wave-freq');
	const groupNoiseFreq = document.getElementById('group-noise-freq');
	const groupNoiseOct = document.getElementById('group-noise-oct');

	// Размеры линзы из CSS
	const computedStyle = getComputedStyle(document.documentElement);
	const size = parseInt(computedStyle.getPropertyValue('--lens-size')) || 300;

	// Пул фильтров для создания безопасных полей (Расширен до 7 матриц)
	const filterNodes = [
		document.getElementById('filter-global-wave-noise'),
		document.getElementById('filter-base-matrix1'),
		document.getElementById('filter-base-matrix2'),
		document.getElementById('filter-base-matrix3'),
		document.getElementById('filter-base-matrix4'),
		document.getElementById('filter-base-matrix5'),
		document.getElementById('filter-base-matrix6'),
		document.getElementById('filter-base-matrix7'),
		document.getElementById('filter-base-normal1'),
		document.getElementById('filter-base-normal2'),
		document.getElementById('filter-base-normal3'),
		document.getElementById('filter-base-wave'),
		document.getElementById('filter-base-crystal'),
		document.getElementById('filter-chromatic-engine'),
		document.getElementById('filter-ray-tracing'),
		document.getElementById('filter-anisotropic-sharp')
	];
	filterNodes.forEach(f => {
		if (f) {
			f.setAttribute('x', '-40');
			f.setAttribute('y', '-40');
			f.setAttribute('width', (size + 80).toString());
			f.setAttribute('height', (size + 80).toString());
		}
	});

	// Масштабирование feImage подложек (Все 7 матриц + общая призма)
	const imageNodes = [
		document.getElementById('img-matrix1'),
		document.getElementById('img-matrix2'),
		document.getElementById('img-matrix3'),
		document.getElementById('img-matrix4'),
		document.getElementById('img-matrix5'),
		document.getElementById('img-matrix6'),
		document.getElementById('img-matrix7'),
		document.getElementById('img-norm1'),
		document.getElementById('img-norm2'),
		document.getElementById('img-norm3'),
		document.getElementById('img-chroma-shared')
	];
	imageNodes.forEach(img => {
		if (img) {
			img.setAttribute('width', size.toString());
			img.setAttribute('height', size.toString());
		}
	});

	// КАРТА СИНХРОНИЗАЦИИ ДЛЯ СКВОЗНОЙ АБЕРРАЦИИ (Поддержка 7 матриц)
	const baseImageSrcs = {
		'matrix1': 'img-matrix1',
		'matrix2': 'img-matrix2',
		'matrix3': 'img-matrix3',
		'matrix4': 'img-matrix4',
		'matrix5': 'img-matrix5',
		'matrix6': 'img-matrix6',
		'matrix7': 'img-matrix7',
		'normal1': 'img-norm1',
		'normal2': 'img-norm2',
		'normal3': 'img-norm3'
	};

	// ЦЕНТРАЛЬНЫЙ МОДУЛЬНЫЙ СБОРЩИК ЦЕПОЧКИ BACKDROP-FILTER
	function renderLens() {
		let filterChain = [];
		const baseType = selectBase.value;

		// Сквозная передача сорса активной Base64-матрицы в хроматический движок
		const imgChromaShared = document.getElementById('img-chroma-shared');
		if (imgChromaShared) {
			if (baseImageSrcs[baseType]) {
				const activeImgNode = document.getElementById(baseImageSrcs[baseType]);
				if (activeImgNode) imgChromaShared.setAttribute('href', activeImgNode.getAttribute('href'));
			} else {
				// Если растровой матрицы нет, сбрасываем подложку в прозрачный пиксель
				imgChromaShared.setAttribute('href', 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=');
			}
		}

		// СИНХРОНИЗАЦИЯ ПОДМЕШИВАНИЯ ШУМА ВНУТРЬ АБЕРРАЦИИ
		const chromaNoiseBlend = document.getElementById('chromaNoiseBlend');
		if (chromaNoiseBlend) {
			if (chkNoise.classList.contains('active')) {
				// Включаем наложение шума на базовую карту спектра
				chromaNoiseBlend.setAttribute('mode', 'overlay');
			} else {
				// Выключаем шум для спектра (аберрация берет чистую базовую карту)
				chromaNoiseBlend.setAttribute('mode', 'normal');
			}
		}

		// 1. Модуляция волнового шума искажений (Тумблер "Шум волн")
		if (chkNoise.classList.contains('active')) {
			filterChain.push('url(#filter-global-wave-noise)');
			groupNoiseFreq.style.display = 'block';
			groupNoiseOct.style.display = 'block';
		} else {
			groupNoiseFreq.style.display = 'none';
			groupNoiseOct.style.display = 'none';
		}

		// 2. Базовая геометрическая дисторсия
		if (baseType !== 'none') {
			filterChain.push(`url(#filter-base-${baseType})`);
		}

		// 3. Сквозная призматическая аберрация (Берет уже объединенную с шумом карту!)
		if (chkChroma.classList.contains('active')) {
			filterChain.push('url(#filter-chromatic-engine)');
			groupChromaScale.style.display = 'block';
		} else {
			groupChromaScale.style.display = 'none';
		}

		// 4. Глянцевый блик Френеля
		if (webRayToggle.classList.contains('active')) {
			filterChain.push('url(#filter-ray-tracing)');
		}

		// 5. Блюр CSS
		if (chkBlur.classList.contains('active')) {
			filterChain.push('blur(5px)');
		}

		// 6. Анизотропная сверхчеткость
		if (chkAniso.classList.contains('active') || webAnisoToggle.classList.contains('active')) {
			filterChain.push('url(#filter-anisotropic-sharp)');
		}

		// 7. Цветофильтр
		const colorType = selectColor.value;
		if (colorType !== 'transparent') {
			filterChain.push(`url(#matrix-${colorType})`);
		}

		lens.style.backdropFilter = filterChain.join(' ');
	}


	
	// Карта соответствия опций выпадающего списка и ID тегов feDisplacementMap (Все 7 Матриц)
	const displacementMapIds = {
		'matrix1': 'disp-matrix1',
		'matrix2': 'disp-matrix2',
		'matrix3': 'disp-matrix3',
		'matrix4': 'disp-matrix4',
		'matrix5': 'disp-matrix5',
		'matrix6': 'disp-matrix6',
		'matrix7': 'disp-matrix7',
		'normal1': 'disp-norm1',
		'normal2': 'disp-norm2',
		'normal3': 'disp-norm3',
		'wave': 'disp-wave',
		'crystal': 'disp-crystal'
	};

	// Функция-помощник для связывания кастомных тумблеров верхней панели
	function setupToggle(wrapperId, toggleNode) {
		const el = document.getElementById(wrapperId);
		if (el) {
			el.addEventListener('click', (e) => {
				e.stopPropagation();
				toggleNode.classList.toggle('active');
				renderLens();
			});
		}
	}

	setupToggle('toggle-chroma-root', chkChroma);
	setupToggle('toggle-blur-root', chkBlur);
	setupToggle('toggle-noise-root', chkNoise);
	setupToggle('toggle-dyn-root', chkDyn);
	setupToggle('toggle-aniso-root', chkAniso);

	// Связывание нижних тестовых тумблеров веб-страницы
	const webAnisoRoot = document.getElementById('web-aniso-root');
	if (webAnisoRoot) {
		webAnisoRoot.addEventListener('click', (e) => {
			e.stopPropagation();
			webAnisoToggle.classList.toggle('active');
			if (webAnisoToggle.classList.contains('active')) chkAniso.classList.add('active');
			else chkAniso.classList.remove('active');
			renderLens();
		});
	}

	const webRayRoot = document.getElementById('web-ray-root');
	if (webRayRoot) {
		webRayRoot.addEventListener('click', (e) => {
			e.stopPropagation();
			webRayToggle.classList.toggle('active');
			renderLens();
		});
	}

	// ОБРАБОТЧИКИ ИЗМЕНЕНИЙ ПОЛЗУНКОВ И СПИСКОВ
	
	// Ползунок силы дисторсии (управляет масштабным коэффициентом)
	rangeScale.addEventListener('input', (e) => {
		const val = e.target.value;
		valScale.innerText = val;
		
		const currentBase = selectBase.value;
		const targetDispId = displacementMapIds[currentBase];
		if (targetDispId) {
			const dispNode = document.getElementById(targetDispId);
			if (dispNode) dispNode.setAttribute('scale', val);
		}
	});

	// Ползунок аберрации (симметричный сдвиг каналов RGB)
	rangeChroma.addEventListener('input', (e) => {
		const val = parseInt(e.target.value);
		valChroma.innerText = val.toString();
		
		const dispR = document.getElementById('disp-chroma-r');
		const dispB = document.getElementById('disp-chroma-b');
		
		if (dispR) dispR.setAttribute('scale', (-val).toString());
		if (dispB) dispB.setAttribute('scale', val.toString());
	});

	// Ползунок частоты базовых волн (Live-режим Жидкая Волна)
	rangeFreq.addEventListener('input', (e) => {
		const val = e.target.value;
		valFreq.innerText = val;
		
		const turb = document.getElementById('waveTurbulence');
		if (turb) turb.setAttribute('baseFrequency', val);
	});

	// Ползунки волнового шума матрицы (Обновляют оба генератора шума синхронно!)
	rangeNoiseFreq.addEventListener('input', (e) => {
		const val = e.target.value;
		valNoiseFreq.innerText = val;
		
		const globalNoiseTurb = document.getElementById('globalNoiseTurb');
		const chromaNoiseTurb = document.getElementById('chromaNoiseTurb');
		if (globalNoiseTurb) globalNoiseTurb.setAttribute('baseFrequency', val);
		if (chromaNoiseTurb) chromaNoiseTurb.setAttribute('baseFrequency', val);
	});

	rangeNoiseOct.addEventListener('input', (e) => {
		const val = e.target.value;
		valNoiseOct.innerText = val;
		
		const globalNoiseTurb = document.getElementById('globalNoiseTurb');
		const chromaNoiseTurb = document.getElementById('chromaNoiseTurb');
		if (globalNoiseTurb) globalNoiseTurb.setAttribute('numOctaves', val);
		if (chromaNoiseTurb) chromaNoiseTurb.setAttribute('numOctaves', val);
	});

	// Изменение базовой оптической матрицы в выпадающем списке
	selectBase.addEventListener('change', (e) => {
		const baseType = e.target.value;
		
		if (baseType === 'wave') {
			groupWaveFreq.style.display = 'block';
		} else {
			groupWaveFreq.style.display = 'none';
		}
		
		const targetDispId = displacementMapIds[baseType];
		if (targetDispId) {
			const dispNode = document.getElementById(targetDispId);
			if (dispNode) {
				const currentScale = dispNode.getAttribute('scale') || 40;
				rangeScale.value = currentScale;
				valScale.innerText = currentScale;
			}
		}
		renderLens();
	});

	selectColor.addEventListener('change', renderLens);

	// Изоляция кликов по верхней панели управления от экрана
	document.getElementById('ui-panel').addEventListener('click', (e) => {
		e.stopPropagation();
	});

	// Глобальный циклический клик по экрану для быстрой смены цвета
	window.addEventListener('click', () => {
		const options = selectColor.options;
		let nextIndex = (selectColor.selectedIndex + 1) % options.length;
		selectColor.selectedIndex = nextIndex;
		renderLens();
	});

	// ИНТЕРАКТИВНОЕ СЛЕДОВАНИЕ ЛИНЗЫ И ДИНАМИЧЕСКИЙ БЛИК ФРЕНЕЛЯ ОТ МЫШИ
	const lightSource = document.getElementById('lightSource');

	window.addEventListener('mousemove', (e) => {
		// 1. Позиционируем физическую лупу на экране
		lens.style.left = `${e.clientX - size / 2}px`;
		lens.style.top = `${e.clientY - size / 2}px`;

		// 2. Смещение 3D-источника света на полусфере блика лупы
		if (webRayToggle.classList.contains('active') && lightSource) {
			const rect = lens.getBoundingClientRect();
			const mouseXInLens = e.clientX - rect.left;
			const mouseYInLens = e.clientY - rect.top;
			
			lightSource.setAttribute('x', mouseXInLens.toString());
			lightSource.setAttribute('y', mouseYInLens.toString());
		}
	});

	// --- СИСТЕМА ДИНАМИЧЕСКОЙ СИНХРОННОЙ АНИМАЦИИ В РЕАЛЬНОМ ВРЕМЕНИ ---
	const waveTurbulence = document.getElementById('waveTurbulence');
	const globalNoiseTurb = document.getElementById('globalNoiseTurb');
	const chromaNoiseTurb = document.getElementById('chromaNoiseTurb');
	let animationStartTime = performance.now();

	function animateWaves() {
		const elapsedTime = (performance.now() - animationStartTime) * 0.001;

		// 1. Анимация Live-режима "Жидкая Волна" (покачивается при выборе в списке)
		if (selectBase.value === 'wave' && waveTurbulence) {
			const baseFreqAttr = rangeFreq.value; 
			const baseF = parseFloat(baseFreqAttr) || 0.02;
			const currentFrequencyX = baseF + Math.sin(elapsedTime * 0.8) * (baseF * 0.2);
			const currentFrequencyY = baseF + Math.cos(elapsedTime * 0.5) * (baseF * 0.15);
			waveTurbulence.setAttribute('baseFrequency', `${currentFrequencyX} ${currentFrequencyY}`);
		}

		// 2. УПРАВЛЯЕМАЯ ЖИВАЯ ДИНАМИКА ДЛЯ ТУМБЛЕРА "ШУМ ВОЛН"
		// Шум оживает синхронно в базовом режиме и в спектре аберрации, когда включены "Шум волн" + "Динамика"
		if (chkNoise.classList.contains('active') && chkDyn.classList.contains('active')) {
			const noiseFreqAttr = rangeNoiseFreq.value;
			const noiseF = parseFloat(noiseFreqAttr) || 0.11;
			
			const currentNoiseX = noiseF + Math.sin(elapsedTime * 1.4) * (noiseF * 0.2);
			const currentNoiseY = noiseF + Math.cos(elapsedTime * 1.1) * (noiseF * 0.15);
			const currentFreqString = `${currentNoiseX} ${currentNoiseY}`;
			
			if (globalNoiseTurb) globalNoiseTurb.setAttribute('baseFrequency', currentFreqString);
			if (chromaNoiseTurb) chromaNoiseTurb.setAttribute('baseFrequency', currentFreqString);
		}

		requestAnimationFrame(animateWaves);
	}

	// СТАРТОВАЯ ИНИЦИАЛИЗАЦИЯ СТЕНДА
	renderLens();
	animateWaves();
});
