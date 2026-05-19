const url = `https://image.pollinations.ai/prompt/A%20realistic%20korean%20patient?seed=123&width=800&height=800&nologo=true`;
console.log('Fetching:', url);
fetch(url)
  .then(res => {
    console.log('Status:', res.status, res.statusText);
    console.log('Content-Type:', res.headers.get('content-type'));
  })
  .catch(err => console.error(err));
