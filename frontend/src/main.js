document.getElementById('scrapeBtn').addEventListener('click', async () => {
  const keyword = document.getElementById('keyword').value;

  const res = await fetch(`http://localhost:3001/api/scrape?keyword=${keyword}`);
  const data = await res.json();

  const resultsDiv = document.getElementById('results');
  resultsDiv.innerHTML = '';

  // exclude the first item which is usually a header or non-product item
  const filtered = data.results.slice(1)

  // display the actual results
  filtered.forEach(item => {
    const itemDiv = document.createElement('div');
    itemDiv.classList.add('item');
    itemDiv.innerHTML = `
      <h2 class="item-title">${item.title}</h2>
      <img class="item-image" src="${item.image}" alt="${item.title}" />
      <div class="rating-container">
        <p class="item-rating">${item.rating}</p>
        <p class="item-reviews">${item.reviews} reviews</p>
      </div>
      `
    resultsDiv.appendChild(itemDiv);
  });
});
