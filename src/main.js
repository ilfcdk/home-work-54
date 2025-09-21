/*
 *
 * #1
 *
 * Технічне завдання для розробки функції "asyncOperationDemo"
 *
 * Задача:
 * Розробити функцію, яка ілюструє використання асинхронних API Node.js: process.nextTick, setImmediate, і setTimeout.
 * Функція має демонструвати порядок виконання асинхронних операцій в контексті циклу подій Node.js та забезпечувати документацію процесу через систематичне логування.
 *
 * Функціональні вимоги:
 * 1. Вхідні параметри:
 *  - `callback`: Функція зворотнього виклику, яка буде викликана після кожного асинхронного виклику з відповідним ідентифікатором операції.
 *
 * 2. Операції з асинхронним кодом:
 *  - Використання `process.nextTick` для демонстрації миттєвого асинхронного виконання коду після поточних операцій.
 *  - Використання `setImmediate` для демонстрації планування виконання коду на наступний цикл подій.
 *  - Використання `setTimeout` з затримкою `0` для демонстрації виконання коду після всіх запланованих `immediate` і перед наступними ітераціями циклу подій.
 *
 * 3. Логування:
 *  - Логування "Перший виклик" на початку виконання функції.
 *  - Логування "Виконано nextTick", "Виконано setImmediate", і "Виконано setTimeout" під час виконання відповідних асинхронних операцій.
 *  - Логування "Останній виклик" після ініціації всіх асинхронних операцій, але до їх завершення.
 *  - Використання зворотнього виклику для передачі результату кожної асинхронної операції.
 *  - Логування "Завершено виконання: [operation]" після кожної асинхронної дії.
 *
 * Технічні вимоги:
 * - Використання сучасних можливостей JavaScript (ES6+), зокрема асинхронних функцій (async/await) за необхідності.
 * - Належне управління асинхронними процесами та виключеннями для забезпечення коректного виконання функціоналу.
 * - Код має бути чистим, добре структурованим, з логічною структурою та зрозумілими назвами змінних та функцій.
 * - Підготовка функції для легкої інтеграції у тести, використовуючи JEST для мокування залежностей і перевірки поведінки функції.
 *
 */

/**
 * Демонстрація порядку виконання в Node.js:
 * 1) process.nextTick — мікротаски (виконується перед переходом у phases event loop)
 * 2) setTimeout(0) — timers phase (зазвичай випереджає setImmediate, якщо обидва поставлені з одного тіку)
 * 3) setImmediate — check phase
 *
 * ПРИМІТКА: порядок між setTimeout(0) та setImmediate може відрізнятися,
 * якщо планування відбувається всередині I/O-колбеків.
 */

function asyncOperationDemo(callback) {
  if (typeof callback !== 'function') {
    throw new TypeError('Параметр "callback" має бути функцією');
  }

  console.log('Перший виклик');

  // Збираємо результати для зручності інтеграції з тестами (можна await-ити повернений Promise)
  const results = [];
  let resolvePromise;
  const doneAll = new Promise((resolve) => { resolvePromise = resolve; });

  const finalize = (operation) => {
    results.push(operation);
    // Використовуємо колбек після кожної операції
    try {
      callback(operation);
    } catch (err) {
      // Не падаємо через помилки в користувацькому callback
      if (typeof process?.emitWarning === 'function') {
        process.emitWarning(err, { code: 'ASYNC_DEMO_CALLBACK_ERROR' });
      } else {
        console.warn('Помилка у callback:', err);
      }
    }
    console.log(`Завершено виконання: ${operation}`);
    if (results.length === 3) {
      resolvePromise(results);
    }
  };

  // 1) nextTick — мікротаска після поточного стеку
  process.nextTick(() => {
    console.log('Виконано nextTick');
    finalize('nextTick');
  });

  // 2) setImmediate — наступний цикл (check phase)
  setImmediate(() => {
    console.log('Виконано setImmediate');
    finalize('setImmediate');
  });

  // 3) setTimeout(0) — timers phase
  setTimeout(() => {
    console.log('Виконано setTimeout');
    finalize('setTimeout');
  }, 0);

  console.log('Останній виклик');

  // Дозволяє у тестах: await asyncOperationDemo(cb)
  return doneAll;
}

// Приклад використання:
asyncOperationDemo((operation) => {
  console.log(`Завершено виконання: ${operation}`);
});

export { asyncOperationDemo };

