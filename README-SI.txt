YASIYA AI - ආරම්භක උපදෙස්

මෙය Sinhala + English AI chat website එකේ ආරම්භක project එකයි.

වැදගත්:
- AI පිළිතුරු ලබාගැනීමට OpenAI API key එකක් අවශ්‍යයි.
- API key එක කිසිවිටෙක public HTML/JavaScript file එකක දාන්න එපා.
- මෙම project එකේ key එක server එකේ .env file එකක තබනවා.
- API භාවිතයට ගාස්තු අය විය හැකියි. OpenAI account එකේ billing සහ usage limits පරීක්ෂා කරන්න.
- AI පිළිතුරු වැරදි විය හැකි නිසා වැදගත් කරුණු වෙනත් විශ්වාසදායක මූලාශ්‍රයකින් පරීක්ෂා කරන්න.

ඔබට අවශ්‍ය දේ:
1. Node.js 18 හෝ ඊට අලුත් version එකක්.
2. OpenAI API key එකක්.

පරිගණකයක ක්‍රියාත්මක කරන ආකාරය:
1. ZIP එක extract කරන්න.
2. Terminal එකෙන් project folder එකට යන්න.
3. .env.example file එක copy කර .env කියලා නම් කරන්න.
4. .env file එක ඇතුළේ OPENAI_API_KEY= තැනට ඔබේ API key එක දාන්න.
5. Terminal එකෙන්: node --env-file=.env server.js
6. Browser එකෙන් http://localhost:3000 විවෘත කරන්න.

වෙබ් අඩවිය අන්තර්ජාලයට දාන්න:
- Node.js server එකක් සහ environment variables සකස් කළ හැකි hosting service එකකට project එක deploy කරන්න.
- Hosting dashboard එකේ OPENAI_API_KEY සහ AI_MODEL environment variables සකස් කරන්න.
- API key එක GitHub හෝ public repository එකකට upload කරන්න එපා.

Voice:
- Voice recognition සහ speech playback browser/phone එක අනුව වෙනස් විය හැකියි.
- පළමු වතාවේ browser autoplay block කළොත් “Welcome message අහන්න” button එක ඔබන්න.
- Sinhala speech recognition සෑම browser එකකම සහාය නොදක්වන්න පුළුවන්.
