const fs = require('fs');

const profiles = [
  { gender: 'Male', age: 55, face: 'middle-aged or elderly male, distinct facial wrinkles, mature realistic features' },
  { gender: 'Male', age: 35, face: 'young adult male, mature handsome realistic features, clear skin' },
  { gender: 'Female', age: 40, face: 'mature female, distinct elegant realistic features' },
  { gender: 'Female', age: 62, face: 'elderly woman, prominent deep skin wrinkles, gray hair, sagging skin' }
];

async function downloadAll() {
  for (let i = 0; i < profiles.length; i++) {
    const profile = profiles[i];
    const basePrompt = `Ultra realistic 8k photorealistic waist-up photograph of a ${profile.age} year old Korean ${profile.gender} patient. Detailed face: ${profile.face}. Sitting in a bright hospital physical therapy clinic room. Looking directly at the camera. Professional medical photography, highly detailed, photorealism.`;
    const prompt = encodeURIComponent(basePrompt);
    const url = `https://image.pollinations.ai/prompt/${prompt}?width=1280&height=720&nologo=true&seed=${i * 7777}`;
    
    console.log('Fetching realistic', i);
    try {
      const res = await fetch(url);
      const buffer = await res.arrayBuffer();
      fs.writeFileSync(`./public/scenarios/${i}.jpg`, Buffer.from(buffer));
      console.log('Saved realistic', i);
    } catch(e) {
      console.error('Failed', i, e);
    }
    await new Promise(r => setTimeout(r, 6000));
  }
}

downloadAll();
