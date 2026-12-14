/**
 * Language packs (en, si, ta, hi) for UI labels and all 5 occasion presets.
 */
import type { LangCode, OccasionId } from '../types/wish';

export interface LanguageMeta {
  code: LangCode;
  short: string;
  native: string;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', short: 'EN', native: 'English' },
  // REVIEW: native speaker
  { code: 'si', short: 'සිං', native: 'සිංහල' },
  // REVIEW: native speaker
  { code: 'ta', short: 'தமிழ்', native: 'தமிழ்' },
  // REVIEW: native speaker
  { code: 'hi', short: 'हिन्दी', native: 'हिन्दी' },
];

export interface UiStrings {
  pullTitle: string;
  pullHint: string;
  pullTapHint: string;
  splashKicker: string;
  treeTitle: string;
  treeKicker: string;
  treeSubline: string;
  scrollPill: string;
  photoWord: string;
  photosWord: string;
  messageBadge: string;
  giftCta: string;
  giftButton: string;
  createBtn: string;
  createLikeThis: string;
  studioTitle: string;
  studioSubtitle: string;
  occasionLabel: string;
  languageLabel: string;
  tabForm: string;
  tabPreview: string;
  livePreviewLabel: string;
  stageWish: string;
  stageSplash: string;
  stageBow: string;
}

export interface PresetText {
  label: string;
  splashTitleTop: string;
  splashTitleBottom: string;
  splashSubtitle: string;
  treeScript: string;
  memoriesTitle: string;
  messageTitle: string;
  messageLines: string[];
  signature: string;
  giftTitle: string;
  giftText: string;
  giftBadge: string;
  finalLine: string;
}

interface LangPack {
  ui: UiStrings;
  presets: Record<OccasionId, PresetText>;
}

const PACKS: Record<LangCode, LangPack> = {
  en: {
    ui: {
      pullTitle: 'a little something, for you',
      pullHint: 'Pull & Release',
      pullTapHint: 'drag the bow to aim & open your surprise — or tap to shoot',
      splashKicker: 'make a wish...',
      treeTitle: 'Blooming Wishes',
      treeKicker: 'and... make it count',
      treeSubline: "here's to a year that blooms",
      scrollPill: 'scroll for memories',
      photoWord: 'photo',
      photosWord: 'photos',
      messageBadge: 'A message for you',
      giftCta: 'Open your gift',
      giftButton: 'Claim Wishes ♥',
      createBtn: 'Create Your Own',
      createLikeThis: 'Create a wish like this',
      studioTitle: 'Create Your Wish',
      studioSubtitle: 'Pick an occasion, language, theme & write your personal note.',
      occasionLabel: 'Occasion Preset',
      languageLabel: 'Language',
      tabForm: 'Edit',
      tabPreview: 'Live Preview',
      livePreviewLabel: 'Live Preview',
      stageWish: 'Tree & Letter',
      stageSplash: 'Splash',
      stageBow: 'Bow',
    },
    presets: {
      birthday: {
        label: 'Birthday',
        splashTitleTop: 'Happy',
        splashTitleBottom: 'Birthday',
        splashSubtitle: 'to someone truly wonderful',
        treeScript: 'Happy Birthday, Friend',
        memoriesTitle: 'Beautiful Memories Together',
        messageTitle: 'Happy Birthday!',
        messageLines: [
          'Every year of your kindness, laughter, and warmth makes life brighter for everyone around you.',
          'All the little moments you shared so generously are treasures we carry in our hearts.',
          'Thank you for bringing joy, strength, and light into our lives every single day.',
          'May this new year bring you endless happiness, peace, and every dream you wish for.',
          "Here's to celebrating you today and always.",
        ],
        signature: 'With all our love — Your Family & Friends',
        giftTitle: 'A Special Birthday Gift for You!',
        giftText: "You've always brought so much light into our lives. Today, it's all about you.",
        giftBadge: 'HAPPY BIRTHDAY 2026',
        finalLine: 'We love you. Always.',
      },
      anniversary: {
        label: 'Anniversary',
        splashTitleTop: 'Happy',
        splashTitleBottom: 'Anniversary',
        splashSubtitle: 'to a lifetime of love together',
        treeScript: 'Forever & Always',
        memoriesTitle: 'Our Favourite Chapters',
        messageTitle: 'Happy Anniversary, My Love',
        messageLines: [
          'Another year hand in hand, and every memory with you still feels like magic.',
          'Thank you for every quiet smile, every adventure, and every dream we built side by side.',
          'You are my calm in the storm, my favourite story, and my greatest home.',
          'Here is to growing older, laughing louder, and loving deeper every single year.',
        ],
        signature: 'Forever yours — With all my heart',
        giftTitle: 'A Little Surprise for Us!',
        giftText: 'Every day with you is worth celebrating. Thank you for choosing me.',
        giftBadge: 'HAPPY ANNIVERSARY 2026',
        finalLine: 'Always & Forever ♥',
      },
      'mothers-day': {
        label: "Mother's Day",
        splashTitleTop: 'Happy',
        splashTitleBottom: "Mother's Day",
        splashSubtitle: 'to the heart of our home',
        treeScript: 'Thank You, Mom',
        memoriesTitle: 'Precious Moments with Mom',
        messageTitle: "Happy Mother's Day!",
        messageLines: [
          'Your love has shaped every good thing in our lives, quietly and unconditionally.',
          'Every sacrifice you made, every late night, and every gentle word lives in our hearts.',
          'You gave us roots to stand strong and wings to chase our dreams.',
          'Today we celebrate you — may your heart feel as full as you make ours.',
        ],
        signature: 'With endless gratitude and love — Your Family',
        giftTitle: 'A Bouquet of Wishes for You!',
        giftText: "You've always put everyone else first. Today is all about celebrating you.",
        giftBadge: "HAPPY MOTHER'S DAY 2026",
        finalLine: 'We love you, Mom. Always.',
      },
      graduation: {
        label: 'Graduation',
        splashTitleTop: 'Congrats',
        splashTitleBottom: 'Graduate!',
        splashSubtitle: 'your hard work made it happen',
        treeScript: 'So Proud of You!',
        memoriesTitle: 'The Journey Here',
        messageTitle: 'Congratulations, Graduate!',
        messageLines: [
          'Late nights, quiet determination, and steady courage brought you to this milestone.',
          'We saw how hard you worked even when the road felt steep — and you never gave up.',
          'This chapter closes with pride, and an extraordinary new adventure awaits ahead.',
          'Dream big, stay bold, and remember we are always cheering for you.',
        ],
        signature: 'So proud of you — Your Family & Friends',
        giftTitle: 'Your Next Chapter Begins!',
        giftText: 'You earned every bit of this moment. Go shine out there!',
        giftBadge: 'CLASS OF 2026',
        finalLine: 'The future is yours ♥',
      },
      valentines: {
        label: "Valentine's",
        splashTitleTop: 'Happy',
        splashTitleBottom: "Valentine's",
        splashSubtitle: 'to the one who holds my heart',
        treeScript: 'You Are My Heart',
        memoriesTitle: 'Moments I Cherish With You',
        messageTitle: "Happy Valentine's Day!",
        messageLines: [
          'Out of all the people in the world, somehow I got lucky enough to know and love you.',
          'Every ordinary day feels brighter just because you are in it.',
          'Thank you for your warmth, your laughter, and the kindness you bring to my life.',
          'No matter the season, my heart is always yours.',
        ],
        signature: 'All my love — Forever Yours',
        giftTitle: 'A Heart Full of Wishes!',
        giftText: 'Just a gentle reminder of how deeply loved and appreciated you are.',
        giftBadge: "VALENTINE'S DAY 2026",
        finalLine: 'Yours, Always ♥',
      },
      christmas: {
        label: 'Christmas',
        splashTitleTop: 'Merry',
        splashTitleBottom: 'Christmas',
        splashSubtitle: 'wishing you peace, joy & warmth',
        treeScript: 'Merry Christmas!',
        memoriesTitle: 'Warmest Holiday Memories',
        messageTitle: 'Merry Christmas!',
        messageLines: [
          'May the magic of Christmas fill your home with warmth, peace, and twinkling joy.',
          'Thank you for every laugh, every kindness, and every cherished memory we shared this year.',
          'Wishing you cosy evenings, bright lights, and hearts full of gratitude this holiday season.',
          'May the coming year bring you health, happiness, and endless blessings.',
        ],
        signature: 'With warm holiday love — Your Family & Friends',
        giftTitle: 'A Christmas Gift Under the Tree!',
        giftText: 'Unwrap a box full of peace, love, and festive cheer made just for you.',
        giftBadge: 'MERRY CHRISTMAS 2026',
        finalLine: 'Merry Christmas & Happy Holidays ✨',
      },
    },
  },

  // REVIEW: native speaker
  si: {
    ui: {
      pullTitle: 'ඔබට, ආදරණීය තෑග්ගක්',
      pullHint: 'අදින්න සහ අතහරින්න',
      // REVIEW: native speaker
      pullTapHint: 'දුන්න ඇද ඉලක්කයට විදින්න — හෝ ස්පර්ශ කරන්න',
      splashKicker: 'ප්‍රාර්ථනාවක් කරන්න...',
      treeTitle: 'පිපෙන පැතුම්',
      treeKicker: 'මේ මොහොත වටිනා කරගන්න',
      treeSubline: 'මේ වසර සතුටින් පිපෙන එකක් වේවා',
      scrollPill: 'මතකයන් බලන්න',
      photoWord: 'ඡායාරූපය',
      photosWord: 'ඡායාරූප',
      messageBadge: 'ඔබට පණිවිඩයක්',
      giftCta: 'තෑග්ග විවෘත කරන්න',
      giftButton: 'පැතුම් ලබාගන්න ♥',
      createBtn: 'ඔබේම එකක් සාදන්න',
      createLikeThis: 'මෙවැනිම පැතුමක් සාදන්න',
      studioTitle: 'ඔබේ පැතුම සාදන්න',
      studioSubtitle: 'අවස්ථාව, භාෂාව, වර්ණ තේමාව සහ ඔබේ පණිවිඩය තෝරන්න.',
      occasionLabel: 'අවස්ථාව',
      languageLabel: 'භාෂාව',
      // REVIEW: native speaker
      tabForm: 'සකසන්න',
      tabPreview: 'පෙරදසුන',
      livePreviewLabel: 'සජීවී පෙරදසුන',
      stageWish: 'ගස සහ ලිපිය',
      stageSplash: 'ආරම්භය',
      stageBow: 'දුන්න',
    },
    presets: {
      birthday: {
        label: 'උපන්දිනය',
        splashTitleTop: 'සුබ',
        splashTitleBottom: 'උපන්දිනයක්',
        splashSubtitle: 'ආදරණීය ඔබ වෙනුවෙන්',
        treeScript: 'සුබ උපන්දිනයක්!',
        memoriesTitle: 'ලස්සන මතකයන් එකතුව',
        messageTitle: 'සුබ උපන්දිනයක් වේවා!',
        messageLines: [
          'ඔබේ කරුණාව, සිනහව සහ ආදරය අප හැමෝගේම ජීවිත ආලෝකමත් කරනවා.',
          'ඔබ අප වෙනුවෙන් දුන් හැම සුන්දර මොහොතක්ම අපේ හදවත් තුළ සදා රැඳී තියෙනවා.',
          'මේ නව වසර ඔබට සතුට, සැනසීම සහ නිරෝගී සුවය ගෙන එන වසරක් වේවා.',
          'ඔබේ සියලු යහපත් ප්‍රාර්ථනාවන් ඉටු වේවා!',
        ],
        signature: 'සියලු ආදරයෙන් — ඔබේ පවුලේ අය සහ මිතුරන්',
        giftTitle: 'ඔබට විශේෂ උපන්දින තෑග්ගක්!',
        giftText: 'ඔබ අපේ ජීවිතවලට සතුට ගෙන දුන්නා. අද දවස ඔබ වෙනුවෙන්මයි.',
        giftBadge: 'සුබ උපන්දිනයක් 2026',
        finalLine: 'අපි ඔබට ආදරෙයි. සදහටම.',
      },
      anniversary: {
        label: 'සංවත්සරය',
        splashTitleTop: 'සුබ',
        splashTitleBottom: 'සංවත්සරයක්',
        splashSubtitle: 'ආදරණීය ගමනක සුන්දර සැමරුම',
        treeScript: 'සදා ආදරයෙන්',
        memoriesTitle: 'අපේ සුන්දර මතකයන්',
        messageTitle: 'සුබ සංවත්සරයක් වේවා!',
        messageLines: [
          'එකට ගෙවුණු තවත් වසරක් පුරා ඔබ සමඟ බෙදාගත් හැම මොහොතක්ම අතිශයින් වටිනවා.',
          'හැම සිනහවකටම, හැම සහයෝගයකටම සහ ඔබේ ආදරයට බොහොම ස්තූතියි.',
          'ඉදිරි වසරත් සතුටින් සහ ආදරයෙන් පිරී ඉතිරී යේවා!',
        ],
        signature: 'සදා ඔබේම — මුළු හදවතින්ම',
        giftTitle: 'අපේ ආදරණීය සැමරුම!',
        giftText: 'ඔබ සමඟ ගෙවන හැම දවසක්ම සැමරීමට වටිනවා.',
        giftBadge: 'සුබ සංවත්සරයක් 2026',
        finalLine: 'සදා ආදරයෙන් ♥',
      },
      'mothers-day': {
        label: 'මව්වරුන්ගේ දිනය',
        splashTitleTop: 'සුබ',
        splashTitleBottom: 'මව්වරුන්ගේ දිනයක්',
        splashSubtitle: 'අපේ නිවසේ හදවත බඳු අම්මාට',
        treeScript: 'ස්තූතියි අම්මේ',
        memoriesTitle: 'අම්මා සමඟ ලස්සන මතකයන්',
        messageTitle: 'සුබ මව්වරුන්ගේ දිනයක්!',
        messageLines: [
          'ඔබේ අප්‍රමාණ ආදරය අපේ ජීවිතවල හැම හොඳ දෙයකටම මුල වුණා.',
          'ඔබ නිහඬව කළ හැම කැපකිරීමක්ම අපේ හදවත් තුළ සදා ගෞරවයෙන් තියෙනවා.',
          'අද දවස ඔබට සතුට සහ විවේකය ලැබෙන ලස්සන දවසක් වේවා!',
        ],
        signature: 'ආදරයෙන් සහ කෘතඥතාවෙන් — ඔබේ පවුලේ අය',
        giftTitle: 'ඔබට පැතුම් මල් පොකුරක්!',
        giftText: 'ඔබ හැමදාම අපිව මුලට තැබුවා. අද දවස ඔබ වෙනුවෙන්.',
        giftBadge: 'මව්වරුන්ගේ දිනය 2026',
        finalLine: 'අපි ඔබට ආදරෙයි. සදහටම.',
      },
      graduation: {
        label: 'උපාධි ප්‍රදානය',
        splashTitleTop: 'උණුසුම්',
        splashTitleBottom: 'සුබ පැතුම්!',
        splashSubtitle: 'ඔබේ උත්සාහයේ සුන්දර ජයග්‍රහණය',
        treeScript: 'ඔබ ගැන ආඩම්බරයි!',
        memoriesTitle: 'මේ ගමනේ මතකයන්',
        messageTitle: 'උණුසුම් සුබ පැතුම්!',
        messageLines: [
          'ඔබේ කැපවීම, නොපසුබස්නා වීර්යය සහ ධෛර්යය ඔබව මේ ජයග්‍රහණය වෙත ගෙනාවා.',
          'ඉදිරි අනාගතය සාර්ථකත්වයෙන් සහ සතුටින් පිරී යේවා!',
        ],
        signature: 'ආඩම්බරයෙන් — ඔබේ පවුලේ අය සහ මිතුරන්',
        giftTitle: 'නව ගමනකට සුබ පැතුම්!',
        giftText: 'ඔබ මේ ජයග්‍රහණයට සම්පූර්ණයෙන්ම සුදුසුයි!',
        giftBadge: '2026 ජයග්‍රහණය',
        finalLine: 'අනාගතය ඔබේමයි ♥',
      },
      valentines: {
        label: 'ආදරවන්තයින්ගේ දිනය',
        splashTitleTop: 'සුබ',
        splashTitleBottom: 'ආදරවන්තයින්ගේ දිනයක්',
        splashSubtitle: 'මගේ හදවත හිමි ඔබ වෙනුවෙන්',
        treeScript: 'මගේ හදවත ඔබයි',
        memoriesTitle: 'ඔබ සමඟ සුන්දර මතකයන්',
        messageTitle: 'සුබ ආදරවන්තයින්ගේ දිනයක්!',
        messageLines: [
          'ඔබ මගේ ජීවිතයට පැමිණි දා සිට හැම දවසක්ම වඩාත් ලස්සන වුණා.',
          'ඔබේ ආදරය සහ කරුණාව වෙනුවෙන් මගේ මුළු හදවතින්ම ස්තූතියි.',
        ],
        signature: 'සියලු ආදරයෙන් — සදා ඔබේ',
        giftTitle: 'ආදරය පිරුණු තෑග්ගක්!',
        giftText: 'ඔබ මට කොතරම් විශේෂද කියා මතක් කිරීමක් පමණයි.',
        giftBadge: 'ආදර දිනය 2026',
        finalLine: 'සදා ඔබේම ♥',
      },
      // REVIEW: native speaker
      christmas: {
        label: 'නත්තල',
        splashTitleTop: 'සුබ',
        splashTitleBottom: 'නත්තලක්!',
        splashSubtitle: 'සාමය, සතුට සහ ආදරය පිරුණු නත්තලක් වේවා',
        treeScript: 'සුබ නත්තලක්!',
        memoriesTitle: 'නත්තල් උත්සවයේ සුන්දර මතකයන්',
        messageTitle: 'සුබ නත්තලක් වේවා!',
        messageLines: [
          'මේ නත්තල් සමයේ ඔබේ නිවස සාමයෙන්, සතුටින් සහ ආලෝකයෙන් පිරී ඉතිරී යේවා.',
          'මේ වසර පුරා අප බෙදාගත් සෑම සුන්දර මතකයකටම හදවතින්ම ස්තූතියි.',
          'උදාවන නව වසර ඔබට ආශිර්වාදය සහ නිරෝගී සුවය ගෙන එන වසරක් වේවා!',
        ],
        signature: 'ආදරණීය නත්තල් සුබපැතුම් — ඔබේ පවුලේ අය සහ මිතුරන්',
        giftTitle: 'නත්තල් ගස යට ඔබේ තෑග්ග!',
        giftText: 'සාමය, සතුට සහ ආදරය පිරුණු විශේෂ නත්තල් තෑග්ගක් ඔබ වෙනුවෙන්.',
        giftBadge: 'සුබ නත්තලක් 2026',
        finalLine: 'සුබ නත්තලක් සහ සුබ නව වසරක් ✨',
      },
    },
  },

  // REVIEW: native speaker
  ta: {
    ui: {
      pullTitle: 'உங்களுக்காக ஒரு சிறிய அன்பளிப்பு',
      pullHint: 'இழுத்து விடவும்',
      // REVIEW: native speaker
      pullTapHint: 'வில்லை இழுத்து இலக்கை நோக்கி எய்யவும் — அல்லது தட்டவும்',
      splashKicker: 'ஒரு ஆசை கேளுங்கள்...',
      treeTitle: 'மலரும் வாழ்த்துக்கள்',
      treeKicker: 'இந்த தருணம் இனிதாக...',
      treeSubline: 'இந்த ஆண்டு மகிழ்ச்சியுடன் மலரட்டும்',
      scrollPill: 'நினைவுகளைப் பார்க்க கீழே செல்லவும்',
      photoWord: 'புகைப்படம்',
      photosWord: 'புகைப்படங்கள்',
      messageBadge: 'உங்களுக்கான செய்தி',
      giftCta: 'பரிசைத் திறக்கவும்',
      giftButton: 'வாழ்த்துக்களைப் பெறுங்கள் ♥',
      createBtn: 'நீங்களே உருவாக்குங்கள்',
      createLikeThis: 'இதேபோல் வாழ்த்து உருவாக்குங்கள்',
      studioTitle: 'உங்கள் வாழ்த்தை உருவாக்குங்கள்',
      studioSubtitle: 'நிகழ்வு, மொழி, நிறம் மற்றும் உங்கள் செய்தியைத் தேர்ந்தெடுக்கவும்.',
      occasionLabel: 'நிகழ்வு',
      languageLabel: 'மொழி',
      // REVIEW: native speaker
      tabForm: 'திருத்து',
      tabPreview: 'முன்னோட்டம்',
      livePreviewLabel: 'நேரடி முன்னோட்டம்',
      stageWish: 'மரம் & கடிதம்',
      stageSplash: 'முகப்பு',
      stageBow: 'வில்',
    },
    presets: {
      birthday: {
        label: 'பிறந்தநாள்',
        splashTitleTop: 'இனிய',
        splashTitleBottom: 'பிறந்தநாள்',
        splashSubtitle: 'அன்பான உங்களுக்காக',
        treeScript: 'இனிய பிறந்தநாள்!',
        memoriesTitle: 'நமது அழகான நினைவுகள்',
        messageTitle: 'இனிய பிறந்தநாள் வாழ்த்துக்கள்!',
        messageLines: [
          'உங்கள் அன்பும் சிரிப்பும் நம் அனைவரின் வாழ்விலும் ஒளியேற்றுகிறது.',
          'நீங்கள் பகிர்ந்த ஒவ்வொரு இனிய தருணமும் எங்கள் இதயத்தில் பொக்கிஷமாக உள்ளது.',
          'இந்த புதிய ஆண்டு உங்களுக்கு மகிழ்ச்சி, அமைதி மற்றும் நலத்தைத் தரட்டும்.',
        ],
        signature: 'அன்புடன் — உங்கள் குடும்பமும் நண்பர்களும்',
        giftTitle: 'உங்களுக்கான சிறப்பு பிறந்தநாள் பரிசு!',
        giftText: 'இன்று முழுக்க முழுக்க உங்களைக் கொண்டாடும் நாள்.',
        giftBadge: 'இனிய பிறந்தநாள் 2026',
        finalLine: 'என்றும் அன்புடன் ♥',
      },
      anniversary: {
        label: 'திருமண நாள்',
        splashTitleTop: 'இனிய',
        splashTitleBottom: 'நினைவு நாள்',
        splashSubtitle: 'என்றும் நிலைத்திருக்கும் அன்பிற்காக',
        treeScript: 'என்றும் இணைந்திருப்போம்',
        memoriesTitle: 'நமது இனிய தருணங்கள்',
        messageTitle: 'இனிய ஆண்டு நிறைவு வாழ்த்துக்கள்!',
        messageLines: [
          'உங்களுடன் கழித்த ஒவ்வொரு ஆண்டும் ஒரு அழகிய கனவு போல இனிமையானது.',
          'எல்லா சிரிப்புகளுக்கும் அன்பிற்கும் என் இதயப்பூர்வமான நன்றி.',
          'வரும் ஆண்டுகளும் அன்பாலும் மகிழ்ச்சியாலும் நிறையட்டும்.',
        ],
        signature: 'என்றும் உன்னுடன் — அன்புடன்',
        giftTitle: 'நமக்கான ஒரு இனிய ஆச்சரியம்!',
        giftText: 'உன்னுடன் இருக்கும் ஒவ்வொரு நாளும் கொண்டாடத்தக்கது.',
        giftBadge: 'நினைவு நாள் 2026',
        finalLine: 'என்றும் உன்னுடன் ♥',
      },
      'mothers-day': {
        label: 'அன்னையர் தினம்',
        splashTitleTop: 'இனிய',
        splashTitleBottom: 'அன்னையர் தினம்',
        splashSubtitle: 'நம் இல்லத்தின் இதயமான அம்மாவுக்கு',
        treeScript: 'நன்றி அம்மா',
        memoriesTitle: 'அம்மாவுடன் இனிய நினைவுகள்',
        messageTitle: 'இனிய அன்னையர் தின வாழ்த்துக்கள்!',
        messageLines: [
          'உங்கள் நிபந்தனையற்ற அன்பே எங்கள் வாழ்வின் அனைத்து நன்மைகளுக்கும் காரணம்.',
          'நீங்கள் செய்த ஒவ்வொரு தியாகமும் எங்கள் நெஞ்சில் என்றும் வாழும்.',
          'இன்று உங்கள் மனம் மகிழ்ச்சியால் நிறையட்டும்.',
        ],
        signature: 'என்றும் நன்றியுடனும் அன்புடனும் — உங்கள் குடும்பம்',
        giftTitle: 'அன்பான வாழ்த்துப் பூங்கொத்து!',
        giftText: 'எப்போதும் எங்களை முன்னிறுத்திய உங்களுக்கு இன்று உங்கள் நாள்.',
        giftBadge: 'அன்னையர் தினம் 2026',
        finalLine: 'அம்மா, நாங்கள் உங்களை நேசிக்கிறோம் ♥',
      },
      graduation: {
        label: 'பட்டமளிப்பு',
        splashTitleTop: 'வாழ்த்துக்கள்',
        splashTitleBottom: 'பட்டதாரி!',
        splashSubtitle: 'உங்கள் கடின உழைப்பிற்குக் கிடைத்த வெற்றி',
        treeScript: 'பெருமைப்படுகிறோம்!',
        memoriesTitle: 'வெற்றிப் பயணத்தின் நினைவுகள்',
        messageTitle: 'மனமார்ந்த வாழ்த்துக்கள்!',
        messageLines: [
          'உங்கள் விடாமுயற்சியும் துணிச்சலும் உங்களை இந்த வெற்றிக்குக் கொண்டு வந்தன.',
          'உங்கள் எதிர்காலம் மேலும் பல சாதனைகளால் பிரகாசிக்க வாழ்த்துகிறோம்.',
        ],
        signature: 'பெருமையுடன் — குடும்பமும் நண்பர்களும்',
        giftTitle: 'புதிய அத்தியாயம் தொடங்குகிறது!',
        giftText: 'இந்த வெற்றிக்கு நீங்கள் முற்றிலும் தகுதியானவர்!',
        giftBadge: '2026 வெற்றி',
        finalLine: 'எதிர்காலம் உங்களுடையது ♥',
      },
      valentines: {
        label: 'காதலர் தினம்',
        splashTitleTop: 'இனிய',
        splashTitleBottom: 'காதலர் தினம்',
        splashSubtitle: 'என் இதயத்தை வென்றவருக்கு',
        treeScript: 'நீயே என் இதயம்',
        memoriesTitle: 'உன்னுடன் பொன்னான தருணங்கள்',
        messageTitle: 'இனிய காதலர் தின வாழ்த்துக்கள்!',
        messageLines: [
          'உன் வருகையால் என் ஒவ்வொரு நாளும் அழகாக மாறியது.',
          'என்றும் மாறாத அன்பிற்கும் கனிவிற்கும் மிக்க நன்றி.',
        ],
        signature: 'என் முழு அன்புடன் — என்றும் உனக்கே',
        giftTitle: 'அன்பு நிறைந்த வாழ்த்து!',
        giftText: 'நீ எனக்கு எவ்வளவு சிறப்பு வாய்ந்தவர் என்பதை நினைவூட்டும் சிறிய பரிசு.',
        giftBadge: 'காதலர் தினம் 2026',
        finalLine: 'என்றும் உன்னுடன் ♥',
      },
      // REVIEW: native speaker
      christmas: {
        label: 'கிறிஸ்துமஸ்',
        splashTitleTop: 'இனிய',
        splashTitleBottom: 'கிறிஸ்துமஸ்',
        splashSubtitle: 'அமைதி, மகிழ்ச்சி மற்றும் அன்பு நிறைந்த நன்னாள்',
        treeScript: 'இனிய கிறிஸ்துமஸ்!',
        memoriesTitle: 'இனிய பண்டிகை நினைவுகள்',
        messageTitle: 'இனிய கிறிஸ்துமஸ் வாழ்த்துக்கள்!',
        messageLines: [
          'இந்த கிறிஸ்துமஸ் உங்கள் இல்லத்தில் அமைதி, ஒளி மற்றும் மகிழ்ச்சியை நிரப்பட்டும்.',
          'இந்த ஆண்டு நாம் பகிர்ந்த அழகான தருணங்களுக்கும் அன்பிற்கும் மிக்க நன்றி.',
          'வரும் புத்தாண்டு உங்களுக்கு நலம் மற்றும் வளத்தைத் தர வாழ்த்துகிறோம்!',
        ],
        signature: 'அன்பான கிறிஸ்துமஸ் வாழ்த்துக்களுடன் — குடும்பமும் நண்பர்களும்',
        giftTitle: 'மரத்தின் கீழ் உங்களுக்கான பரிசு!',
        giftText: 'அமைதியும் அன்பும் நிறைந்த சிறப்பு கிறிஸ்துமஸ் வாழ்த்துக்கள்.',
        giftBadge: 'இனிய கிறிஸ்துமஸ் 2026',
        finalLine: 'இனிய கிறிஸ்துமஸ் & புத்தாண்டு ✨',
      },
    },
  },

  // REVIEW: native speaker
  hi: {
    ui: {
      pullTitle: 'आपके लिए एक छोटा सा तोहफ़ा',
      pullHint: 'खींचें और छोड़ें',
      // REVIEW: native speaker
      pullTapHint: 'धनुष खींचकर निशाने पर तीर चलाएँ — या टैप करें',
      splashKicker: 'एक दुआ माँगें...',
      treeTitle: 'खिलती शुभकामनाएँ',
      treeKicker: 'इस पल को ख़ास बनाएँ',
      treeSubline: 'यह साल खुशियों से खिल उठे',
      scrollPill: 'यादों के लिए नीचे स्क्रॉल करें',
      photoWord: 'तस्वीर',
      photosWord: 'तस्वीरें',
      messageBadge: 'आपके लिए एक संदेश',
      giftCta: 'अपना तोहफ़ा खोलें',
      giftButton: 'शुभकामनाएँ पाएँ ♥',
      createBtn: 'अपना बनाएँ',
      createLikeThis: 'ऐसी ही शुभकामना बनाएँ',
      studioTitle: 'अपनी शुभकामना बनाएँ',
      studioSubtitle: 'अवसर, भाषा, रंग और अपना संदेश चुनें।',
      occasionLabel: 'अवसर',
      languageLabel: 'भाषा',
      // REVIEW: native speaker
      tabForm: 'संपादित करें',
      tabPreview: 'प्रीव्यू',
      livePreviewLabel: 'लाइव प्रीव्यू',
      stageWish: 'पेड़ और पत्र',
      stageSplash: 'स्प्लैश',
      stageBow: 'धनुष',
    },
    presets: {
      birthday: {
        label: 'जन्मदिन',
        splashTitleTop: 'जन्मदिन',
        splashTitleBottom: 'मुबारक हो',
        splashSubtitle: 'एक बेहद ख़ास इंसान के लिए',
        treeScript: 'जन्मदिन मुबारक!',
        memoriesTitle: 'खूबसूरत यादें साथ बिताईं',
        messageTitle: 'जन्मदिन की हार्दिक शुभकामनाएँ!',
        messageLines: [
          'आपकी मुस्कान, प्यार और अपनापन हर किसी की ज़िंदगी को रोशन कर देता है।',
          'आपके साथ बिताए हर छोटे-छोटे पल हमारे दिल में अनमोल यादों की तरह बसे हैं।',
          'आने वाला साल आपके लिए सुख, शांति और ढेर सारी खुशियाँ लेकर आए।',
        ],
        signature: 'ढेर सारे प्यार के साथ — आपका परिवार और दोस्त',
        giftTitle: 'आपके लिए एक ख़ास जन्मदिन तोहफ़ा!',
        giftText: 'आज का दिन पूरी तरह से आपके नाम है।',
        giftBadge: 'जन्मदिन मुबारक 2026',
        finalLine: 'हम आपसे हमेशा प्यार करते हैं ♥',
      },
      anniversary: {
        label: 'सालगिरह',
        splashTitleTop: 'सालगिरह',
        splashTitleBottom: 'मुबारक हो',
        splashSubtitle: 'साथ बिताए खूबसूरत सफ़र के नाम',
        treeScript: 'हमेशा साथ रहें',
        memoriesTitle: 'हमारे पसंदीदा पल',
        messageTitle: 'सालगिरह की ढेरों बधाइयाँ!',
        messageLines: [
          'साथ चलते हुए एक और साल बीता, और आपके साथ हर याद आज भी उतनी ही ख़ास है।',
          'हर मुस्कान, हर साथ और हर सपने के लिए दिल से शुक्रिया।',
        ],
        signature: 'सदैव आपका — पूरे दिल से',
        giftTitle: 'हमारे लिए एक प्यारा सरप्राइज़!',
        giftText: 'आपके साथ हर दिन जश्न मनाने लायक है।',
        giftBadge: 'सालगिरह 2026',
        finalLine: 'हमेशा साथ ♥',
      },
      'mothers-day': {
        label: 'मातृ दिवस',
        splashTitleTop: 'मातृ दिवस',
        splashTitleBottom: 'की शुभकामनाएँ',
        splashSubtitle: 'हमारे घर की धड़कन, माँ के लिए',
        treeScript: 'शुक्रिया, माँ',
        memoriesTitle: 'माँ के साथ अनमोल पल',
        messageTitle: 'मातृ दिवस की हार्दिक शुभकामनाएँ!',
        messageLines: [
          'आपके निस्वार्थ प्यार ने हमारी ज़िंदगी की हर अच्छाई को संवारा है।',
          'आपका हर त्याग और हर स्नेह भरा शब्द हमारे दिल में हमेशा बसा रहेगा।',
        ],
        signature: 'अपार सम्मान और प्यार के साथ — आपका परिवार',
        giftTitle: 'आपके लिए शुभकामनाओं का गुलदस्ता!',
        giftText: 'आपने हमेशा सबको पहले रखा — आज का दिन सिर्फ़ आपका है।',
        giftBadge: 'मातृ दिवस 2026',
        finalLine: 'हम आपसे बहुत प्यार करते हैं, माँ ♥',
      },
      graduation: {
        label: 'दीक्षांत',
        splashTitleTop: 'बधाई हो',
        splashTitleBottom: 'ग्रेजुएट!',
        splashSubtitle: 'आपकी मेहनत रंग लाई',
        treeScript: 'हमें आप पर गर्व है!',
        memoriesTitle: 'इस सफ़र की यादें',
        messageTitle: 'शानदार सफलता पर बधाई!',
        messageLines: [
          'आपकी मेहनत, लगन और हौसले ने आपको इस मुक़ाम तक पहुँचाया है।',
          'आगे का सफ़र नई उपलब्धियों और खुशियों से भरा हो, यही दुआ है।',
        ],
        signature: 'गर्व और प्यार के साथ — परिवार और दोस्त',
        giftTitle: 'एक नई शुरुआत की बधाई!',
        giftText: 'आप इस कामयाबी के पूरी तरह हक़दार हैं!',
        giftBadge: 'बैच 2026',
        finalLine: 'भविष्य आपका है ♥',
      },
      valentines: {
        label: 'वैलेंटाइन डे',
        splashTitleTop: 'हैप्पी',
        splashTitleBottom: 'वैलेंटाइन डे',
        splashSubtitle: 'जो मेरे दिल के सबसे करीब है',
        treeScript: 'तुम ही मेरी धड़कन हो',
        memoriesTitle: 'तुम्हारे साथ बिताए प्यारे पल',
        messageTitle: 'वैलेंटाइन डे की शुभकामनाएँ!',
        messageLines: [
          'तुम्हारे होने से हर आम दिन भी बेहद ख़ास लगने लगता है।',
          'तुम्हारे प्यार, मुस्कान और साथ के लिए दिल से शुक्रिया।',
        ],
        signature: 'पूरे दिल से — हमेशा तुम्हारा',
        giftTitle: 'प्यार भरा एक छोटा सा तोहफ़ा!',
        giftText: 'बस यह याद दिलाने के लिए कि तुम मेरे लिए कितने ख़ास हो।',
        giftBadge: 'वैलेंटाइन डे 2026',
        finalLine: 'सदैव तुम्हारा ♥',
      },
      // REVIEW: native speaker
      christmas: {
        label: 'क्रिसमस',
        splashTitleTop: 'मेरी',
        splashTitleBottom: 'क्रिसमस!',
        splashSubtitle: 'शांति, खुशियाँ और ढेर सारा प्यार आपके नाम',
        treeScript: 'मेरी क्रिसमस!',
        memoriesTitle: 'त्योहार की प्यारी यादें',
        messageTitle: 'क्रिसमस की हार्दिक शुभकामनाएँ!',
        messageLines: [
          'क्रिसमस की यह रौशनी आपके घर को शांति, गर्माहट और खुशियों से भर दे।',
          'इस साल आपके साथ बिताए हर मुस्कुराते पल और प्यार के लिए दिल से शुक्रिया।',
          'आने वाला साल आपके जीवन में नई उम्मीदें, सेहत और ढेर सारी खुशियाँ लाए!',
        ],
        signature: 'ढेर सारे प्यार के साथ — आपका परिवार और दोस्त',
        giftTitle: 'क्रिसमस ट्री के नीचे आपका तोहफ़ा!',
        giftText: 'आपके लिए खुशियों, प्यार और शुभकामनाओं से भरा ख़ास तोहफ़ा।',
        giftBadge: 'मेरी क्रिसमस 2026',
        finalLine: 'मेरी क्रिसमस और नव वर्ष की शुभकामनाएँ ✨',
      },
    },
  },
};

export function getUi(lang?: LangCode): UiStrings {
  return PACKS[lang ?? 'en']?.ui ?? PACKS.en.ui;
}

export function getPresetText(occasion: OccasionId = 'birthday', lang: LangCode = 'en'): PresetText {
  return PACKS[lang]?.presets[occasion] ?? PACKS.en.presets[occasion];
}
