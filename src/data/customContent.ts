export interface MemoryItem {
  id: string;
  title: string;
  date?: string;
  story: string;
  imageUrl?: string;
  isPortrait?: boolean;
  imagePosition?: string;
  themeColor: 'blush' | 'cream' | 'rose' | 'burgundy';
}

export interface LoveCoupon {
  id: string;
  title: string;
  detail: string;
  validity: string;
}

export interface MilestoneItem {
  id: string;
  label: string;
  dateText: string;
  title: string;
  note: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctOption: string;
  requiresDateInput?: boolean;
  sweetReply: string;
  wrongReply: string;
}

export interface StarWish {
  id: string;
  xPct: number;
  yPct: number;
  label: string;
  wish: string;
}

export const ASSETS = {
  heroKittyHeart: '/src/assets/images/hero_kitty_heart_1796990770415.jpg',
  kittyEnvelopeCourier: '/src/assets/images/kitty_envelope_courier_1796990769842.jpg',
  kittyCoupleDistance: '/src/assets/images/kitty_couple_distance_1796990773503.jpg',
  kittyTeddyRoses: '/src/assets/images/kitty_teddy_roses_1796990772498.jpg',
  memoryBlushKeepsake: '/src/assets/images/memory_blush_keepsake_1796990772999.jpg',
  firstMeetingSurprise: '/src/assets/images/first_meeting_surprise_1797337937300.jpg',
  anushkaIntro: '/assets/aistudio/IMG-20261020-WA0022_87053654.jpg',
  anushkaLetter: '/assets/aistudio/IMG-20261021-WA0099_ce016f65.jpg',
  anushkaCornerOne: '/assets/aistudio/IMG-20261020-WA0026_a50605e8.jpg',
  anushkaCornerTwo: '/assets/aistudio/IMG-20261021-WA0094_1198d391.jpg',
  anushkaHoldingHands: '/assets/aistudio/IMG_20261021_172013_0ef16b10.jpg',
  firstPhotoLibrary: '/assets/aistudio/IMG-20261214-WA0005_05eb827e.jpg',
  firstOutingBirthday: '/assets/aistudio/IMG-20261214-WA0006_442ad455.jpg',
  shibnibasBirthday: '/assets/aistudio/IMG-20261215-WA0024_2565eeec.jpg',
  firstHoli: '/assets/aistudio/IMG-20261215-WA0044_195fadd5.jpg',
  ourWedding: '/assets/aistudio/IMG-20261214-WA0003_3762d1c8.jpg',
  kaliPujaHome: '/assets/aistudio/IMG_20261111_182839_857b1c32.jpg',
} as const;

/**
 * CUSTOMIZE EVERYTHING IN CODE HERE:
 * Replace placeholder imageUrl paths (e.g. '/photos/photo-1.jpg' inside public/photos/),
 * update memory titles/stories, love letter text, milestones, quiz questions,
 * scratch promises, cities, or voiceNoteUrl.
 */
export const WORLD_CONTENT = {
  recipientName: 'Wife',
  recipientDisplay: 'My Lovely Wife',
  senderName: 'Ranit',
  brandTitle: "MY WIFE'S LITTLE WORLD",
  heroHeading: 'Happy Birthday, My Beloved Wife!',
  heroSubtitle: 'A little world made with love, just for you.',

  voiceNoteUrl: '/assets/aistudio/Voice_261217_144618_16e99508.m4a',

  senderCity: 'My City',
  senderTimezone: 'Asia/Kolkata',
  recipientCity: "Wife's City",
  recipientTimezone: 'Asia/Kolkata',
  // Optional: set 'YYYY-MM-DD' to show a live reunion countdown
  nextMeetingDate: '',
  nextMeetingLabel: 'Until I Hold Your Hand Again',

  loveLetterBody: `My Dearest Wife,

Happy Birthday, my princess. Even on days when distance keeps us from holding hands, every heartbeat of mine knows exactly where home is—with you.

Thank you for filling my ordinary days with warmth, laughter, and the gentlest love I have ever known. You deserve soft mornings, endless smiles, rose petals on every path, and a lifetime of moments where you feel cherished beyond words.

Today I celebrate your beautiful soul, your kindness, and every little memory we are yet to make side by side.

Forever and always yours,
Ranit ❤️`,

  memories: [
    {
      id: 'mem-1',
      title: 'Our First Meeting',
      date: '19 March 2024',
      story:
        'We were supposed to meet on 12 March 2024, and when I could not make it, you waited feeling upset. On 19 March, I finally came with a friend who playfully told you I had not arrived—until I slipped behind you, covered your eyes, and asked, "Who am I?" The instant you whispered "Ranit," I held your hand for the very first time.',
      imageUrl: ASSETS.firstMeetingSurprise,
      themeColor: 'blush',
    },
    {
      id: 'mem-2',
      title: 'Our First Photo Together',
      date: '8 December 2024',
      story:
        'Before leaving home to meet you, I told you beforehand that today we would take a picture together. You used to feel so shy in front of the camera—until we stood right beside the library next to your school and finally captured our very first photo together.',
      imageUrl: ASSETS.firstPhotoLibrary,
      isPortrait: true,
      imagePosition: 'object-[50%_58%]',
      themeColor: 'cream',
    },
    {
      id: 'mem-3',
      title: 'Our First Outing — Your Birthday',
      date: '18 December 2024',
      story:
        'You used to feel nervous stepping out of home, and I barely got permission either—yet after 9 months in our relationship, we finally went out together on your birthday! We had so much fun, and for the very first time, we got to spend so many unhurried hours together.',
      imageUrl: ASSETS.firstOutingBirthday,
      isPortrait: true,
      imagePosition: 'object-[50%_50%]',
      themeColor: 'rose',
    },
    {
      id: 'mem-4',
      title: 'My Birthday at Shibnibas',
      date: '12 July 2025',
      story:
        'On my birthday, 12 July 2025, we went to Shibnibas together. That day you gifted me a watch and lovingly put it on my wrist with your own hands. Later, as we sat down together, I asked for a kiss—and secretly captured this priceless moment of us.',
      imageUrl: ASSETS.shibnibasBirthday,
      imagePosition: 'object-top',
      themeColor: 'burgundy',
    },
    {
      id: 'mem-5',
      title: 'Our First Holi Together',
      date: '4 March 2025',
      story:
        'On 4 March 2025, we celebrated our very first Holi together. Gently putting color on each other for the very first time made the whole day glow with happiness—a memory we will cherish forever and never forget.',
      imageUrl: ASSETS.firstHoli,
      isPortrait: true,
      imagePosition: 'object-[50%_42%]',
      themeColor: 'blush',
    },
    {
      id: 'mem-6',
      title: 'Our Wedding Day',
      date: '22 January 2025',
      story:
        'On 22 January 2025, we got married—truly the happiest day of my entire life. We tied the knot young, and it remained a sacred little secret between only the two of us that nobody else in the world knew.',
      imageUrl: ASSETS.ourWedding,
      isPortrait: true,
      imagePosition: 'object-[50%_46%]',
      themeColor: 'cream',
    },
    {
      id: 'mem-7',
      title: 'Kali Puja & Bringing You Home',
      date: '11 November 2026',
      story:
        '11 November 2026 will always remain one of the happiest and most beautiful days of my life. During Kali Puja, I brought you home where everyone—Baba, Maa, Dadu, Dida, Pishi, and Bhai—was waiting. Seeing everyone so happy with you made me the proudest, happiest husband of all.',
      imageUrl: ASSETS.kaliPujaHome,
      isPortrait: true,
      imagePosition: 'object-[50%_26%]',
      themeColor: 'rose',
    },
  ] as MemoryItem[],

  milestones: [
    {
      id: 'mile-1',
      label: 'Chapter One',
      dateText: 'The First Hello',
      title: 'When Two Hearts Quietly Met',
      note: 'The very moment a simple hello turned into my favorite part of every single day.',
    },
    {
      id: 'mile-2',
      label: 'Chapter Two',
      dateText: 'Falling in Love',
      title: 'Endless Talks & Soft Laughs',
      note: 'Somewhere between late-night calls and gentle smiles, you became my whole world.',
    },
    {
      id: 'mile-3',
      label: 'Chapter Three',
      dateText: 'Forever Promise',
      title: 'Becoming Husband & Wife',
      note: 'Calling you my wife remains the proudest, sweetest blessing of my entire life.',
    },
    {
      id: 'mile-4',
      label: 'Today',
      dateText: 'Your Birthday',
      title: 'Celebrating You, Always',
      note: 'Today and every tomorrow belongs to your happiness, my beloved wife.',
    },
  ] as MilestoneItem[],

  starWishes: [
    {
      id: 'star-1',
      xPct: 50,
      yPct: 29,
      label: 'Heart Star',
      wish: 'May every morning greet you with peace, soft sunlight, and my warmest love.',
    },
    {
      id: 'star-2',
      xPct: 68,
      yPct: 16,
      label: 'Blush Star',
      wish: 'May your sweet smile never fade—it is the brightest light in my whole universe.',
    },
    {
      id: 'star-3',
      xPct: 86,
      yPct: 32,
      label: 'Rose Star',
      wish: 'I wish I could wrap you in a tight hug under these very stars tonight.',
    },
    {
      id: 'star-4',
      xPct: 74,
      yPct: 58,
      label: 'Promise Star',
      wish: 'No matter the miles between us, my heart beats right next to yours.',
    },
    {
      id: 'star-5',
      xPct: 50,
      yPct: 85,
      label: 'Forever Star',
      wish: 'Happy Birthday to my wife—you are my forever home in every lifetime.',
    },
    {
      id: 'star-6',
      xPct: 26,
      yPct: 58,
      label: 'Dream Star',
      wish: 'Every quiet dream we share is waiting to come true together, hand in hand.',
    },
    {
      id: 'star-7',
      xPct: 14,
      yPct: 32,
      label: 'Warmth Star',
      wish: 'Thank you for loving me with so much grace, patience, and tenderness.',
    },
    {
      id: 'star-8',
      xPct: 32,
      yPct: 16,
      label: 'Moonlight Star',
      wish: 'Every single heartbeat of mine whispers your name with endless love.',
    },
  ] as StarWish[],

  coupleQuiz: [
    {
      id: 'quiz-1',
      question: 'My Favorite Chocolate?',
      options: ['A. Dairy Milk', 'B. KitKat', 'C. Your Lips', 'D. Dark Chocolate'],
      correctOption: 'C. Your Lips',
      sweetReply: '🥰 100% right! Nothing in the world tastes sweeter than your lips, my love!',
      wrongReply: '😭 Aww no! Wrong answer—think again, my sweet wife!',
    },
    {
      id: 'quiz-2',
      question: 'My Favorite Smell?',
      options: [
        'A. Park Avenue Perfume',
        'B. Sweet Love Perfume',
        'C. Secret Perfume Smell',
        "D. Your Hair and Neck's Smell",
      ],
      correctOption: "D. Your Hair and Neck's Smell",
      sweetReply: "😍 Yes! Your hair and neck's scent is my favorite comfort in the whole universe!",
      wrongReply: '😢 Nope, not that perfume—try again, my princess!',
    },
    {
      id: 'quiz-3',
      question: 'My Favorite Food?',
      options: ['A. Biryani', 'B. You', 'C. Momo', 'D. Chowmein'],
      correctOption: 'B. You',
      sweetReply: '🥳 Haha, always YOU! No dish on earth can ever beat my lovely wife!',
      wrongReply: '🥺 Tasty, yes—but still wrong! Guess my real favorite!',
    },
    {
      id: 'quiz-4',
      question: 'My Favorite Color?',
      options: ['A. Blue', 'B. Purple', 'C. Black', 'D. Light Coral'],
      correctOption: 'C. Black',
      sweetReply: '🖤 Spot on! Black is forever my favorite color!',
      wrongReply: '😭 Wrong color, my love—pick again!',
    },
    {
      id: 'quiz-5',
      question: 'The Day Our Relationship Started?',
      options: ['A. 22 January 2025', 'B. 18 March 2024', 'C. 4 March 2025', 'D. NOT'],
      correctOption: 'D. NOT',
      requiresDateInput: true,
      sweetReply: '🥳❤️ 4 March 2024—yes! The unforgettable day our forever began!',
      wrongReply: '😭 Wrong date! None of those—look closely at option D!',
    },
  ] as QuizQuestion[],

  scratchSecrets: [
    {
      id: 'sec-1',
      heading: 'A Secret Birthday Promise',
      message:
        'The moment we meet next, one entire day is dedicated strictly to your wishes, favorite food, and endless hugs.',
    },
    {
      id: 'sec-2',
      heading: 'From Ranit’s Heart',
      message:
        'Even on quiet nights miles apart, you are the first prayer on my lips and the dearest part of my life.',
    },
  ],

  certificate: {
    awardedTo: 'My Beloved Wife',
    title: "World's Most Cherished Wife",
    subtitle: 'For filling every day with grace, warmth, and unforgettable love',
    signedBy: 'Ranit',
    dateLabel: 'On Your Special Birthday',
  },

  loveReasons: [
    'The way your eyes light up when you talk about the things you love.',
    'How your voice alone makes even my hardest day feel peaceful.',
    'Your sweet, gentle heart that cares so deeply for everyone around you.',
    'The tiny expressions you make when you are pretending to be angry.',
    'How you make distance feel smaller with just one goodnight message.',
    'Your laughter—it is honestly my favorite sound in the entire world.',
    'The warmth and grace you carry effortlessly every single day.',
    'How being loved by you feels like coming home after a long journey.',
    'Every little dream we quietly plan for our future together.',
    'Simply because you are my wife—irreplaceable in every lifetime.',
  ],

  loveCoupons: [
    {
      id: 'coupon-1',
      title: 'First Promise: I Will Marry You',
      detail:
        'My very first promise to you—that no matter what, I would make you mine forever and hold your hand as your husband.',
      validity: 'First Promise',
    },
    {
      id: 'coupon-2',
      title: 'Second Promise: Never Any Deceit',
      detail:
        'You will never be cheated or hurt by me. My love, loyalty, and honesty belong only to you every single day.',
      validity: 'Second Promise',
    },
    {
      id: 'coupon-3',
      title: 'Third Promise: Together All My Life',
      detail:
        'I promise to stay beside you for my entire life—through every smile, every struggle, and every tomorrow we share.',
      validity: 'Third Promise',
    },
    {
      id: 'coupon-4',
      title: 'Fourth Promise: Only Us Forever',
      detail:
        'No third person will ever come between us. Our bond and our little world will always belong solely to you and me.',
      validity: 'Fourth Promise',
    },
  ] as LoveCoupon[],
};

export const KITTY_MESSAGES: string[] = [
  'My dear wife, even the softest rose petals blush when you smile.',
  'Ranit asked me to deliver a thousand tiny hugs straight to your heart.',
  'Happy Birthday, my princess! May today wrap you in warmth and sweetness.',
  'No matter how many miles lie between you, you are always Ranit’s favorite thought.',
  'Sending you purrs, pink ribbons, and endless reasons to smile today.',
  'You make the whole world gentler just by being in it, my lovely wife.',
];
