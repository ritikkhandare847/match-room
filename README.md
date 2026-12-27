# Match Room
Phone par install hone wala cricket analysis app. `site/` app hai, `build/` uska data banata hai, `.github/workflows/update.yml` har 30 minute mein (GitHub ke time ke hisaab se thoda aage peeche) sab update karta hai.

1. Settings > Pages > Source: GitHub Actions.
2. App kholkar "free setup karo" dabao aur cricketdata.org ki key daalo. Key kabhi is repo mein mat likhna.
3. Naye India match khud jodne ke liye (optional): Settings > Secrets > Actions mein `CRICKET_API_KEY`.

Data: Cricsheet (ODC-By 1.0), Open-Meteo (CC BY 4.0), CricketData, Google News. Sirf analysis, betting ke liye nahi.
