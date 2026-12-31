const display = document.getElementById("display");
let expression = "";
let showingResult = false;

function updateDisplay(text = expression) {
  display.textContent = text || "0";
}

function isOperator(char) {
  return ["+", "-", "*", "/"].includes(char);
}

function addValue(value) {
  // After a result, a digit starts a new calculation
  if (showingResult && !isOperator(value)) expression = "";
  showingResult = false;

  const last = expression.slice(-1);
  const currentNumber = expression.split(/[+\-*/]/).pop();

  if (isOperator(value)) {
    if (expression === "" || expression === "-") {
      if (value === "-") expression = "-";
    } else if (isOperator(last)) {
      expression = expression.slice(0, -1) + value; // replace operator
    } else {
      expression += value;
    }
  } else if (value === ".") {
    if (!currentNumber.includes(".")) {
      expression += currentNumber === "" ? "0." : ".";
    }
  } else if (currentNumber === "0") {
    expression = expression.slice(0, -1) + value; // no leading zeros
  } else {
    expression += value;
  }
  updateDisplay();
}

// Calculate without eval(): first * and /, then + and -
function calculate(text) {
  const tokens = text.match(/(\d+\.?\d*|\.\d+)(e[+-]?\d+)?|[+\-*/]/g);
  if (tokens[0] === "-") tokens.unshift("0");
  if (isOperator(tokens[tokens.length - 1])) tokens.pop();

  const terms = [Number(tokens[0])];
  for (let i = 1; i < tokens.length; i += 2) {
    const operator = tokens[i];
    const number = Number(tokens[i + 1]);
    if (operator === "*") terms.push(terms.pop() * number);
    else if (operator === "/") terms.push(terms.pop() / number);
    else terms.push(operator === "-" ? -number : number);
  }
  return terms.reduce((sum, term) => sum + term, 0);
}

function equal() {
  if (expression === "" || expression === "-") return;
  const result = calculate(expression);

  if (!Number.isFinite(result)) {
    expression = "";
    updateDisplay("Cannot calculate");
    return;
  }
  expression = String(Number(result.toPrecision(12))); // 0.1+0.2 = 0.3
  showingResult = true;
  updateDisplay();
}

function clearAll() {
  expression = "";
  showingResult = false;
  updateDisplay();
}

function deleteLast() {
  if (showingResult) return clearAll();
  expression = expression.slice(0, -1);
  updateDisplay();
}

document.querySelector(".keys").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const { action, value } = button.dataset;
  if (action === "clear") clearAll();
  else if (action === "delete") deleteLast();
  else if (action === "equal") equal();
  else addValue(value);
});
