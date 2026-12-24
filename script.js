/* ============ State ============ */
  var current = "0";        // number being typed (string)
  var stored = null;        // running total (number)
  var pendingOp = null;     // "÷" "×" "−" "+"
  var waiting = false;      // next digit starts a fresh entry
  var justEvaluated = false;
  var error = false;

  var valueEl = document.getElementById("value");
  var exprEl = document.getElementById("expression");
  var clearBtn = document.querySelector('[data-action="clear"]');

  /* ============ Formatting ============ */
  function format(numStr){
    if (numStr === "Error") return "Error";
    var neg = numStr.charAt(0) === "-";
    var parts = (neg ? numStr.slice(1) : numStr).split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return (neg ? "-" : "") + parts.join(".");
  }
  function clean(n){ return String(Math.round(n * 1e10) / 1e10); }

  function render(){
    valueEl.textContent = error ? "Error" : format(current);
    exprEl.textContent = (!error && stored !== null && pendingOp)
      ? format(clean(stored)) + " " + pendingOp + (waiting ? "" : " " + format(current))
      : "";
    clearBtn.textContent = (current !== "0" || stored !== null) && !error ? "C" : "AC";
    fitText();
  }
  function fitText(){
    var size = 3;
    valueEl.style.fontSize = size + "rem";
    while (valueEl.scrollWidth > valueEl.parentElement.clientWidth - 40 && size > 1.1){
      size -= 0.15;
      valueEl.style.fontSize = size + "rem";
    }
  }

  /* ============ Logic ============ */
  function compute(a, b, op){
    if (op === "+") return a + b;
    if (op === "−") return a - b;
    if (op === "×") return a * b;
    if (op === "÷") return b === 0 ? null : a / b;
    return b;
  }
  function resetAll(){
    current = "0"; stored = null; pendingOp = null;
    waiting = false; justEvaluated = false; error = false;
  }
  function inputDigit(d){
    if (error) resetAll();
    if (justEvaluated){ resetAll(); }
    if (waiting){ current = d; waiting = false; }
    else if (current.replace(/[-.]/g,"").length >= 12) return;
    else current = current === "0" ? d : (current === "-0" ? "-" + d : current + d);
    render();
  }
  function inputDot(){
    if (error || justEvaluated) resetAll();
    if (waiting){ current = "0."; waiting = false; }
    else if (current.indexOf(".") === -1) current += ".";
    render();
  }
  function inputOp(op){
    if (error) return;
    justEvaluated = false;
    var value = parseFloat(current);
    if (stored !== null && pendingOp && !waiting){
      var result = compute(stored, value, pendingOp);
      if (result === null){ error = true; render(); return; }
      stored = result; current = clean(result);
    } else if (stored === null){
      stored = value;
    }
    pendingOp = op; waiting = true;
    render();
  }
  function equals(){
    if (error || stored === null || !pendingOp) return;
    var result = compute(stored, parseFloat(current), pendingOp);
    if (result === null){ error = true; stored = null; pendingOp = null; render(); return; }
    exprEl.textContent = format(clean(stored)) + " " + pendingOp + " " + format(current) + " =";
    current = clean(result);
    stored = null; pendingOp = null; waiting = true; justEvaluated = true;
    valueEl.textContent = format(current);
    clearBtn.textContent = "C";
    fitText();
  }
  function clearEntry(){
    if (error || (current === "0" && stored === null)) resetAll();
    else if (justEvaluated) resetAll();
    else current = "0";
    render();
  }
  function negate(){
    if (error) return;
    if (current !== "0") current = current.charAt(0) === "-" ? current.slice(1) : "-" + current;
    justEvaluated = false;
    render();
  }
  function percent(){
    if (error) return;
    current = clean(parseFloat(current) / 100);
    justEvaluated = false;
    render();
  }
  function backspace(){
    if (error){ resetAll(); render(); return; }
    if (waiting) return;
    current = current.length > 1 ? current.slice(0, -1) : "0";
    if (current === "-") current = "0";
    render();
  }

  /* ============ Wiring ============ */
  document.getElementById("keys").addEventListener("click", function(e){
    var btn = e.target.closest(".key");
    if (!btn) return;
    if (btn.dataset.digit) inputDigit(btn.dataset.digit);
    else if (btn.dataset.op) inputOp(btn.dataset.op);
    else if (btn.dataset.action === "clear") clearEntry();
    else if (btn.dataset.action === "negate") negate();
    else if (btn.dataset.action === "percent") percent();
    else if (btn.dataset.action === "dot") inputDot();
    else if (btn.dataset.action === "equals") equals();
  });

  document.addEventListener("keydown", function(e){
    var k = e.key;
    if (/^[0-9]$/.test(k)) inputDigit(k);
    else if (k === ".") inputDot();
    else if (k === "+") inputOp("+");
    else if (k === "-") inputOp("−");
    else if (k === "*" || k === "x") inputOp("×");
    else if (k === "/"){ e.preventDefault(); inputOp("÷"); }
    else if (k === "Enter" || k === "=") equals();
    else if (k === "Escape") { resetAll(); render(); }
    else if (k === "Backspace") backspace();
    else if (k === "%") percent();
  });

  /* ============ Theme toggle ============ */
  var switchBtn = document.getElementById("themeSwitch");
  var modeLabel = document.getElementById("modeLabel");
  switchBtn.addEventListener("click", function(){
    var dark = document.body.classList.toggle("dark");
    switchBtn.setAttribute("aria-checked", dark ? "true" : "false");
    modeLabel.textContent = dark ? "Pro Mode" : "Normal Mode";
    resetAll(); render();
  });

  render();
