(() => {
  "use strict";

  const BASE_PRICE = 100;
  const MAX_TOTAL_PRICE = 380;
  const INITIAL_HINT = "Оберіть параметри, щоб побачити ціну";
  const initializationKey = Symbol.for("candlesvit.candleBuilder.initialized");

  const optionTables = {
    color: new Map([
      ["white", { label: "білий", price: 0 }],
      ["cream", { label: "кремовий", price: 0 }],
      ["pink", { label: "рожевий", price: 0 }],
      ["green", { label: "зелений", price: 0 }]
    ]),
    size: new Map([
      ["small", { label: "малий", price: 0 }],
      ["medium", { label: "середній", price: 50 }],
      ["large", { label: "великий", price: 100 }]
    ]),
    scent: new Map([
      ["none", { label: "без аромату", price: 0 }],
      ["cherry", { label: "вишня", price: 30 }],
      ["black-sea", { label: "Чорне море", price: 30 }],
      ["caramel", { label: "карамель", price: 30 }],
      ["mandarin", { label: "мандарин", price: 30 }],
      ["banana", { label: "банан", price: 30 }],
      ["pineapple", { label: "ананас", price: 30 }]
    ]),
    vessel: new Map([
      ["none", { label: "без посудини", price: 0 }],
      ["glass", { label: "скляна", price: 40 }],
      ["ceramic", { label: "керамічна", price: 70 }]
    ]),
    shape: new Map([
      ["cylinder", { label: "циліндрична", price: 0 }],
      ["square", { label: "квадратна", price: 0 }],
      ["bear", { label: "ведмедик", price: 30 }],
      ["heart", { label: "серце", price: 30 }],
      ["cupcake", { label: "кекс", price: 30 }]
    ]),
    giftWrap: new Map([
      ["yes", { label: "потрібне", price: 50 }],
      ["no", { label: "не потрібне", price: 0 }]
    ])
  };

  const fieldDefinitions = [
    { key: "color", kind: "radio", label: "колір свічки", summaryLabel: "Колір свічки", table: optionTables.color },
    { key: "size", kind: "select", label: "розмір", summaryLabel: "Розмір", table: optionTables.size },
    { key: "scent", kind: "select", label: "аромат", summaryLabel: "Аромат", table: optionTables.scent },
    { key: "vessel", kind: "select", label: "посудина", summaryLabel: "Посудина", table: optionTables.vessel },
    { key: "shape", kind: "select", label: "форму свічки", summaryLabel: "Форма", table: optionTables.shape },
    { key: "giftWrap", kind: "checkbox", label: "подарункове пакування", summaryLabel: "Пакування", table: optionTables.giftWrap }
  ];

  function namespaceInstanceIds(root, instanceIndex) {
    if (instanceIndex === 0) return;

    const nodes = [root, ...root.querySelectorAll("*")];
    const idMap = new Map();
    const usedIds = new Set();
    const prefix = `${root.id || "candle-builder"}-${instanceIndex + 1}`;

    nodes.forEach((element) => {
      if (!element.id) return;

      const originalId = element.id;
      let nextId = `${prefix}-${originalId}`;
      let suffix = 2;
      while (usedIds.has(nextId) || document.getElementById(nextId)) {
        nextId = `${prefix}-${originalId}-${suffix}`;
        suffix += 1;
      }

      usedIds.add(nextId);
      if (!idMap.has(originalId)) idMap.set(originalId, nextId);
      element.id = nextId;
    });

    const referenceAttributes = ["for", "aria-describedby", "aria-labelledby", "aria-controls", "aria-errormessage"];
    nodes.forEach((element) => {
      referenceAttributes.forEach((attribute) => {
        const value = element.getAttribute(attribute);
        if (!value) return;

        const references = value.split(/\s+/).map((id) => idMap.get(id) || id);
        element.setAttribute(attribute, references.join(" "));
      });
    });
  }

  function showSetupError(root, message) {
    const output = root.querySelector('[data-candle-output="error"]');
    if (output instanceof HTMLElement) {
      output.textContent = message;
      output.hidden = false;
    }
    console.error(`[CandleSvit] ${message}`);
  }

  function initializeCandleBuilder(root, instanceIndex) {
    if (!(root instanceof HTMLElement) || root[initializationKey]) return;
    root[initializationKey] = true;
    namespaceInstanceIds(root, instanceIndex);

    const form = root.querySelector("form");
    const summaryOutput = root.querySelector('[data-candle-output="summary"]');
    const priceOutput = root.querySelector('[data-candle-output="price"]');
    const errorOutput = root.querySelector('[data-candle-output="error"]');
    const statusOutput = root.querySelector('[data-candle-output="status"]');
    const submitButton = root.querySelector("[data-candle-submit]");
    const quantityInput = root.querySelector("[data-candle-quantity]");
    const quantityError = root.querySelector("[data-candle-quantity-error]");
    const priceLabel = root.querySelector("[data-candle-price-label]");
    const setupProblems = [];

    if (!(form instanceof HTMLFormElement)) setupProblems.push("форму конструктора");
    if (!(summaryOutput instanceof HTMLElement)) setupProblems.push("блок опису свічки");
    if (!(priceOutput instanceof HTMLElement)) setupProblems.push("блок ціни");
    if (!(errorOutput instanceof HTMLElement)) setupProblems.push("область помилок");
    if (!(statusOutput instanceof HTMLElement)) setupProblems.push("область статусу");
    if (!(submitButton instanceof HTMLButtonElement)) setupProblems.push("кнопку замовлення");
    if (!(quantityInput instanceof HTMLInputElement) || quantityInput.type !== "number") setupProblems.push("поле кількості");
    if (!(quantityError instanceof HTMLElement)) setupProblems.push("повідомлення про помилку кількості");
    if (!(priceLabel instanceof HTMLElement)) setupProblems.push("підпис підсумкової вартості");

    const fields = fieldDefinitions.map((definition) => {
      const controls = [...root.querySelectorAll(`[data-candle-field="${definition.key}"]`)];
      const error = root.querySelector(`[data-candle-error="${definition.key}"]`);
      let control = null;

      if (definition.kind === "radio") {
        control = root.querySelector(`[data-candle-group="${definition.key}"]`);
        if (!(control instanceof HTMLElement)
          || controls.length !== definition.table.size
          || !controls.every((input) => input instanceof HTMLInputElement && input.type === "radio")) {
          setupProblems.push(`поле «${definition.label}»`);
        } else {
          const availableValues = new Set(controls.map((input) => input.value));
          if ([...definition.table.keys()].some((value) => !availableValues.has(value))) {
            setupProblems.push(`варіанти поля «${definition.label}»`);
          }
        }
      } else if (definition.kind === "select") {
        control = controls[0];
        if (controls.length !== 1 || !(control instanceof HTMLSelectElement)) {
          setupProblems.push(`поле «${definition.label}»`);
        } else {
          const availableValues = new Set([...control.options].map((option) => option.value));
          if ([...definition.table.keys()].some((value) => !availableValues.has(value))) {
            setupProblems.push(`варіанти поля «${definition.label}»`);
          }
        }
      } else {
        control = controls[0];
        if (controls.length !== 1 || !(control instanceof HTMLInputElement) || control.type !== "checkbox") {
          setupProblems.push(`поле «${definition.label}»`);
        }
      }

      if (!(error instanceof HTMLElement)) {
        setupProblems.push(`повідомлення про помилку поля «${definition.label}»`);
      }

      return { ...definition, control, controls, error };
    });

    if (setupProblems.length > 0) {
      showSetupError(root, `Не вдалося запустити конструктор. Перевірте: ${setupProblems.join(", ")}.`);
      return;
    }

    form.noValidate = true;
    let submitAttempted = false;

    function getValue(field) {
      if (field.kind === "radio") {
        return field.controls.find((input) => input.checked)?.value || "";
      }
      if (field.kind === "checkbox") {
        return field.control.checked ? "yes" : "no";
      }
      return field.control.value;
    }

    function isSafePriceComponent(price) {
      return Number.isFinite(price)
        && Number.isSafeInteger(price)
        && price >= 0
        && price <= MAX_TOTAL_PRICE;
    }

    function getQuantity() {
      const quantity = Number(quantityInput.value);
      return Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= 30
        ? quantity
        : null;
    }

    function updateQuantityError(quantity) {
      const invalid = quantity === null;
      priceLabel.textContent = `Підсумкова вартість (${quantity === null ? "—" : quantity} шт)`;
      quantityError.textContent = invalid
        ? "Вкажіть кількість від 1 до 30."
        : "";
      quantityError.hidden = !invalid;
      quantityInput.setAttribute("aria-invalid", String(invalid));
    }

    function updateFieldError(field, value, option) {
      const invalid = !option;
      const shouldShow = invalid && (submitAttempted || value !== "");
      let message = "";

      if (shouldShow) {
        message = value === ""
          ? `Оберіть ${field.label}.`
          : `Оберіть доступний варіант для поля «${field.label}».`;
      }

      field.error.textContent = message;
      field.error.hidden = message.length === 0;
      field.control.setAttribute("aria-invalid", String(message.length > 0));
      field.controls.forEach((control) => {
        control.setAttribute("aria-invalid", String(message.length > 0));
      });
    }

    function renderCandle() {
      const quantity = getQuantity();
      updateQuantityError(quantity);

      const selections = fields.map((field) => {
        const value = getValue(field);
        const option = field.table.get(value);
        return { field, value, option };
      });

      selections.forEach(({ field, value, option }) => {
        updateFieldError(field, value, option);
      });

      const invalidSelections = selections.filter(({ option }) => !option);
      if (invalidSelections.length > 0) {
        summaryOutput.textContent = INITIAL_HINT;
        priceOutput.textContent = "— грн";
        const hasInvalidNonEmptyValue = invalidSelections.some(({ value }) => value !== "");
        const shouldShowGlobalError = submitAttempted || hasInvalidNonEmptyValue;
        errorOutput.textContent = shouldShowGlobalError
          ? "Перевірте вибрані параметри та заповніть поля перед замовленням."
          : "";
        errorOutput.hidden = !shouldShowGlobalError;
        submitButton.disabled = true;
        submitButton.textContent = "Додати до кошика";
        return null;
      }

      const prices = [BASE_PRICE, ...selections.map(({ option }) => option.price)];
      if (!prices.every(isSafePriceComponent)) {
        summaryOutput.textContent = INITIAL_HINT;
        priceOutput.textContent = "— грн";
        errorOutput.textContent = "Не вдалося перевірити вартість. Оновіть сторінку або спробуйте пізніше.";
        errorOutput.hidden = false;
        submitButton.disabled = true;
        submitButton.textContent = "Додати до кошика";
        return null;
      }

      const unitPrice = prices.reduce((sum, price) => sum + price, 0);
      if (!Number.isFinite(unitPrice)
        || !Number.isSafeInteger(unitPrice)
        || unitPrice < BASE_PRICE
        || unitPrice > MAX_TOTAL_PRICE) {
        summaryOutput.textContent = INITIAL_HINT;
        priceOutput.textContent = "— грн";
        errorOutput.textContent = "Не вдалося перевірити вартість. Оновіть сторінку або спробуйте пізніше.";
        errorOutput.hidden = false;
        submitButton.disabled = true;
        submitButton.textContent = "Додати до кошика";
        return null;
      }

      if (quantity === null) {
        submitButton.disabled = true;
        submitButton.textContent = "Додати до кошика";
        return null;
      }

      const totalPrice = unitPrice * quantity;
      if (!Number.isSafeInteger(totalPrice)) {
        summaryOutput.textContent = INITIAL_HINT;
        priceOutput.textContent = "— грн";
        errorOutput.textContent = "Не вдалося перевірити вартість. Оновіть сторінку або спробуйте пізніше.";
        errorOutput.hidden = false;
        submitButton.disabled = true;
        submitButton.textContent = "Додати до кошика";
        return null;
      }

      summaryOutput.textContent = `${selections
        .map(({ field, option }) => `${field.summaryLabel}: ${option.label}`)
        .join("; ")}.`;
      priceOutput.textContent = `${new Intl.NumberFormat("uk-UA").format(totalPrice)} грн`;
      errorOutput.textContent = "";
      errorOutput.hidden = true;
      submitButton.disabled = false;
      submitButton.textContent = "Додати до кошика";
      return { unitPrice, totalPrice, selections };
    }

    function handleFormUpdate() {
      statusOutput.hidden = true;
      submitButton.textContent = "Додати до кошика";
      renderCandle();
    }

    form.addEventListener("change", handleFormUpdate);
    form.addEventListener("input", handleFormUpdate);

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      submitAttempted = true;
      statusOutput.hidden = true;

      const candle = renderCandle();
      if (!candle) {
        const firstIncomplete = fields.find((field) => !field.table.has(getValue(field)));
        if (firstIncomplete) {
          const focusTarget = firstIncomplete.kind === "radio"
            ? firstIncomplete.controls[0]
            : firstIncomplete.control;
          focusTarget.focus();
        }
        return;
      }

      const productId = `custom-candle-${candle.selections.map(({ value }) => value).join("-")}`;
      document.dispatchEvent(new CustomEvent("candle:add-to-cart", {
        detail: {
          quantity: getQuantity(),
          product: {
            id: productId,
            name: "Свічка на замовлення",
            description: summaryOutput.textContent,
            price: candle.unitPrice
          }
        }
      }));
      statusOutput.textContent = "Свічку додано до кошика.";
      statusOutput.hidden = false;

      form.reset();
      submitAttempted = false;
      quantityInput.value = "1";
      renderCandle();
      submitButton.textContent = "Додано до кошика";
      submitButton.disabled = true;
    });

    renderCandle();
  }

  document.querySelectorAll("[data-candle-builder]").forEach(initializeCandleBuilder);
})();
