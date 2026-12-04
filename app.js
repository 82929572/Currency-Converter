const BASE_URL = "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies";

const dropdowns = document.querySelectorAll(".dropdown select");
const form = document.querySelector("form");
const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");
const amountInput = document.querySelector(".amount input");
const msg = document.querySelector(".msg");

for (const select of dropdowns) {
    for (const currCode in currencyList) {
        let newOption = document.createElement("option");
        newOption.innerText = currCode;
        newOption.value = currCode;
        if (select.name.toLowerCase() === "from" && currCode === "USD") {
            newOption.selected = true;
        } else if (select.name.toLowerCase() === "to" && currCode === "INR") {
            newOption.selected = true;
        }
        select.append(newOption);
        
    }

    select.addEventListener("change", (event) => updateFlag(event.target));
}

const updateFlag = (select) => {
    const countryCode = currencyList[select.value];
    const img = select.parentElement.querySelector("img");
    img.src = `https://flagsapi.com/${countryCode}/shiny/64.png`;
};

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    let amountValue = Number(amountInput.value);
    if (amountInput.value === "" || amountValue < 1) {
        amountValue = 0;
        // amountInput.value = "0";
    }

    const fromCode = fromCurr.value.toLowerCase();
    const toCode = toCurr.value.toLowerCase();
    const url = `${BASE_URL}/${fromCode}.json`;
    //msg.textContent = "Loading exchange rate...";

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Exchange-rate request failed with status ${response.status}`);
        }

        const data = await response.json();
        const rate = data[fromCode]?.[toCode];
        if (typeof rate !== "number") {
            throw new Error(`No exchange rate available for ${fromCode.toUpperCase()} to ${toCode.toUpperCase()}`);
        }

        msg.textContent = `${amountValue} ${fromCode.toUpperCase()} = ${(amountValue * rate).toFixed(2)} ${toCode.toUpperCase()}`;
        msg.scrollLeft = msg.scrollWidth;
    } catch (error) {
        msg.textContent = "Unable to fetch the exchange rate. Please try again.";
        console.error("Exchange-rate lookup failed:", error);
    }
});

dropdowns.forEach(updateFlag);

//debouncing on Amount Input
function debounce(callback, delay) {
    let timer;

    return(...args) => {
        clearTimeout(timer);
        timer = setTimeout(()=> callback(...args), delay);  

    };
    
}

const debouncedConvert = debounce(() => form.requestSubmit(), 600);

amountInput.addEventListener("input", debouncedConvert);
fromCurr.addEventListener("change", debouncedConvert);
toCurr.addEventListener("change", debouncedConvert);
