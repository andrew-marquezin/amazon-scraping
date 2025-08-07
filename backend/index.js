import express from 'express';
import axios from 'axios';
import jsdom from 'jsdom';
import cors from 'cors';


const app = express();
const PORT = 3001;
const { JSDOM } = jsdom;

app.use(cors());
app.get('/', (req, res) => {
  res.send('API is running');
})

app.get('/api/scrape', (req, res) => {

  // list of titles to exclude from results
  // these are usually section headers or non-product items
  const excludedItems = [
    'Featured from the store',
    'Results',
    'Recently bought and rated',
    'Picks from Amazon Influencers',
    'Customers mention',
    'From frequently shopped brands',
    'Customers frequently viewed',
    'More results',
    'Need help?',
    'Other items to consider',
    'Related searches',
    'No title'
  ];
  const keyword = req.query.keyword;

  // request configuration
  // using a generic User-Agent to avoid blocking by Amazon
  const options = {
    method: 'GET',
    url: `https://www.amazon.com/s?k=${keyword}`,
    headers: {
      'User-Agent': '*'
    }
  };
  axios.request(options)
    .then(response => {
      const document = new JSDOM(response.data).window.document;
      const items = Array.from(document.querySelectorAll('.s-main-slot .s-result-item'));
      const results = items.map(item => {
        const title = item.querySelector('h2.a-size-base-plus') ? item.querySelector('h2.a-size-base-plus').textContent : 'No title';
        const rating = item.querySelector('.a-icon-alt') ? item.querySelector('.a-icon-alt').textContent : 'No rating';
        const reviews = item.querySelector('.a-link-normal .a-size-base') ? item.querySelector('a.a-link-normal span.a-size-base').textContent : 'No';
        const image = item.querySelector('img') ? item.querySelector('img').src : 'No image';
        return { title, rating, reviews, image };
      }).filter(item => !excludedItems.includes(item.title));
      res.json({ results });
    })
    .catch(error => {
      console.error('Error fetching the page:', error);
      res.status(500).json({ error: 'Failed to scrape the page' });
    });
})

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
})

