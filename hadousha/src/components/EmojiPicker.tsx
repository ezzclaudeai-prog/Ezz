"use client";
const EMOJIS = "❤️ 🥰 😘 😍 🤍 💕 💖 💘 💝 🌹 🌸 🌙 ✨ 🥺 😊 😂 🤭 😴 🤗 😢 😭 🙈 🙊 💋 🫶 🤍 😏 🤤 🥹 😇 🫠 💐 🍫 ☕ 🎁 🎶 😜 😉 🫂 🥂".split(" ");

export default function EmojiPicker({ onPick }: { onPick: (e: string) => void }) {
  return (
    <div className="glass pop mx-3 mb-2 grid grid-cols-8 gap-1 rounded-2xl p-2 sm:grid-cols-10">
      {EMOJIS.map((e, i) => (
        <button key={i} type="button" onClick={() => onPick(e)} className="rounded-xl py-1.5 text-2xl transition hover:bg-white/10 active:scale-90">{e}</button>
      ))}
    </div>
  );
}
