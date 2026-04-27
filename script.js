// Объект с единицами и коэффициентами перевода к базовой единице
const conversionData = {
    length: {
        baseUnit: 'm',
        units: {
            'km': 1000,
            'm': 1,
            'cm': 0.01,
            'mile': 1609.34,
            'ft': 0.3048,
            'in': 0.0254
        },
        labels: {
            'km': 'км', 'm': 'м', 'cm': 'см', 'mile': 'миль', 'ft': 'фут', 'in': 'дюйм'
        }
    },
    mass: {
        baseUnit: 'kg',
        units: {
            'kg': 1,
            'g': 0.001,
            'lb': 0.453592,
            'oz': 0.0283495
        },
        labels: {
            'kg': 'кг', 'g': 'г', 'lb': 'фунт', 'oz': 'унция'
        }
    },
    temperature: {
        // Температура обрабатывается отдельно
        units: ['celsius', 'fahrenheit', 'kelvin'],
        labels: {
            'celsius': '°C', 'fahrenheit': '°F', 'kelvin': 'K'
        }
    },
    volume: {
        baseUnit: 'l',
        units: {
            'l': 1,
            'ml': 0.001,
            'gal_us': 3.78541,
            'm3': 1000
        },
        labels: {
            'l': 'л', 'ml': 'мл', 'gal_us': 'галлон (US)', 'm3': 'м³'
        }
    },
    time: {
        baseUnit: 's',
        units: {
            's': 1,
            'min': 60,
            'h': 3600,
            'day': 86400
        },
        labels: {
            's': 'сек', 'min': 'мин', 'h': 'ч', 'day': 'дни'
        }
    }
};

// Функция обновления списков единиц измерения в зависимости от выбранной категории
function updateUnitSelectors() {
    const category = document.getElementById('category').value;
    const fromSelect = document.getElementById('fromUnit');
    const toSelect = document.getElementById('toUnit');
    
    let unitsList = [];
    let labels = {};
    
    if (category === 'temperature') {
        unitsList = conversionData.temperature.units;
        labels = conversionData.temperature.labels;
    } else {
        unitsList = Object.keys(conversionData[category].units);
        labels = conversionData[category].labels;
    }
    
    // Сохраняем текущие выбранные значения (если они есть)
    const oldFrom = fromSelect.value;
    const oldTo = toSelect.value;
    
    // Очищаем и заполняем select для исходной единицы
    fromSelect.innerHTML = '';
    unitsList.forEach(unit => {
        const option = document.createElement('option');
        option.value = unit;
        option.textContent = labels[unit] || unit;
        fromSelect.appendChild(option);
    });
    
    // Заполняем select для целевой единицы
    toSelect.innerHTML = '';
    unitsList.forEach(unit => {
        const option = document.createElement('option');
        option.value = unit;
        option.textContent = labels[unit] || unit;
        toSelect.appendChild(option);
    });
    
    // Восстанавливаем предыдущие значения, если они валидны в новой категории
    if (unitsList.includes(oldFrom)) fromSelect.value = oldFrom;
    if (unitsList.includes(oldTo)) toSelect.value = oldTo;
    
    // Автоматически выполняем конвертацию после смены категории
    convert();
}

// Конвертация для температуры (особые формулы)
function convertTemperature(value, fromUnit, toUnit) {
    let celsius;
    
    // Приводим к Цельсию
    if (fromUnit === 'celsius') celsius = value;
    else if (fromUnit === 'fahrenheit') celsius = (value - 32) * 5/9;
    else if (fromUnit === 'kelvin') celsius = value - 273.15;
    
    // Переводим из Цельсия в нужную единицу
    if (toUnit === 'celsius') return celsius;
    else if (toUnit === 'fahrenheit') return celsius * 9/5 + 32;
    else if (toUnit === 'kelvin') return celsius + 273.15;
    
    return value;
}

// Общая функция конвертации
function convert() {
    const category = document.getElementById('category').value;
    const fromUnit = document.getElementById('fromUnit').value;
    const toUnit = document.getElementById('toUnit').value;
    const inputElem = document.getElementById('inputValue');
    let value = parseFloat(inputElem.value);
    
    const resultDiv = document.getElementById('resultValue');
    const resultUnitSpan = document.getElementById('resultUnit');
    const errorDiv = document.getElementById('errorMessage');
    
    // Сброс ошибки
    errorDiv.textContent = '';
    
    // Валидация ввода
    if (isNaN(value) || inputElem.value.trim() === '') {
        errorDiv.textContent = 'Ошибка: введите корректное числовое значение';
        resultDiv.textContent = '?';
        resultUnitSpan.textContent = '';
        return;
    }
    
    // Проверка на отрицательные значения для абсолютных единиц (кроме температуры)
    if (category !== 'temperature' && value < 0) {
        errorDiv.textContent = 'Ошибка: значение не может быть отрицательным';
        resultDiv.textContent = '?';
        resultUnitSpan.textContent = '';
        return;
    }
    
    let result;
    let resultUnitLabel = '';
    
    try {
        if (category === 'temperature') {
            result = convertTemperature(value, fromUnit, toUnit);
            resultUnitLabel = conversionData.temperature.labels[toUnit];
        } else {
            const data = conversionData[category];
            const inBase = value * data.units[fromUnit];
            result = inBase / data.units[toUnit];
            resultUnitLabel = data.labels[toUnit];
        }
        
        // Округление до 4 знаков
        result = Math.round(result * 10000) / 10000;
        
        resultDiv.textContent = result;
        resultUnitSpan.textContent = resultUnitLabel;
    } catch (e) {
        errorDiv.textContent = 'Ошибка при конвертации';
        resultDiv.textContent = '?';
        resultUnitSpan.textContent = '';
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    // Проверяем, что мы на странице конвертера (есть нужные элементы)
    const categorySelect = document.getElementById('category');
    if (categorySelect) {
        // Заполняем единицы для категории по умолчанию (Длина)
        updateUnitSelectors();
        
        // Вешаем обработчики событий (кнопка удалена, конвертация по вводу/изменению)
        categorySelect.addEventListener('change', updateUnitSelectors);
        document.getElementById('fromUnit').addEventListener('change', convert);
        document.getElementById('toUnit').addEventListener('change', convert);
        document.getElementById('inputValue').addEventListener('input', convert);
        
        // Выполняем первую конвертацию
        convert();
    }
});