document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("userInput");
  const sendBtn = document.getElementById("sendBtn");
  const chatArea = document.getElementById("chatArea");

  const galleryBtn = document.getElementById("galleryBtn");
  const cameraBtn = document.getElementById("cameraBtn");
  const audioBtn = document.getElementById("audioBtn");

  const galleryInput = document.getElementById("galleryInput");
  const cameraInput = document.getElementById("cameraInput");

  if (!input || !sendBtn || !chatArea) {
    console.error("INDai: HTML IDs nahi mile.");
    return;
  }

  // SEND
  sendBtn.addEventListener("click", askINDai);

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      askINDai();
    }
  });

  // GALLERY
  if (galleryBtn && galleryInput) {
    galleryBtn.addEventListener("click", () => {
      galleryInput.click();
    });

    galleryInput.addEventListener("change", () => {
      const file = galleryInput.files[0];

      if (file) {
        addMessage("🖼️ Image selected: " + file.name, "user");
      }
    });
  }

  // CAMERA
  if (cameraBtn && cameraInput) {
    cameraBtn.addEventListener("click", () => {
      cameraInput.click();
    });

    cameraInput.addEventListener("change", () => {
      const file = cameraInput.files[0];

      if (file) {
        addMessage("📷 Camera photo selected.", "user");
      }
    });
  }

  // AUDIO / VOICE
  if (audioBtn) {
    audioBtn.addEventListener("click", startVoiceInput);
  }

  function startVoiceInput() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Voice input is not supported on this browser.");
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.continuous = false;

    audioBtn.textContent = "🔴";

    recognition.start();

    recognition.onresult = (event) => {
      const text = event.results[0][0].transcript;
      input.value = text;
    };

    recognition.onerror = () => {
      alert("Voice input nahi ho paya.");
    };

    recognition.onend = () => {
      audioBtn.textContent = "🎤";
    };
  }

  // AI CHAT
  async function askINDai() {
    const question = input.value.trim();

    if (!question) {
      alert("Pehle apna question likho.");
      return;
    }

    addMessage(question, "user");
    input.value = "";
    sendBtn.disabled = true;

    const loading = addMessage(
      "INDai soch raha hai...",
      "ai"
    );

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: question
        })
      });

      const data = await response.json();

      loading.remove();

      if (!response.ok) {
        addMessage(
          data.error || "API response nahi aa raha.",
          "ai"
        );
        console.error("API Error:", data);
        return;
      }

      addMessage(
        data.reply || "Koi answer nahi mila.",
        "ai"
      );

    } catch (error) {
      loading.remove();

      addMessage(
        "Connection error.",
        "ai"
      );

      console.error("Connection Error:", error);

    } finally {
      sendBtn.disabled = false;
    }
  }

  // MESSAGE
  function addMessage(text, type) {
    const message = document.createElement("div");

    message.className = `message ${type}`;
    message.textContent = text;

    chatArea.appendChild(message);
    chatArea.scrollTop = chatArea.scrollHeight;

    return message;
  }
});