/* Bhasha: ek button se poora app English ya Hindi. App jo bhi likhta hai wo screen par aane se pehle yahan se guzarta hai, isliye kuch jhalakta nahi */
(() => {
  const RAW = `
Scoreboard||स्कोरबोर्ड
Top 5||टॉप 5
Analysis||विश्लेषण
Results||नतीजे
Result aaya|Result is in|नतीजा आया
Ask Claude||Claude से पूछें
Batting||बल्लेबाज़ी
Bowling||गेंदबाज़ी
Batsman||बल्लेबाज़
Batsmen||बल्लेबाज़
Bowler||गेंदबाज़
Bowlers||गेंदबाज़
R||रन
B||गेंद
4s||4
6s||6
S/R||स्ट्रा.रेट
O||ओवर
M||मेडन
W||विके.
Econ||इकॉ.
Extras||अतिरिक्त
Total runs||कुल रन
Yet to bat||बल्लेबाज़ी बाकी
Did not bat||बल्लेबाज़ी नहीं की
Fall of wickets||विकेट कब गिरे
not out||नाबाद
Batting, strike par|Batting, on strike|बल्लेबाज़ी, स्ट्राइक पर
(C)||(कप्तान)
(Wk)||(कीपर)
(C) (Wk)||(कप्तान, कीपर)
CAP||कप्तान
WK||कीपर
bowling abhi|bowling now|अभी गेंदबाज़ी
Stumps||दिन का खेल खत्म
Finished||खत्म
Live||लाइव
Lunch||लंच
Tea||चाय
Drinks||पानी का ब्रेक
Drinks Break||पानी का ब्रेक
Dinner||डिनर
Bad Light||रोशनी कम
Bad light||रोशनी कम
Rain||बारिश
Rain delay||बारिश से रुका
Wet Outfield||मैदान गीला
Wet outfield||मैदान गीला
Match delayed||मैच में देरी
Match Delayed||मैच में देरी
Start delayed||शुरू होने में देरी
Start Delayed||शुरू होने में देरी
Delayed||देरी
Toss||टॉस
Toss delayed||टॉस में देरी
Toss Delayed||टॉस में देरी
Innings Break||पारी का ब्रेक
Strategic Timeout||टाइमआउट
Super Over||सुपर ओवर
Abandoned||रद्द
Match abandoned||मैच रद्द
Postponed||टल गया
Concussion Sub||बदला खिलाड़ी
In Progress||चालू है
retired hurt||चोट से बाहर गए
retired out||रिटायर आउट
retired not out||रिटायर नाबाद
absent hurt||चोट से नहीं खेले
Innings break||पारी का ब्रेक
Rain Delay||बारिश से रुका
Khel ruka hai|Play stopped|खेल रुका है
Batting baaki|Yet to bat|बल्लेबाज़ी बाकी
batting baaki|yet to bat|बल्लेबाज़ी बाकी
bowling baaki|yet to bowl|गेंदबाज़ी बाकी
batting nahi ki|did not bat|बल्लेबाज़ी नहीं की
bowling nahi ki|did not bowl|गेंदबाज़ी नहीं की
Batting abhi baaki hai|Batting still to come|बल्लेबाज़ी अभी बाकी है
Batting next||अब बल्लेबाज़ी
Bowling next||अब गेंदबाज़ी
Likely, tap to change||अनुमान, बदलने को दबाएं
chance of getting out this over||इस ओवर में आउट होने की संभावना
Win chance||जीत की संभावना
Live win chance||अभी जीत की संभावना
Pre-match win chance||मैच से पहले जीत की संभावना
Match khatam|Match over|मैच खत्म
Match khatam. Poora hisaab Results mein.|Match over. Full report in Results.|मैच खत्म। पूरा हिसाब नतीजे में।
Score||स्कोर
Live score aa raha hai|Live score is loading|लाइव स्कोर आ रहा है
Play is over for today||आज का खेल खत्म
Mausam aa raha hai|Weather is loading|मौसम आ रहा है
Loading match||मैच खुल रहा है
Demo replay||डेमो रीप्ले
Scores level||स्कोर बराबर
Players ki list aa rahi hai...|Player list is loading...|खिलाड़ियों की सूची आ रही है...
Playing 11 toss ke baad yahan aayegi.|Playing 11 will show here after the toss.|टॉस के बाद प्लेइंग 11 यहां आएगी।
C: Captain, Wk: Wicket-keeper, *: strike par|C: Captain, Wk: Wicket-keeper, *: on strike|*: स्ट्राइक पर
C: Captain, Wk: Wicket-keeper||NB: नो बॉल, W: वाइड, B: बाई, LB: लेग बाई
naya|new|नया
Top 5, scoreboard ke hisaab se|Top 5, live|टॉप 5, स्कोरबोर्ड के हिसाब से
Match ke asli Top 5|Actual Top 5 of the match|मैच के असली टॉप 5
Ye hisaab kitna sahi hai|How accurate is this|यह हिसाब कितना सही है
Andaza = ab tak jo kiya + aage jitna karne ki ummeed. Har ball par dobara ginta hai. ▲▼ match se pehle wali list se fark.|Expected = done so far + what he should still add. Recalculated every ball. ▲▼ is the change from our pre-match list.|अनुमान = अब तक जो किया + आगे जितनी उम्मीद है। हर गेंद पर दोबारा गिनता है। ▲▼ मैच से पहले वाली सूची से फर्क।
Kisi bhi player ko dabao, poora analysis khulega.|Tap any player for the full analysis.|किसी भी खिलाड़ी को दबाएं, पूरा विश्लेषण खुलेगा।
form achhi,|good form,|अच्छी फॉर्म,
form kharab.|poor form.|खराब फॉर्म।
Close||बंद करें
Add photo||फोटो लगाएं
Change photo||फोटो बदलें
Remove photo||फोटो हटाएं
. Right-hand batsman.||। दाएं हाथ का बल्लेबाज़।
. Left-hand batsman.||। बाएं हाथ का बल्लेबाज़।
● steady form||● स्थिर फॉर्म
▲ in great form||▲ शानदार फॉर्म
▼ out of form||▼ खराब फॉर्म
steady form||स्थिर फॉर्म
in great form||शानदार फॉर्म
out of form||खराब फॉर्म
In this match, if he bats||इस मैच में, अगर बल्लेबाज़ी की
In this match, if he bowls||इस मैच में, अगर गेंदबाज़ी की
run|runs|रन
runs||रन
innings||पारी
average||औसत
strike rate||स्ट्राइक रेट
Strike rate||स्ट्राइक रेट
fifty|fifties|अर्धशतक
century|centuries|शतक
highest||सर्वोच्च
sixes||छक्के
wicket|wickets|विकेट
economy||इकॉनमी
Economy||इकॉनमी
Last 10 innings (old to new)||पिछली 10 पारियां (पुरानी से नई)
Wickets in last 10 innings (old to new)||पिछली 10 पारियों में विकेट (पुरानी से नई)
Against each bowling type||हर तरह की गेंदबाज़ी के सामने
Against each batsman type||हर तरह के बल्लेबाज़ के सामने
Weakness:||कमज़ोरी:
Strength:||ताकत:
Balls||गेंद
Run|Runs|रन
Out||आउट
Wicket|Wickets|विकेट
Phase||दौर
By phase of innings||पारी के हर दौर में
Right-hand||दाएं हाथ
Left-hand||बाएं हाथ
left-arm pace.||बाएं हाथ का तेज़ गेंदबाज़।
right-arm pace.||दाएं हाथ का तेज़ गेंदबाज़।
left-arm spin.||बाएं हाथ का स्पिनर।
left-arm wrist spin.||बाएं हाथ का कलाई स्पिनर।
off spin.||ऑफ स्पिनर।
leg spin.||लेग स्पिनर।
left-arm pace||बाएं हाथ का तेज़
right-arm pace||दाएं हाथ का तेज़
left-arm spin||बाएं हाथ का स्पिन
left-arm wrist spin||बाएं हाथ का कलाई स्पिन
off spin||ऑफ स्पिन
leg spin||लेग स्पिन
spin||स्पिन
Chance of getting out in one over.||एक ओवर में आउट होने की संभावना।
Chance of a wicket in one over.||एक ओवर में विकेट की संभावना।
Stadium||स्टेडियम
New ball (1-30)||नई गेंद (1-30)
Overs 31-80||ओवर 31-80
After 80 overs||80 ओवर के बाद
Middle overs||बीच के ओवर
Who will win||कौन जीतेगा
Matchups||आमने-सामने
Playing 11||प्लेइंग 11
Even contest||बराबर की टक्कर
even||बराबर
Even||बराबर
Home ground||घरेलू मैदान
This stadium||यह स्टेडियम
Recent results||हाल के नतीजे
Head to head||आपसी रिकॉर्ड
Toss effect||टॉस का असर
, baad mein kare to|, batting second|, बाद में करे तो
How accurate is the model||मॉडल कितना सही है
Today's pitch and dew||आज की पिच और ओस
Pitch and toss||पिच और टॉस
Pace||तेज़
Spin||स्पिन
Balanced||बराबर
Chasing||पीछा करने वाली
No dew||ओस नहीं
Some dew||थोड़ी ओस
Heavy dew||भारी ओस
Kisi ka ghar nahi.|Neutral ground.|किसी का घरेलू मैदान नहीं।
vs||बनाम
Number: us bowler ka poora over khelne par out hone ka chance. Koi aur jodi dekhni ho to upar batsman ya bowler ke gole par tap karo.|The number is the chance of getting out if he faces a full over from that bowler. To check another pair, tap the batsman or bowler at the top.|यह संख्या उस गेंदबाज़ का पूरा ओवर खेलने पर आउट होने की संभावना है। कोई और जोड़ी देखनी हो तो ऊपर बल्लेबाज़ या गेंदबाज़ को दबाएं।
✓ Asli playing 11|✓ Confirmed playing 11|✓ असली प्लेइंग 11
Andaza. Asli 11 aate hi khud badlegi|Expected. Updates when the real 11 is out|अनुमान। असली 11 आते ही खुद बदलेगी
Bahar baithe:|On the bench:|बाहर बैठे:
Squad ke baaki khiladi:|Rest of the squad:|टीम के बाकी खिलाड़ी:
andaza|expected|अनुमान
Naam dabao to us khiladi ka poora analysis khulega.|Tap a name for the full analysis.|नाम दबाएं, उस खिलाड़ी का पूरा विश्लेषण खुलेगा।
Team news||टीम की खबर
Match se pehle ki khabar|News before the match|मैच से पहले की खबर
Hourly weather||हर घंटे का मौसम
Mausam ka data abhi nahi mila.|No weather data yet.|मौसम का डेटा अभी नहीं मिला।
Forecast match se 9 din pehle aata hai.|The forecast comes 9 days before the match.|पूर्वानुमान मैच से 9 दिन पहले आता है।
Last matches here||यहां के पिछले मैच
Koi match nahi|No matches|कोई मैच नहीं
Won||जीत
Lost||हार
Our report card||हमारा रिपोर्ट कार्ड
Live predictions||लाइव अनुमान
All matches||सभी मैच
Sirf woh prediction jo match shuru hone se pehle lock hui. Baad mein badalti nahi.|Only predictions locked before the match started. They never change later.|सिर्फ वे अनुमान जो मैच शुरू होने से पहले लॉक हुए। बाद में बदलते नहीं।
Pehla live result match khatam hone par yahan aayega.|The first live result will show here when a match ends.|पहला लाइव नतीजा मैच खत्म होने पर यहां आएगा।
Kisi bhi match par tap karo: hamne kya kaha tha aur kya hua, poora analysis khulega.|Tap any match to see what we said and what happened.|किसी भी मैच को दबाएं: हमने क्या कहा था और क्या हुआ, सब खुलेगा।
Match chalu hai|Match in progress|मैच चालू है
Test chalu|Test in progress|टेस्ट चालू
Yeh purane match ka check hai, prediction us din lock nahi hui thi.|These are checks on old matches. The predictions were not locked on the day.|यह पुराने मैच की जांच है, अनुमान उस दिन लॉक नहीं हुआ था।
✓ Correct||✓ सही
✗ Wrong||✗ गलत
Match se pehle humne kaha:|Before the match we said:|मैच से पहले हमने कहा:
Humne ye kyun kaha|Why we said this|हमने ऐसा क्यों कहा
Our 3 batsmen||हमारे 3 बल्लेबाज़
Our 3 bowlers||हमारे 3 गेंदबाज़
Humne chuna|Our pick|हमने चुना
Asli|Actual|असली
✓ Top scorer was in our 3||✓ सबसे ज्यादा रन वाला हमारे 3 में था
✓ Best bowler was in our 3||✓ सबसे अच्छा गेंदबाज़ हमारे 3 में था
winner correct before match||विजेता मैच से पहले सही
top scorer was in our 3 batsmen||सबसे ज्यादा रन वाला हमारे 3 बल्लेबाज़ों में था
best bowler was in our 3 bowlers||सबसे अच्छा गेंदबाज़ हमारे 3 गेंदबाज़ों में था
Bina soche koi bhi 3 naam lo to: batsman 40%, bowler 62% ke aas-paas.|Picking any 3 names blindly gives about 40% for batsmen and 62% for bowlers.|बिना सोचे कोई भी 3 नाम लें तो: बल्लेबाज़ करीब 40%, गेंदबाज़ करीब 62%।
When can you trust it||कब भरोसा करें
Badi teams ke purane match|Past matches of top teams|बड़ी टीमों के पुराने मैच
Sahi|Correct|सही
Match||मैच
Our number||हमारा अनुमान
Result||नतीजा
pending||बाकी
Match se pehle, sabhi call (384 match)|Before the match, all calls (384 matches)|मैच से पहले, सभी (384 मैच)
Match se pehle, jab hum 80%+ bolein (32)|Before the match, when we say 80%+ (32)|मैच से पहले, जब हम 80%+ कहें (32)
T20I pehli innings, 15 over ke baad, 80%+ (63)|T20I first innings, after 15 overs, 80%+ (63)|T20I पहली पारी, 15 ओवर बाद, 80%+ (63)
T20I chase shuru hote hi, 80%+ (72)|T20I start of the chase, 80%+ (72)|T20I पीछा शुरू होते ही, 80%+ (72)
T20I chase, 6 over ke baad, 80%+ (113)|T20I chase, after 6 overs, 80%+ (113)|T20I पीछा, 6 ओवर बाद, 80%+ (113)
ODI chase, 30 over ke baad, 80%+ (84)|ODI chase, after 30 overs, 80%+ (84)|ODI पीछा, 30 ओवर बाद, 80%+ (84)
"Strong call" tabhi aata hai jab match itna aage badh chuka ho aur chance 80%+ ho. Usse pehle ka number sirf andaza hai.|A "Strong call" comes only when the match is that far along and the chance is 80%+. Before that it is only an estimate.|"पक्की कॉल" तभी आती है जब मैच इतना आगे बढ़ चुका हो और संभावना 80%+ हो। उससे पहले की संख्या सिर्फ अनुमान है।
App match shuru hone ke baad bani, isliye ginti mein nahi|The app was made after this match started, so it is not counted|ऐप मैच शुरू होने के बाद बना, इसलिए गिनती में नहीं
Is match ki prediction shuru hone se pehle lock nahi hui thi, isliye report card mein nahi ginenge.|This match was not locked before the start, so it is not counted in the report card.|इस मैच का अनुमान शुरू होने से पहले लॉक नहीं हुआ था, इसलिए रिपोर्ट कार्ड में नहीं गिनेंगे।
Poora scorecard nahi mila, isliye yahan sirf winner ka hisaab hai.|The full scorecard was not found, so only the winner is checked here.|पूरा स्कोरकार्ड नहीं मिला, इसलिए यहां सिर्फ विजेता का हिसाब है।
Check result||नतीजा देखें
did not bowl||गेंदबाज़ी नहीं की
did not bat||बल्लेबाज़ी नहीं की
Match drawn||मैच ड्रॉ
Match tied||मैच टाई
No result||नतीजा नहीं
Choose batsman||बल्लेबाज़ चुनें
Choose bowler||गेंदबाज़ चुनें
Choose match||मैच चुनें
Back to live pair||लाइव जोड़ी पर वापस
Live now||अभी लाइव
aur|and|और
Wikimedia Commons||
, kaati hui. Match data:|, cropped. Match data:|, कटी हुई। मैच डेटा:
. Yeh sirf analysis hai, betting ke liye nahi.|. For analysis only, not for betting.|। यह सिर्फ विश्लेषण है, सट्टे के लिए नहीं।
(CC BY 4.0). Live score aur playing 11: ESPN.|(CC BY 4.0). Live score and playing 11: ESPN.|(CC BY 4.0)। लाइव स्कोर और प्लेइंग 11: ESPN।
(CC BY-SA 4.0). Mausam:|(CC BY-SA 4.0). Weather:|(CC BY-SA 4.0)। मौसम:
Internet ya score service nahi mili. Thodi der baad khud dobara check hoga.|No internet or score service. It will check again by itself.|इंटरनेट या स्कोर सेवा नहीं मिली। थोड़ी देर बाद खुद दोबारा जांच होगी।
Result abhi nahi mila, thodi der baad Results kholo|Result not found yet, open Results later|नतीजा अभी नहीं मिला, थोड़ी देर बाद नतीजे खोलें
Abhi abhi check kiya, 10 second ruko|Just checked, wait 10 seconds|अभी-अभी जांचा, 10 सेकंड रुकें
Match abhi khatam nahi hua|The match is not over yet|मैच अभी खत्म नहीं हुआ
Match abhi shuru nahi hua|The match has not started yet|मैच अभी शुरू नहीं हुआ
Match has not started yet||मैच अभी शुरू नहीं हुआ
Asli playing 11 aa gayi|Confirmed playing 11 is out|असली प्लेइंग 11 आ गई
Match ka haal copy ho gaya. Claude mein box khaali dikhe to paste kar do.|Match details copied. If the box in Claude is empty, paste them.|मैच का हाल कॉपी हो गया। Claude में बॉक्स खाली दिखे तो पेस्ट करें।
Is match ka score abhi nahi mila|No score for this match yet|इस मैच का स्कोर अभी नहीं मिला
Score nahi mila, dobara Refresh dabao|No score found, tap refresh again|स्कोर नहीं मिला, दोबारा रिफ्रेश दबाएं
Live score aa gaya|Live score is here|लाइव स्कोर आ गया
clear sky||साफ आसमान
clear||साफ
partly cloudy||थोड़े बादल
cloudy||बादल
fog||कोहरा
drizzle||बूंदाबांदी
raining||बारिश
rain showers||बारिश की बौछार
snow||बर्फ
thunderstorm||आंधी-बारिश
Aaj|Today|आज
Kal|Tomorrow|कल
aaj|today|आज
out||आउट
lbw||एलबीडब्ल्यू
Test||टेस्ट
T20I||टी20
ODI||वनडे
all formats||सभी फॉर्मेट
c & b||कैच और बोल्ड
Aaj ki free limit khatam, result kal check hoga|Today's free limit is over, the result will be checked tomorrow|आज की मुफ्त सीमा खत्म, नतीजा कल देखेंगे
Agla khel|Next play|अगला खेल
All out||ऑल आउट
all out||ऑल आउट
Bowling type, over aur takkar wale numbers T20I aur league T20 milakar hain.|Bowling type, phase and matchup numbers include T20I and league T20 matches.|गेंदबाज़ी के प्रकार, ओवर और आमने-सामने की संख्या टी20 इंटरनेशनल और लीग टी20 मिलाकर है।
Break chal raha hai|Break in progress|ब्रेक चल रहा है
Demo match ka scoreboard nahi hota, upar se asli match chuno.|The demo match has no scoreboard, choose a real match at the top.|डेमो मैच का स्कोरबोर्ड नहीं होता, ऊपर से असली मैच चुनें।
Final scorecard abhi poora nahi mila, thodi der baad Results kholo|The final scorecard is not complete yet, open Results later|आखिरी स्कोरकार्ड अभी पूरा नहीं मिला, थोड़ी देर बाद नतीजे खोलें
In players ka aapas mein record bahut kam hai.|These players have faced each other very little.|इन खिलाड़ियों का आपसी रिकॉर्ड बहुत कम है।
Innings poori|Innings over|पारी पूरी
Is match mein nahi khelega|Will not play this match|इस मैच में नहीं खेलेगा
Khelna pakka nahi|Not certain to play|खेलना पक्का नहीं
Live score ke liye|For live score|लाइव स्कोर के लिए
Live score setup baaki hai|Live score is not set up yet|लाइव स्कोर सेटअप बाकी है
Match ka koi result nahi nikla, isliye ginti mein nahi|The match had no result, so it is not counted|मैच का कोई नतीजा नहीं निकला, इसलिए गिनती में नहीं
Our call was correct||हमारा अनुमान सही था
Our call was wrong||हमारा अनुमान गलत था
Powered by SportScore||
Score abhi nahi mila|No score yet|स्कोर अभी नहीं मिला
Score service abhi busy hai, 1 minute baad khud check hoga.|The score service is busy, it will check again in 1 minute.|स्कोर सेवा अभी व्यस्त है, 1 मिनट बाद खुद जांच होगी।
Strong call comes after 15 overs||पक्की कॉल 15 ओवर के बाद आती है
Strong call comes after 30 overs of the chase||पक्की कॉल पीछा करने के 30 ओवर बाद आती है
Upcoming||आने वाला
Yeh match score service ki list mein abhi nahi hai|This match is not on the score service list yet|यह मैच स्कोर सेवा की सूची में अभी नहीं है
Phone mein save nahi hui, page band karne par hat jayegi|Could not save on the phone, it will go when you close the page|फोन में सेव नहीं हुई, पेज बंद करने पर हट जाएगी
Yeh photo nahi khuli, JPG ya PNG chuno|This photo did not open, choose a JPG or PNG|यह फोटो नहीं खुली, JPG या PNG चुनें
Data load nahi hua, internet dekhkar dobara kholo|Could not load, check the internet and open again|डेटा नहीं खुला, इंटरनेट देखकर दोबारा खोलें
Pitch aur os jodkar:|With pitch and dew:|पिच और ओस जोड़कर:
(test mein hai, main number mein abhi nahi joda)|(being tested, not in the main number yet)|(जांच में है, मुख्य संख्या में अभी नहीं जोड़ा)
chase ko fayda nahi|no help for the chasing team|पीछा करने वाली टीम को फायदा नहीं
baad mein batting wali team ko fayda|helps the team batting second|बाद में बल्लेबाज़ी वाली टीम को फायदा
is ground ka normal score|normal score at this ground|इस मैदान का सामान्य स्कोर
Internet band hai. Aakhri score save hai|No internet. Last score is saved|इंटरनेट बंद है। आखिरी स्कोर सेव है
elected to bat first||पहले बल्लेबाज़ी चुनी
elected to field first||पहले गेंदबाज़ी चुनी
elected to bowl first||पहले गेंदबाज़ी चुनी
batting first||पहले बल्लेबाज़ी
bowling first||पहले गेंदबाज़ी
playing 11 confirmed||प्लेइंग 11 पक्की
Wikipedia||
pitch report||पिच रिपोर्ट
Ishan Kishan ko doosre T20I mein peeth ka spasm hua. Pune mein khelna pakka nahi.|Ishan Kishan had a back spasm in the second T20I. Not certain to play in Pune.|ईशान किशन को दूसरे टी20 में पीठ में ऐंठन हुई। पुणे में खेलना पक्का नहीं।
Zimbabwe ODI: Shreyas Iyer captain. Siraj aur Kuldeep teesre ODI mein nahi, Kamboj aur Harsh Dubey aayenge.|Zimbabwe ODIs: Shreyas Iyer is captain. Siraj and Kuldeep miss the third ODI, Kamboj and Harsh Dubey come in.|ज़िम्बाब्वे वनडे: श्रेयस अय्यर कप्तान। सिराज और कुलदीप तीसरे वनडे में नहीं, कंबोज और हर्ष दुबे आएंगे।
Gill, Rahul, Bumrah, Jadeja aur Washington Sundar ko Test camp ke liye aaram.|Gill, Rahul, Bumrah, Jadeja and Washington Sundar are rested for the Test camp.|गिल, राहुल, बुमराह, जडेजा और वाशिंगटन सुंदर को टेस्ट कैंप के लिए आराम।
Zimbabwe: Ngarava aur Craig Ervine chot ki wajah se bahar, Sikandar Raza captain.|Zimbabwe: Ngarava and Craig Ervine are out injured, Sikandar Raza is captain.|ज़िम्बाब्वे: नगारवा और क्रेग इरविन चोट की वजह से बाहर, सिकंदर रजा कप्तान।
24 Dec ko peeth ka spasm hua tha, fitness par nazar rakho.|Had a back spasm on 24 Dec, watch his fitness.|24 दिसंबर को पीठ में ऐंठन हुई थी, फिटनेस पर नज़र रखें।
`, PAT = `
Day #, *||दिन #, *
Day #: *||दिन #: *
Aaj ka khel khatam. *|Play is over for the day. *|आज का खेल खत्म। *
*. # behind. *||*। # रन पीछे। *
*. # ahead. *||*। # रन आगे। *
*. Scores level. *||*। स्कोर बराबर। *
Pehle: *|Before: *|पहले: *
Purana score, naya aa raha hai. *|Old score, new one is coming. *|पुराना स्कोर, नया आ रहा है। *
Purana score, Refresh dabao. *|Old score, tap refresh. *|पुराना स्कोर, रिफ्रेश दबाएं। *
* ki innings poori. *|* innings over. *|* की पारी पूरी। *
* all out. *||* ऑल आउट। *
* nahi khelega|* will not play|* नहीं खेलेगा
* ki 11 mein naya player hai|* have a new player in the 11|* की 11 में नया खिलाड़ी है
* playing 11 confirmed||* की प्लेइंग 11 पक्की
Toss: *, *||टॉस: *, *
Dono teams yahan pehli baar * khelengi.|Both teams play their first * here.|दोनों टीमें यहां पहली बार * खेलेंगी।
# pakke, # abhi andaza|# confirmed, # still expected|# पक्के, # अभी अनुमान
aaj ka normal score, report # bolti hai|normal score today, the report says #|आज का सामान्य स्कोर, रिपोर्ट # कहती है
Draw #%. *||ड्रॉ #%। *
*, # ov||*, # ओवर
*, # ov. *||*, # ओवर। *
Projected #||अनुमानित #
# needed off # balls||# गेंद में # रन चाहिए~2,1
Ov #||ओवर #
* trail by # runs||* # रन पीछे
* lead by # runs||* # रन आगे
* need # runs to win||* को जीत के लिए # रन चाहिए
* need # runs off # balls||* को # गेंद में # रन चाहिए~1,3,2
* won by # runs||* # रन से जीता
* won by # run||* # रन से जीता
* won by # wickets||* # विकेट से जीता
* won by # wicket||* # विकेट से जीता
* won by # runs (rain rule)||* # रन से जीता (बारिश नियम)
* won by # wickets (rain rule)||* # विकेट से जीता (बारिश नियम)
* won by an innings and # runs||* पारी और # रन से जीता
* won||* जीता
#st Inn||पहली पारी
#nd Inn||दूसरी पारी
#st innings||पहली पारी
#nd innings||दूसरी पारी
* 1st innings||* पहली पारी
* 2nd innings||* दूसरी पारी
#st *||पहला ~@2
#nd *||दूसरा ~@2
#rd *||तीसरा ~@2
#th *||#वां *
(# wkts, # ov)||(# विकेट, # ओवर)
Toss: *, elected to bat first||टॉस: *, पहले बल्लेबाज़ी चुनी
Toss: *, elected to field first||टॉस: *, पहले गेंदबाज़ी चुनी
#/5 pehle se bataye the|#/5 from pre-match|#/5 पहले से बताए थे
andaza # run|expected # runs|अनुमान # रन
andaza # wicket|expected # wickets|अनुमान # विकेट
# second pehle check hua|checked #s ago|# सेकंड पहले जांचा
Aakhri check *|Last check *|आखिरी जांच *
Internet band hai. Aakhri score *|No internet. Last score *|इंटरनेट बंद है। आखिरी स्कोर *
Abhi #°, *|Now #°, *|अभी #°, *
. Wahan *|. Local time *|। वहां *
* ka mausam: #°, *|Weather at *: #°, *|* का मौसम: #°, *
#+ runs||#+ रन
#+ wickets||#+ विकेट
#+ wkt||#+ विकेट
#+ run chance||#+ रन की संभावना
#+ wkt chance||#+ विकेट की संभावना
# runs||# रन
# wickets||# विकेट
Last # innings (old to new)||पिछली # पारियां (पुरानी से नई)
Wickets in last # innings (old to new)||पिछली # पारियों में विकेट (पुरानी से नई)
Career (*)||करियर (*)
* bowlers: matchups||* के गेंदबाज़: आमने-सामने
* batsmen: matchups||* के बल्लेबाज़: आमने-सामने
* batsmen under threat||* के बल्लेबाज़ खतरे में
# balls, # runs, out # times||# गेंद, # रन, # बार आउट
# balls, # runs, out # times (low data)||# गेंद, # रन, # बार आउट (कम डेटा)
never faced before||पहले कभी सामना नहीं
never faced before (low data)||पहले कभी सामना नहीं (कम डेटा)
Powerplay (*)||पावरप्ले (*)
Death (*)||आखिरी ओवर (*)
Yahan * nahi khela.|Has not played a * here.|यहां * नहीं खेला।
Yahan * nahi khela. Sabse achha ground: *, har innings # run (# innings).|Has not played a * here. Best ground: *, # runs per innings (# innings).|यहां * नहीं खेला। सबसे अच्छा मैदान: *, हर पारी में # रन (# पारी)।
Yahan # innings mein # run.|# innings here, # runs.|यहां # पारी में # रन।
Yahan # innings mein # run. Sabse achha ground: *, har innings # run (# innings).|# innings here, # runs. Best ground: *, # runs per innings (# innings).|यहां # पारी में # रन। सबसे अच्छा मैदान: *, हर पारी में # रन (# पारी)।
Yahan # innings mein # wicket.|# innings here, # wickets.|यहां # पारी में # विकेट।
Yahan * mein bowling nahi ki.|Has not bowled in a * here.|यहां * में गेंदबाज़ी नहीं की।
* slightly ahead||* थोड़ा आगे
* clearly ahead||* साफ आगे
* far ahead||* बहुत आगे
Neeli patti * ke paksh mein, narangi * ke. Lambi patti matlab bada karan.|Blue bars favour *, orange bars favour *. A longer bar is a bigger reason.|नीली पट्टी * के पक्ष में, नारंगी * के। लंबी पट्टी मतलब बड़ा कारण।
* apne ghar par khel raha hai.|* is playing at home.|* अपने घर में खेल रहा है।
* yahan # * mein # jeeta, * # mein #.|* won # of # *s here, * # of #.~1,4,2,3,5,7,6|* ने यहां # * में # जीते, * ने # में #।
* pichhle saalon mein zyada match jeeta hai.|* has won more matches in recent years.|* ने पिछले सालों में ज्यादा मैच जीते हैं।
* ki bowling behtar. Sabse khatarnak *.|* has the better bowling. Biggest danger: *.|* की गेंदबाज़ी बेहतर। सबसे खतरनाक *।
* ki batting zyada mazboot. Sabse khatarnak *.|* has the stronger batting. Biggest danger: *.|* की बल्लेबाज़ी ज्यादा मज़बूत। सबसे खतरनाक *।
# *: * #, * # jeeta.|# *s: * won #, * won #.|# *: * ने #, * ने # जीते।
* pehle batting kare to|If * bats first|* पहले बल्लेबाज़ी करे तो
Purane # * mein #% baar sahi team chuni.|Picked the right team #% of the time in # past *s.~3,1,2|पुराने # * में #% बार सही टीम चुनी।
Purane # * mein #% baar sahi team chuni. Live number ki jaanch alag se 2022 ke baad ke Test par hui.|Picked the right team #% of the time in # past *s. The live number was checked separately on Tests after 2022.~3,1,2|पुराने # * में #% बार सही टीम चुनी। लाइव संख्या की जांच अलग से 2022 के बाद के टेस्ट पर हुई।
Biggest threat: *||सबसे बड़ा खतरा: *
Andaza. Asli 11 toss ke baad khud aayegi, * ke aas-paas|Expected. The real 11 comes after the toss, around *|अनुमान। असली 11 टॉस के बाद खुद आएगी, * के आसपास
Yahan * ka record behtar hai. Par * yahan bahut kam khela hai, isliye pakka nahi keh sakte.|* has the better record here. But * has played very little here, so it is not certain.|यहां * का रिकॉर्ड बेहतर है। पर * यहां बहुत कम खेला है, इसलिए पक्का नहीं कह सकते।
Yahan * ka record behtar hai.|* has the better record here.|यहां * का रिकॉर्ड बेहतर है।
*: # matches, # won, # lost||*: # मैच, # जीते, # हारे
ko yahan jaldi wicket milta hai: pace har # gend par, spin har # par|gets wickets faster here: pace every # balls, spin every #|को यहां जल्दी विकेट मिलता है: तेज़ हर # गेंद पर, स्पिन हर # पर
# match mein pehle batting wali team # baar, chase wali # baar jeeti|in # matches, the team batting first won #, the chasing team won #|# मैच में पहले बल्लेबाज़ी वाली टीम # बार, पीछा करने वाली # बार जीती
average first-innings score (# matches)||पहली पारी का औसत स्कोर (# मैच)
yahan sabse zyada * jeeta: # mein #|won the most *s here: # of #~1,3,2|यहां सबसे ज्यादा * जीते: # में #
Head to head (*)||आपसी रिकॉर्ड (*)
# match: *|# matches: *|# मैच: *
, baaki # draw, tie ya bina nateeja.|, the other # drawn, tied or no result.|, बाकी # ड्रॉ, टाई या बिना नतीजा।
IND vs *||भारत बनाम *
*, khatam|*, finished|*, खत्म
We said * #%||हमने कहा * #%
*. We said * #%||*। हमने कहा * #%
Last # finished matches||पिछले # खत्म मैच
*: * aage.|*: * ahead.|*: * आगे।
*: barabar.|*: even.|*: बराबर।
Kitna sahi nikla: *|How much was right: *|कितना सही निकला: *
Winner: *||विजेता: *
* ka top scorer: *|* top scorer: *|* का सबसे ज्यादा रन: *
* ka best bowler: *|* best bowler: *|* का सबसे अच्छा गेंदबाज़: *
* (# bowlers ke #-# wicket)|* (# bowlers took # each)|* (# गेंदबाज़ों के #-# विकेट)
* (# batsman barabar)|* (# batsmen equal)|* (# बल्लेबाज़ बराबर)
✗ We missed *: *||✗ हमसे छूटा *: *
Kul # match: # live aur # purane India ke match. *|# matches: # live and # past India matches. *|कुल # मैच: # लाइव और # भारत के पुराने मैच। *
Purane match ki prediction *|The past ones were worked out later, but the model only saw records from before that day. Every new match is added here when it ends.~|पुराने मैच का अनुमान बाद में निकाला था, पर मॉडल को सिर्फ उस दिन से पहले का रिकॉर्ड दिया था। हर नया मैच खत्म होते ही यहां भी जुड़ेगा।~
2024 se 2026 ke 570 purane *|Checked on 570 past matches from 2024 to 2026. The real top scorer was in our top 3: ODI 87%, T20I 92%, Test 80% of the time. In the pre-match list it was 56%, 55% and 47%. Checked at different stages of a match: less accurate early, better as it goes on. Nobody can be 100% right in cricket.~|2024 से 2026 के 570 पुराने मैचों पर जांचा। असली सबसे ज्यादा रन वाला हमारे टॉप 3 में था: वनडे 87%, टी20 92%, टेस्ट 80% बार। मैच से पहले वाली सूची में यह 56%, 55% और 47% था। मैच के अलग-अलग मोड़ पर जांचा, शुरू में कम और आगे बढ़ते ही ज्यादा सही होता है। क्रिकेट में 100% कोई नहीं बता सकता।~
* - full analysis||* - पूरा विश्लेषण
Old match, ball-by-ball replay. *||पुराना मैच, हर गेंद का रीप्ले। *
to start: *||शुरू: *
# days||# दिन
# hours||# घंटे
# min||# मिनट
*. Match * ko hai. Shuru hote hi poora scoreboard yahan khud aayega.|*. The match is on *. The full scoreboard will show here once it starts.|*। मैच * को है। शुरू होते ही पूरा स्कोरबोर्ड यहां खुद आएगा।
*. Scoreboard aa raha hai...|*. Scoreboard is loading...|*। स्कोरबोर्ड आ रहा है...
Checking final result: * vs *...||आखिरी नतीजा देख रहे हैं: * बनाम *...
Stadium photo: *||स्टेडियम फोटो: *
(ODC Attribution License 1.0), * tak. Mausam:|(ODC Attribution License 1.0), up to *. Weather:|(ODC Attribution License 1.0), * तक। मौसम:
(ODC Attribution License 1.0), * tak. Squad aur stadium:|(ODC Attribution License 1.0), up to *. Squads and stadium:|(ODC Attribution License 1.0), * तक। टीम और स्टेडियम:
Samay India ka. * ka forecast.|India time. Forecast from *.|समय भारत का। * का पूर्वानुमान।
rain # mm||बारिश # मिमी
humidity #%||नमी #%
Strong call: *||पक्की कॉल: *
Updated: over # to #, +# runs, # wicket||अपडेट: ओवर # से #, +# रन, # विकेट
Updated: over # to #, +# runs||अपडेट: ओवर # से #, +# रन
No new ball yet, still over #||अभी नई गेंद नहीं, ओवर # ही है
* vs *, *||* बनाम *, *
* vs *||* बनाम *
Aaj, *|Today, *|आज, *
Kal, *|Tomorrow, *|कल, *
, *||, *
. *||। *
c * b *||कैच * बो. *
lbw b *||एलबीडब्ल्यू बो. *
st * b *||स्टंप * बो. *
c & b *||कैच और बो. *
run out (*)||रन आउट (*)
hit wicket b *||हिट विकेट बो. *
b *||बो. *
`;
  const TEAM = { India: 'भारत', Australia: 'ऑस्ट्रेलिया', 'New Zealand': 'न्यूज़ीलैंड', 'South Africa': 'दक्षिण अफ्रीका', England: 'इंग्लैंड', 'Sri Lanka': 'श्रीलंका', Zimbabwe: 'ज़िम्बाब्वे', Pakistan: 'पाकिस्तान', Bangladesh: 'बांग्लादेश', Afghanistan: 'अफ़ग़ानिस्तान', Ireland: 'आयरलैंड', 'West Indies': 'वेस्टइंडीज़', IND: 'भारत', AUS: 'ऑस्ट्रे.', NZ: 'न्यूज़ी.', SA: 'द.अफ्रीका', ENG: 'इंग्लैंड', SL: 'श्रीलंका', ZIM: 'ज़िम्बा.', PAK: 'पाक', BAN: 'बांग्ला.', AFG: 'अफ़ग़ान', IRE: 'आयर.', WI: 'वेस्टइं.', Kenya: 'केन्या', 'United States of America': 'अमेरिका', Netherlands: 'नीदरलैंड', Scotland: 'स्कॉटलैंड', Nepal: 'नेपाल', Namibia: 'नामीबिया', Oman: 'ओमान', Canada: 'कनाडा', 'United Arab Emirates': 'यूएई', Italy: 'इटली', 'Hong Kong': 'हॉन्गकॉन्ग', 'Papua New Guinea': 'पापुआ न्यू गिनी', Uganda: 'युगांडा' };
  const PLACE = { 'Melbourne Cricket Ground': 'मेलबर्न क्रिकेट ग्राउंड', 'Sydney Cricket Ground': 'सिडनी क्रिकेट ग्राउंड', 'SuperSport Park': 'सुपरस्पोर्ट पार्क', Newlands: 'न्यूलैंड्स', 'Eden Gardens': 'ईडन गार्डन्स', 'Rajiv Gandhi International Stadium': 'राजीव गांधी इंटरनेशनल स्टेडियम', 'Rajiv Gandhi Stadium': 'राजीव गांधी स्टेडियम', 'Wankhede Stadium': 'वानखेड़े स्टेडियम', Wankhede: 'वानखेड़े', 'Vidarbha Cricket Association Stadium': 'विदर्भ क्रिकेट एसोसिएशन स्टेडियम', 'VCA Stadium': 'वीसीए स्टेडियम', 'MA Chidambaram Stadium': 'एमए चिदंबरम स्टेडियम', Chepauk: 'चेपॉक', 'Barsapara Cricket Stadium': 'बरसापारा क्रिकेट स्टेडियम', Barsapara: 'बरसापारा', 'JSCA International Stadium Complex': 'जेएससीए इंटरनेशनल स्टेडियम', 'JSCA Stadium': 'जेएससीए स्टेडियम', 'Narendra Modi Stadium': 'नरेंद्र मोदी स्टेडियम', 'MCA Stadium': 'एमसीए स्टेडियम', 'Maharashtra Cricket Association Stadium': 'महाराष्ट्र क्रिकेट एसोसिएशन स्टेडियम', Chinnaswamy: 'चिन्नास्वामी', 'Boland Park': 'बोलैंड पार्क', 'Mangaung Oval': 'मंगाउंग ओवल', 'McLean Park': 'मैकलीन पार्क', 'Basin Reserve': 'बेसिन रिज़र्व', 'Gaddafi Stadium': 'गद्दाफी स्टेडियम', 'University Oval': 'यूनिवर्सिटी ओवल', 'Saxton Oval': 'सैक्सटन ओवल', 'Hagley Oval': 'हेगली ओवल', 'Adelaide Oval': 'एडिलेड ओवल', 'Perth Stadium': 'पर्थ स्टेडियम', "Lord's": 'लॉर्ड्स', Edgbaston: 'एजबेस्टन', 'Trent Bridge': 'ट्रेंट ब्रिज', 'Old Trafford': 'ओल्ड ट्रैफर्ड', Headingley: 'हेडिंग्ले', 'Kennington Oval': 'केनिंगटन ओवल', 'Sabina Park': 'सबीना पार्क', 'Harare Sports Club': 'हरारे स्पोर्ट्स क्लब', 'Bay Oval': 'बे ओवल', 'Seddon Park': 'सेडन पार्क', 'Eden Park': 'ईडन पार्क', Kingsmead: 'किंग्समीड', "St George's Park": 'सेंट जॉर्ज पार्क', Melbourne: 'मेलबर्न', Sydney: 'सिडनी', Centurion: 'सेंचुरियन', 'Cape Town': 'केप टाउन', Kolkata: 'कोलकाता', Hyderabad: 'हैदराबाद', Mumbai: 'मुंबई', Nagpur: 'नागपुर', Chennai: 'चेन्नई', Guwahati: 'गुवाहाटी', Ranchi: 'रांची', Ahmedabad: 'अहमदाबाद', Pune: 'पुणे', Bengaluru: 'बेंगलुरु', Paarl: 'पार्ल', Bloemfontein: 'ब्लूमफोंटेन', Napier: 'नेपियर', Wellington: 'वेलिंगटन', Lahore: 'लाहौर', Dunedin: 'डुनेडिन', Nelson: 'नेल्सन', Christchurch: 'क्राइस्टचर्च', Brisbane: 'ब्रिस्बेन', Durban: 'डरबन', Johannesburg: 'जोहान्सबर्ग', Harare: 'हरारे', Bulawayo: 'बुलावायो', Hamilton: 'हैमिल्टन', Auckland: 'ऑकलैंड', 'Mount Maunganui': 'माउंट माउंगानुई', Dharamsala: 'धर्मशाला', Indore: 'इंदौर', Delhi: 'दिल्ली', Rajkot: 'राजकोट', Cuttack: 'कटक', Lucknow: 'लखनऊ', Mohali: 'मोहाली', Chandigarh: 'चंडीगढ़', Visakhapatnam: 'विशाखापत्तनम', Thiruvananthapuram: 'तिरुवनंतपुरम', Raipur: 'रायपुर', Gwalior: 'ग्वालियर', Colombo: 'कोलंबो', Kandy: 'कैंडी', Pallekele: 'पल्लेकेले', Galle: 'गॉल', Dubai: 'दुबई', 'Abu Dhabi': 'अबू धाबी', Sharjah: 'शारजाह', Dhaka: 'ढाका', Karachi: 'कराची', Rawalpindi: 'रावलपिंडी', Multan: 'मुल्तान', London: 'लंदन', Birmingham: 'बर्मिंघम', Manchester: 'मैनचेस्टर', Leeds: 'लीड्स', Nottingham: 'नॉटिंघम', Southampton: 'साउथैम्पटन', Hobart: 'होबार्ट', Perth: 'पर्थ', Adelaide: 'एडिलेड', Canberra: 'कैनबरा', 'Andhra Cricket Association-Visakhapatnam District Cricket Association Stadium': 'एसीए-वीडीसीए स्टेडियम', 'ACA-VDCA Stadium': 'एसीए-वीडीसीए स्टेडियम', 'Barabati Stadium': 'बाराबती स्टेडियम', 'Brisbane Cricket Ground': 'ब्रिस्बेन क्रिकेट ग्राउंड', 'Dubai International Cricket Stadium': 'दुबई इंटरनेशनल क्रिकेट स्टेडियम', 'Galle International Stadium': 'गॉल इंटरनेशनल स्टेडियम', 'Greenfield International Stadium': 'ग्रीनफील्ड इंटरनेशनल स्टेडियम', 'Kensington Oval': 'केंसिंग्टन ओवल', 'Korogi Sports Park': 'कोरोगी स्पोर्ट्स पार्क', 'M Chinnaswamy Stadium': 'एम चिन्नास्वामी स्टेडियम', 'Niranjan Shah Stadium': 'निरंजन शाह स्टेडियम', 'Pallekele International Cricket Stadium': 'पल्लेकेले इंटरनेशनल क्रिकेट स्टेडियम', 'Punjab Cricket Association IS Bindra Stadium': 'आईएस बिंद्रा स्टेडियम', 'Queens Sports Club': 'क्वींस स्पोर्ट्स क्लब', 'R Premadasa Stadium': 'आर प्रेमदासा स्टेडियम', Uppal: 'उप्पल', 'Rawalpindi Cricket Stadium': 'रावलपिंडी क्रिकेट स्टेडियम', 'Riverway Stadium': 'रिवरवे स्टेडियम', Townsville: 'टाउन्सविल', 'Sir Vivian Richards Stadium': 'सर विवियन रिचर्ड्स स्टेडियम', 'North Sound': 'नॉर्थ साउंड', Antigua: 'एंटीगा', Gqeberha: 'गकेबेरहा', 'Sylhet International Cricket Stadium': 'सिलहट इंटरनेशनल क्रिकेट स्टेडियम', Sylhet: 'सिलहट', 'The Oval': 'द ओवल', Jamtha: 'जामठा', 'Wanderers Stadium': 'वांडरर्स स्टेडियम', 'Zahur Ahmed Chowdhury Stadium': 'ज़हूर अहमद चौधरी स्टेडियम', Chattogram: 'चटगांव' };
  const GEN = { Stadium: 'स्टेडियम', Ground: 'ग्राउंड', Oval: 'ओवल', Park: 'पार्क', Cricket: 'क्रिकेट', International: 'इंटरनेशनल', Club: 'क्लब', Sports: 'स्पोर्ट्स' };
  const DAY = { Mon: 'सोम', Tue: 'मंगल', Wed: 'बुध', Thu: 'गुरु', Fri: 'शुक्र', Sat: 'शनि', Sun: 'रवि' }, MON = { Jan: 'जन.', Feb: 'फर.', Mar: 'मार्च', Apr: 'अप्रैल', May: 'मई', Jun: 'जून', June: 'जून', Jul: 'जुलाई', July: 'जुलाई', Aug: 'अग.', Sep: 'सितं.', Sept: 'सितं.', Oct: 'अक्टू.', Nov: 'नवं.', Dec: 'दिसं.' };
  const X = new Map, P = [];
  for (const l of RAW.trim().split('\n')) { const [s, e, h] = l.split('|'); X.set(s, [e || s, h || e || s]) }
  const cnt = s => (s.match(/[#*]/g) || []).length;
  for (const l of PAT.trim().split('\n')) {
    let [s, e, h] = l.split('|'); const kinds = s.match(/[#*]/g) || [];
    const re = new RegExp('^' + s.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/[#*]/g, c => c === '#' ? '(\\d+(?:\\.\\d+)?)' : '(.+?)') + '$');
    P.push([re, kinds, e || s, h || e || s]);
  }
  let N = null, L = 'en', namesRe = null, plRe = null;
  const time = s => s.replace(/\b(\d{1,2})(:\d\d)? ?(am|pm)\b/gi, (z, a, m, p) => { const H = a % 12 + (/p/i.test(p) ? 12 : 0); return `${H < 4 ? 'रात' : H < 12 ? 'सुबह' : H < 16 ? 'दोपहर' : H < 20 ? 'शाम' : 'रात'} ${a}${m || ''}` });
  const date = s => time(s.replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g, z => DAY[z]).replace(/\b(\d{1,2} )?(Jan|Feb|Mar|Apr|May|June?|July?|Aug|Sept?|Oct|Nov|Dec)\b(?=$|[ ,.)])/g, (z, a, m) => (a || '') + MON[m]));
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function names(s) {
    if (!N) return s;
    const f = N.n[s]; if (f) return f;
    const m = /^([A-Z][A-Za-z'-]*)\. (.+)$/.exec(s);
    if (m) { const k = Object.keys(N.n).filter(n => n[0] === m[1][0] && n.slice(n.indexOf(' ') + 1) === m[2]); if (k.length) return N.n[k[0]]; const w = m[2].split(' ').map(x => N.w[x]); if (w.every(Boolean)) return w.join(' ') }
    if (s.endsWith(' *')) return names(s.slice(0, -2)) + ' *'; const w = s.split(' '); if (w.length > 1 && w.length < 5 && w.every(x => N.w[x])) return w.map(x => N.w[x]).join(' ');
    return s;
  }
  const last = s => { s = names(s); if (N) s = s.replace(namesRe, z => N.n[z] || z); s = s.replace(/\b([A-Z][A-Za-z'-]*)\. ([A-Z][A-Za-z' -]+)/g, z => names(z)); s = date(s).replace(plRe, z => TEAM[z] || PLACE[z] || z); if (/स्टेडियम|[A-Za-z] (Stadium|Ground|Oval|Park)\b/.test(s)) s = s.replace(/\b(Stadium|Ground|Oval|Park|Cricket|International|Club|Sports)\b/g, z => GEN[z]); return s.replace(/\bwkts?\b/g, 'विकेट').replace(/\bov\b/g, 'ओवर').replace(/\bTest\b/g, 'टेस्ट').replace(/\bT20I\b/g, 'टी20').replace(/\bODI\b/g, 'वनडे') };
  function tr(s, d = 0) {
    const k = L === 'hi' ? 1 : 0, x = X.get(s); if (x) return x[k]; if (d > 6 || !/[A-Za-z]/.test(s)) return s;
    for (const [re, kinds, e, h] of P) {
      const m = re.exec(s); if (!m) continue; let o = k ? h : e; if (!k && o === undefined) return s;
      const c = m.slice(1).map((v, i) => kinds[i] === '*' ? tr(v, d + 1) : v), q = /~@(\d)$/.exec(o); if (q) return o.slice(0, q.index) + c[q[1] - 1];
      const z = /~([\d,]*)$/.exec(o); let ord = null; if (z) { ord = z[1] ? z[1].split(',').map(Number) : []; o = o.slice(0, z.index); if (!z[1]) return o }
      let i = 0; return o.replace(/[#*]/g, y => { const v = c[ord ? ord[i] - 1 : i]; i++; return v === undefined ? y : v });
    }
    const q = s.split(/(?<=[a-z0-9)%]{2})\. (?=[A-Z])/); if (q.length > 1) return q.map(x => tr(x, d + 1)).join(k ? '। ' : '. ');
    return k ? last(s) : s;
  }
  const skip = n => { const p = n.parentElement; return !p || p.closest('script,style,svg,[data-raw]') };
  function node(n) { const v = n.data; if (n._t === v && n._l === L) return; if (n._t !== v) n._s = v; const s = n._s, a = s.trim(); if (!a || skip(n)) return; let o = a.replace(/\s+/g, ' '); o = s.slice(0, s.indexOf(a)) + tr(o) + s.slice(s.indexOf(a) + a.length); n._t = o; n._l = L; if (o !== v) n.data = o }
  function walk(e) { if (e.nodeType === 3) return node(e); if (e.nodeType !== 1) return; const w = document.createTreeWalker(e, 4); let n; const l = []; while (n = w.nextNode()) l.push(n); l.forEach(node) }
  const all = () => { document.documentElement.lang = L === 'hi' ? 'hi' : 'en'; walk(document.body); const b = document.getElementById('lang'); if (b) b.firstChild.data = L === 'hi' ? 'EN' : 'हिं' };
  plRe = new RegExp(`(?<![A-Za-z-])(${[...Object.keys(TEAM), ...Object.keys(PLACE)].sort((a, b) => b.length - a.length).map(esc).join('|')})(?![A-Za-z])`, 'g');
  const setN = j => { N = j; namesRe = new RegExp(`(?<![A-Za-z])(${Object.keys(j.n).sort((a, b) => b.length - a.length).map(esc).join('|')})(?![A-Za-z])`, 'g') };
  async function set(l) { if (l === 'hi' && !N) { try { setN(await (await fetch('hi.json')).json()) } catch { } } L = l; try { localStorage.setItem('cr-lang', l) } catch { } all() }
  window.LANG = { get: () => L, set, tr, setN: j => { setN(j) }, _l: l => { L = l } };
  if (typeof document === 'undefined' || !document.body) return;
  new MutationObserver(M => { for (const m of M) { if (m.type === 'characterData') node(m.target); else m.addedNodes.forEach(walk) } }).observe(document.body, { subtree: true, childList: true, characterData: true });
  let s = 'en'; try { s = localStorage.getItem('cr-lang') || 'en' } catch { } if (s === 'hi') set('hi'); else all();
  document.addEventListener('click', e => { if (e.target.closest('#lang')) set(L === 'hi' ? 'en' : 'hi') });
})();
