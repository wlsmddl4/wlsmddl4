const https = require('https');
const fs = require('fs');
const path = 'c:/지능이 4조/public/scenarios';

const download = (url, dest) => new Promise((resolve, reject) => {
  const doDownload = (downloadUrl) => {
    https.get(downloadUrl, (res) => {
      if (res.statusCode === 301 || res.statusCode === 302) {
        return doDownload(res.headers.location);
      }
      const file = fs.createWriteStream(dest);
      res.pipe(file);
      file.on('finish', () => { file.close(); resolve(); });
    }).on('error', reject);
  };
  doDownload(url);
});

const images = [
  // 여성 사진 추가 (f2, f3)
  { file: 'f2.jpg', prompt: 'passport style portrait photo of a 30 year old korean woman, neutral background, photorealistic, high quality' },
  { file: 'f3.jpg', prompt: 'passport style portrait photo of a 50 year old korean woman, neutral background, photorealistic, high quality' },
  // 남성 추가 (m4, m5) 
  { file: 'm4.jpg', prompt: 'passport style portrait photo of a 60 year old korean man, neutral background, photorealistic, high quality' },
  { file: 'm5.jpg', prompt: 'passport style portrait photo of a 28 year old korean man, neutral background, photorealistic, high quality' },
  // 여성 추가 (f4, f5)
  { file: 'f4.jpg', prompt: 'passport style portrait photo of a 22 year old korean woman, neutral background, photorealistic, high quality' },
  { file: 'f5.jpg', prompt: 'passport style portrait photo of a 65 year old korean woman, neutral background, photorealistic, high quality' },
];

async function run() {
  for (const img of images) {
    const seed = Math.floor(Math.random() * 99999);
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(img.prompt)}?seed=${seed}&width=800&height=800&nologo=true&model=turbo`;
    console.log(`Downloading ${img.file}...`);
    await download(url, `${path}/${img.file}`);
    console.log(`  Done: ${img.file}`);
  }
  console.log('All downloads complete!');
}
run();
