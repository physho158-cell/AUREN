# Burmese Blocky 3D YouTube Skill — အသုံးပြုနည်း

ဒီ skill package က မြန်မာ voice-over (MP3) တစ်ဖိုင်တည်းကနေ **16:9 YouTube** Blocky 3D (Three.js + Remotion) story video project အပြည့်အစုံနဲ့ **free GitHub Actions 6-chunk render workflow** ကို တည်ဆောက်ပေးပါတယ်။

## ပါဝင်သောဖိုင်များ

- `SKILL.md` — AI အတွက် pipeline အဆင့် ၆ ဆင့်လမ်းညွှန်
- `workflows/render-chunks.yml` — GitHub Actions မှာ free runner 6 ခုနဲ့ အပိုင်းခွဲ render လုပ်မယ့် workflow
- `scripts/render.sh` — `RENDER_FRAMES` နဲ့ `narration.wav` 404 ကာကွယ်ပြီး render လုပ်တဲ့ script
- `scripts/verify_chunks.py` — chunk တွေနဲ့ final MP4 အရှည် မှန်/မမှန် စစ်ဆေးတဲ့ script
- `references/` — 3D sets, lighting looks, story format နဲ့ troubleshooting ကိုးကားဖိုင်များ

## ဖုန်းကနေ အသုံးပြုနည်း (အဆင့်လိုက်)

1. မြန်မာ voice-over `.mp3` ဖိုင်ကို chat ထဲ တင်ပြီး ဒီ skill ကို run ခိုင်းပါ။
2. AI က အောက်ပါအဆင့်တွေကို လုပ်ပေးပါမယ် —
   - Audio pause ညှိပြီး peak `-1.5 dBFS` ချိန်ပေးခြင်း
   - `words.json` နဲ့ shot beats ခွဲပေးခြင်း
   - `cast.json` နဲ့ exact `#hex` color `character_sheet.png` ထုတ်ပေးခြင်း
   - 16:9 `story.json` နဲ့ synced Burmese captions ရေးပေးခြင်း
   - SFX + ambient bed ပေါင်းပြီး audio mix ထုတ်ပေးခြင်း
3. Project ဖိုင်တွေကို ကိုယ့် GitHub repo ထဲထည့်ပြီး `.github/workflows/render-chunks.yml` နဲ့ `scripts/` ဖိုင်တွေကို တင်ပါ။
4. GitHub app/browser → **Actions** → **Render Blocky 3D YouTube (6 Chunks)** → **Run workflow** ကို နှိပ်ပါ။
   - `project`: project folder နာမည်
   - `total_frames`: `build-video.ts` ကထွက်တဲ့ frame အရေအတွက်
   - `scale`: `1` (1080p) သို့မဟုတ် `0.6667` (720p ပိုမြန်ချင်ရင်)
5. Chunk 6 ခုလုံးပြီးရင် `assemble` job က အလိုအလျောက်ဆက်ပေးပြီး duration စစ်ဆေးပြီးသား **final MP4** artifact ကို ဒေါင်းလုဒ်လုပ်ယူနိုင်ပါတယ်။
