export type LetterMood = "happy" | "comfort" | "romantic" | "funny";

export type HopeLetter = {
  id: number;
  label: string;
  mood: LetterMood;
  color: string;
  text: string;
};

export const letters: HopeLetter[] = [
  { id: 2, label: "Open on a difficult day", mood: "comfort", color: "#c7c7ed", text: "You can set the whole day down for a minute. You are allowed to be tired without turning it into a verdict about yourself. Take one slow breath, drink some water, and let the next small thing be enough. I am in your corner." },
  { id: 3, label: "Open before a train journey", mood: "romantic", color: "#f2c2a8", text: "There is something so Hope about a train window: a moving landscape, a new little story, and you somewhere between departure and arrival. I hope the miles give you room to daydream, snack, people-watch, and feel gloriously on your way." },
  { id: 4, label: "Open when Paris is on your mind", mood: "happy", color: "#f5d992", text: "One day, Paris will be more than the beautiful idea in your head: a real street, a real café, a real view you get to stand inside. Until then, keep the dream close. Wanting something lovely is already a way of moving toward it." },
  { id: 6, label: "Open when life gets ridiculous", mood: "funny", color: "#d7c3ee", text: "A reminder from the royal office: you are not required to turn every minor inconvenience into a three-season character arc. Unless it is funny. In that case, please provide a director's commentary and an unnecessarily dramatic soundtrack." },
  { id: 14, label: "Open when you picture your wedding day", mood: "romantic", color: "#f3c1dc", text: "May the day you marry the love of your life feel like you—not a performance, not a checklist, but a joyful beginning shared with the person who knows your heart. I hope you get the love, laughter, and happy tears you have imagined." },
];

export const finalLetter = {
  title: "ONE LAST THING, KHUSHI...",
  text: "Some people deserve more than a birthday wish. They deserve an entire little universe reminding them how special they are.\n\nThis one is yours.\n\nWhenever life gets a little too loud, come back here.\n\nThere will always be a little corner of the internet cheering for you.",
};
