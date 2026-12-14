export const passwordConfig = {
  secret: "hope27",
};

export const backgroundMusic = {
  youtubeVideoId: "Oa5-jI4N6SM",
  title: "The Hopeverse Soundtrack",
};

export const galleryCollections = [
  "The Portrait Gallery",
  "Little Moments",
  "The Beautiful Years",
  "The Main Character Collection",
  "A Million Expressions",
] as const;

export const hopePhotos = [
  { id: 1, src: "/images/hope/khushi-01.jpg", imageProvided: true, collection: galleryCollections[0], caption: "Khushi, in the moment", note: "" },
  { id: 2, src: "/images/hope/khushi-02.jpg", imageProvided: true, collection: galleryCollections[0], caption: "A little elegance", note: "" },
  { id: 3, src: "/images/hope/khushi-03.jpg", imageProvided: true, collection: galleryCollections[1], caption: "A timeless look", note: "" },
  { id: 4, src: "/images/hope/khushi-04.jpg", imageProvided: true, collection: galleryCollections[1], caption: "A lovely day out", note: "" },
  { id: 5, src: "/images/hope/khushi-05.jpg", imageProvided: true, collection: galleryCollections[2], caption: "Main-character energy", note: "" },
  { id: 6, src: "/images/hope/khushi-06.jpg", imageProvided: true, collection: galleryCollections[2], caption: "A sunlit smile", note: "" },
  { id: 7, src: "/images/hope/khushi-07.jpg", imageProvided: true, collection: galleryCollections[3], caption: "A candid moment", note: "" },
  { id: 8, src: "/images/hope/khushi-08.jpg", imageProvided: true, collection: galleryCollections[3], caption: "A little mischief", note: "" },
  { id: 9, src: "/images/hope/khushi-09.jpg", imageProvided: true, collection: galleryCollections[4], caption: "Quiet confidence", note: "" },
  { id: 10, src: "/images/hope/khushi-10.jpg", imageProvided: true, collection: galleryCollections[4], caption: "Her story, her way", note: "" },
];

export const reasonsToCelebrate = [
  "You bring warmth into a room just by being yourself.",
  "Your curiosity makes art, history, and everyday details feel alive.",
  "You keep dreaming of new places and let the journey matter.",
  "You can make a train ride feel like a story worth keeping.",
  "Paris is lucky to be on your list.",
  "You believe in love that feels kind, mutual, and real.",
  "You make people feel listened to.",
  "You bring wit to even the most unexpected plot twists.",
  "You keep becoming more fully yourself.",
  "You notice beauty in places other people might pass by.",
  "Your ideas deserve room to grow.",
  "You have the courage to imagine a life that feels like yours.",
  "You make ordinary moments feel a little more cinematic.",
  "You are allowed to be both soft and strong.",
  "You have a wonderfully unmistakable point of view.",
  "You make room for laughter.",
  "You keep showing up, even when the next step is small.",
  "You deserve a love story built on care and respect.",
  "You make the world more interesting by being in it.",
  "You are still allowed to surprise yourself.",
  "You carry your own kind of light.",
  "Your next chapter gets to be written in your own words.",
  "You deserve adventures that make your heart feel awake.",
  "You are more than any one difficult day.",
  "Your dreams are worth making a plan for.",
  "You make being the main character look natural.",
  "Because this little universe is better with you in it.",
];

export const hopeQuizQuestions = [
  {
    prompt: "Where was Khushi born?",
    options: ["Mussoorie", "Varanasi", "Delhi", "Lucknow"],
    answer: 1,
  },
  {
    prompt: "Which university did she attend for her Master's?",
    options: ["Jamia Millia Islamia", "Jawaharlal Nehru University", "Delhi University", "BHU"],
    answer: 0,
  },
  {
    prompt: "What is her favourite show?",
    options: ["BoJack Horseman", "Friends", "The Crown", "Modern Family"],
    answer: 0,
  },
];
