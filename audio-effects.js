(() => {
  const root = "audio/";
  const active = new Map();

  function play(file, options = {}) {
    const audio = new Audio(root + file);
    audio.volume = options.volume ?? 0.65;
    audio.loop = Boolean(options.loop);
    audio.preload = "auto";
    const key = file;
    if (active.has(key)) {
      active.get(key).pause();
      active.delete(key);
    }
    active.set(key, audio);
    audio.addEventListener("ended", () => {
      if (active.get(key) === audio) active.delete(key);
    }, { once: true });
    audio.play().catch(() => {});
    return audio;
  }

  function stop(file) {
    const audio = active.get(file);
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
    active.delete(file);
  }

  function playRandom(files, options) {
    const file = files[Math.floor(Math.random() * files.length)];
    return play(file, options);
  }

  function pageType() {
    const path = location.pathname.toLowerCase();
    if (path.endsWith("weedwolf.html")) return "wolf";
    if (path.endsWith("grow-guide.html")) return "grow";
    if (path.endsWith("lounge.html")) return "lounge";
    return "home";
  }

  const arrival = {
    home: () => playRandom(["inhale1.wav", "inhale2.wav"]),
    wolf: () => play("howl1.wav"),
    grow: () => play("grow2.wav"),
    lounge: () => play("scratch2.wav")
  };

  const current = pageType();
  const pending = sessionStorage.getItem("wc-arrival");
  if (pending === current) {
    sessionStorage.removeItem("wc-arrival");
    window.addEventListener("DOMContentLoaded", () => arrival[current]?.(), { once: true });
  } else if (!pending && current === "home") {
    // First visit to the Cloud.
    window.addEventListener("DOMContentLoaded", () => arrival.home(), { once: true });
  }

  function destinationType(href) {
    const target = new URL(href, location.href).pathname.toLowerCase();
    if (target.endsWith("weedwolf.html")) return "wolf";
    if (target.endsWith("grow-guide.html")) return "grow";
    if (target.endsWith("lounge.html")) return "lounge";
    if (target.endsWith("index.html") || target.endsWith("/")) return "home";
    return null;
  }

  const clickSound = {
    home: "lighter.wav",
    wolf: "growl1.wav",
    grow: "grow1.wav",
    lounge: "scratch1.wav"
  };

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || link.target === "_blank") return;
    const destination = destinationType(href);
    if (!destination || destination === current) return;

    // Leaving the Cloud gets an exhale; other links use the destination's click cue.
    if (current === "home") playRandom(["exhale1.wav", "exhale2.wav"]);
    else play(clickSound[destination] || "lighter.wav");

    sessionStorage.setItem("wc-arrival", destination);
  });

  window.WeedCloudAudio = { play, stop, playRandom };
})();