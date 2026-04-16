const apiKeyInput = document.getElementById("apiKey");
const regionInput = document.getElementById("region");
const fromLangInput = document.getElementById("fromLang");
const toLangInput = document.getElementById("toLang");
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");
const fileInput = document.getElementById("fileInput");
const fileName = document.getElementById("fileName");
const translateBtn = document.getElementById("translateBtn");
const clearBtn = document.getElementById("clearBtn");
const copyBtn = document.getElementById("copyBtn");
const statusText = document.getElementById("status");
const typedText = document.getElementById("typedText");

const typingLines = [
  "Modern Azure Translator interface by Abhav.",
  "Type text, upload files and translate instantly.",
  "Smooth UI, premium feel and animated headline."
];

let lineIndex = 0;
let charIndex = 0;
let isDeleting = false;

function runTypingEffect() {
  const currentLine = typingLines[lineIndex];

  if (!isDeleting) {
    typedText.textContent = currentLine.slice(0, charIndex + 1);
    charIndex++;

    if (charIndex === currentLine.length) {
      isDeleting = true;
      setTimeout(runTypingEffect, 1400);
      return;
    }
  } else {
    typedText.textContent = currentLine.slice(0, charIndex - 1);
    charIndex--;

    if (charIndex === 0) {
      isDeleting = false;
      lineIndex = (lineIndex + 1) % typingLines.length;
    }
  }

  const speed = isDeleting ? 35 : 65;
  setTimeout(runTypingEffect, speed);
}

runTypingEffect();

fileInput.addEventListener("change", function () {
  const file = fileInput.files[0];

  if (!file) {
    fileName.textContent = "No file selected";
    return;
  }

  fileName.textContent = file.name;

  const reader = new FileReader();
  reader.onload = function (e) {
    inputText.value = e.target.result;
    statusText.textContent = "File loaded successfully.";
  };
  reader.readAsText(file);
});

clearBtn.addEventListener("click", function () {
  apiKeyInput.value = "";
  regionInput.value = "";
  fromLangInput.value = "";
  toLangInput.value = "hi";
  inputText.value = "";
  outputText.value = "";
  fileInput.value = "";
  fileName.textContent = "No file selected";
  statusText.textContent = "";
});

copyBtn.addEventListener("click", async function () {
  if (!outputText.value.trim()) {
    statusText.textContent = "Nothing to copy.";
    return;
  }

  try {
    await navigator.clipboard.writeText(outputText.value);
    statusText.textContent = "Translated text copied.";
  } catch (error) {
    statusText.textContent = "Copy failed.";
  }
});

translateBtn.addEventListener("click", async function () {
  const apiKey = apiKeyInput.value.trim();
  const region = regionInput.value.trim();
  const fromLang = fromLangInput.value.trim();
  const toLang = toLangInput.value.trim();
  const text = inputText.value.trim();

  if (!apiKey || !region || !toLang || !text) {
    statusText.textContent = "Please fill API key, region, target language, and text.";
    return;
  }

  statusText.textContent = "Translating...";
  outputText.value = "";
  translateBtn.disabled = true;
  translateBtn.querySelector("span").textContent = "Translating...";

  try {
    let url = `https://api.cognitive.microsofttranslator.com/translate?api-version=3.0&to=${encodeURIComponent(toLang)}`;

    if (fromLang) {
      url += `&from=${encodeURIComponent(fromLang)}`;
    }

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Ocp-Apim-Subscription-Key": apiKey,
        "Ocp-Apim-Subscription-Region": region
      },
      body: JSON.stringify([{ Text: text }])
    });

    const data = await response.json();

    if (!response.ok) {
      console.error(data);
      statusText.textContent = "Translation failed. Check key, region, or Azure Translator resource.";
      return;
    }

    outputText.value = data[0].translations[0].text;
    statusText.textContent = "Translation completed successfully.";
  } catch (error) {
    console.error(error);
    statusText.textContent = "Something went wrong while translating.";
  } finally {
    translateBtn.disabled = false;
    translateBtn.querySelector("span").textContent = "Translate Now";
  }
});
